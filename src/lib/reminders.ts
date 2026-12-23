import "server-only";

import { createHmac, timingSafeEqual } from "crypto";
import { EXAMPLE_EMAIL } from "@/data/example";
import { sendReminder } from "@/lib/mail";
import { prisma } from "@/lib/prisma";
import { canonicalSchoolName } from "@/lib/schoolCountry";
import { SITE } from "@/lib/site";

const DAY = 24 * 60 * 60 * 1000;
// Someone who hasn't reported for a year has probably moved on.
const ACTIVE_DAYS = 365;
const REFLECTION_AFTER_DAYS = 14;
const REFLECTION_UNTIL_DAYS = 90;

export type ReminderReport = {
  id: string;
  createdAt: Date;
  schoolName: string;
  submitterName: string;
  submitterEmail: string;
  projectTitle: string;
  editToken: string;
  hasReflections: boolean;
};
export type Reminder = { email: string; name: string; schools: string[]; reflections: ReminderReport[] };

const monthFormat = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Manila", year: "numeric", month: "2-digit" });
export const monthOf = (d: Date) => monthFormat.format(d).slice(0, 7);
const reflectionKey = (id: string) => `reflection:${id}`;

// One email per person at most. A school with no report this month is
// remembered through whoever reported for it last. `reports` is newest first.
export function planReminders(reports: ReminderReport[], skip: { optedOut: Set<string>; sent: Set<string> }, now: Date): Reminder[] {
  const people = new Map<string, Reminder>();
  const personFor = (r: ReminderReport) => {
    const email = r.submitterEmail.toLowerCase();
    if (!people.has(email)) people.set(email, { email, name: r.submitterName, schools: [], reflections: [] });
    return people.get(email)!;
  };

  const seen = new Set<string>();
  for (const r of reports) {
    const school = canonicalSchoolName(r.schoolName.trim());
    const age = (now.getTime() - r.createdAt.getTime()) / DAY;
    if (!seen.has(school.toLowerCase())) {
      seen.add(school.toLowerCase());
      if (school && age <= ACTIVE_DAYS && monthOf(r.createdAt) !== monthOf(now)) personFor(r).schools.push(school);
    }
    if (!r.hasReflections && age >= REFLECTION_AFTER_DAYS && age <= REFLECTION_UNTIL_DAYS && !skip.sent.has(reflectionKey(r.id)))
      personFor(r).reflections.push(r);
  }
  return [...people.values()].filter((p) => !skip.optedOut.has(p.email));
}

export async function sendReminders(now = new Date()): Promise<{ sent: number; failed: number }> {
  const [reports, optOuts, log] = await Promise.all([
    prisma.report.findMany({
      where: { createdAt: { gte: new Date(now.getTime() - ACTIVE_DAYS * DAY) }, submitterEmail: { not: EXAMPLE_EMAIL } },
      select: { id: true, createdAt: true, schoolName: true, submitterName: true, submitterEmail: true, projectTitle: true, editToken: true, hasReflections: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.reminderOptOut.findMany(),
    prisma.reminderLog.findMany({ where: { key: { startsWith: "reflection:" } }, select: { key: true } }),
  ]);
  const plan = planReminders(reports, { optedOut: new Set(optOuts.map((o) => o.email)), sent: new Set(log.map((l) => l.key)) }, now);

  let sent = 0;
  let failed = 0;
  for (const p of plan) {
    // Claimed before sending, so two overlapping runs can't both send it.
    const key = `monthly:${monthOf(now)}:${p.email}`;
    const { count } = await prisma.reminderLog.createMany({ data: [{ key }], skipDuplicates: true });
    if (!count) continue;
    const ok = await sendReminder({
      to: p.email,
      name: p.name,
      schools: p.schools,
      reflections: p.reflections.map((r) => ({ title: r.projectTitle, url: `${SITE}/report/${r.id}/reflect?token=${r.editToken}` })),
      reportUrl: `${SITE}/report`,
      stopUrl: `${SITE}/reminders/stop?${stopQuery(p.email)}`,
      oneClickUrl: `${SITE}/api/reminders/stop?${stopQuery(p.email)}`,
    });
    if (ok) {
      sent += 1;
      await prisma.reminderLog.createMany({ data: p.reflections.map((r) => ({ key: reflectionKey(r.id) })), skipDuplicates: true });
    } else {
      failed += 1;
      await prisma.reminderLog.delete({ where: { key } });
    }
  }
  return { sent, failed };
}

// ---- Opting out ------------------------------------------------------------

// Signed, so nobody can stop someone else's reminders by guessing an address.
function signature(email: string): string {
  const secret = process.env.AUTH_SECRET;
  if (!secret) throw new Error("AUTH_SECRET is not set");
  return createHmac("sha256", secret).update(`stop-reminders:${email}`).digest("base64url");
}

export const stopQuery = (email: string) => new URLSearchParams({ email, key: signature(email) }).toString();

export function validStop(email: unknown, key: unknown): email is string {
  if (typeof email !== "string" || typeof key !== "string" || !email) return false;
  const [a, b] = [Buffer.from(key), Buffer.from(signature(email))];
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function stopReminders(email: string): Promise<void> {
  await prisma.reminderOptOut.upsert({ where: { email }, create: { email }, update: {} });
}

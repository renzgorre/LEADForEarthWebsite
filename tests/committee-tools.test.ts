import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { auth, prisma, mail } = vi.hoisted(() => ({
  auth: vi.fn(),
  prisma: {
    adminUser: { findUnique: vi.fn() },
    report: { findMany: vi.fn(), update: vi.fn() },
    reminderOptOut: { findMany: vi.fn(), upsert: vi.fn() },
    reminderLog: { findMany: vi.fn(), createMany: vi.fn(), delete: vi.fn() },
  },
  mail: { sendChangesRequested: vi.fn(), sendReminder: vi.fn() },
}));
vi.mock("@/lib/auth", () => ({ auth }));
vi.mock("@/lib/prisma", () => ({ prisma }));
vi.mock("@/lib/mail", () => mail);
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));

import { updateStatus } from "@/app/admin/[id]/actions";
import { GET as exportCsv } from "@/app/admin/export/route";
import { POST as stop } from "@/app/api/reminders/stop/route";
import { LEAD_SCHOOLS } from "@/data/schools";
import { queryFor, readFilters, readPage, whereFor } from "@/lib/adminReports";
import { planReminders, sendReminders, stopQuery, validStop, type ReminderReport } from "@/lib/reminders";
import { cell } from "@/lib/reportCsv";
import { schoolSlug } from "@/lib/schoolSlug";

beforeEach(() => {
  vi.resetAllMocks();
  vi.stubEnv("AUTH_SECRET", "test-secret");
});
const asAdmin = () => {
  auth.mockResolvedValue({ user: { email: "boss@example.com" } });
  prisma.adminUser.findUnique.mockResolvedValue({ id: "1" });
};

describe("list filters", () => {
  it("keeps known values and drops the rest", () => {
    expect(readFilters({ q: " La Salle ", status: "changes", country: "Japan", type: "nope" })).toEqual({ q: "La Salle", status: "changes", country: "Japan", type: "" });
    expect(whereFor(readFilters({ status: "bogus" }))).toEqual({});
    expect(whereFor(readFilters({ type: "water", q: "x" }))).toMatchObject({ initiativeTypes: { has: "water" }, OR: { length: 4 } });
  });
  it("reads and writes pages", () => {
    expect(["3", "0", "-1", "x", undefined].map((page) => readPage({ page }))).toEqual([3, 1, 1, 1, 1]);
    expect(queryFor(readFilters({ status: "new" }), 2)).toBe("?status=new&page=2");
    expect(queryFor(readFilters({}))).toBe("");
  });
});

describe("spreadsheet", () => {
  it("quotes cells and disarms formulas", () => {
    expect(cell('a "b", c')).toBe('"a ""b"", c"');
    expect(cell("=HYPERLINK(1)")).toBe("'=HYPERLINK(1)");
    expect(cell(" +1")).toBe("' +1");
    expect(cell(-5)).toBe("-5");
    expect(cell(null)).toBe("");
  });
  it("is refused to anyone but an admin", async () => {
    auth.mockResolvedValue({ user: { email: "someone@example.com" } });
    prisma.adminUser.findUnique.mockResolvedValue(null);
    expect((await exportCsv(new NextRequest("http://localhost/admin/export"))).status).toBe(403);
    expect(prisma.report.findMany).not.toHaveBeenCalled();
  });
  it("has one cell per column and follows the filters", async () => {
    asAdmin();
    prisma.report.findMany.mockResolvedValue([{
      id: "r1", createdAt: new Date("2026-12-01T20:00:00Z"), status: "changes", schoolName: "La Salle College (Kowloon)", country: "Hong Kong", projectTitle: "Trees",
      dateImplemented: new Date("2026-11-30"), initiativeTypes: ["energy"], sdgGoals: ["sdg13"], students: 5, faculty: null, staffAdmin: 0, totalParticipants: 5,
      impact: { energy: { kwhReduced: "1,200", basis: "measured", costSavings: "300" } }, postLinks: null, currency: "HKD", reachViews: null, hasReflections: false,
      projectLead: null, submitterName: "A", submitterEmail: "a@b.co", reflection: null,
    }]);
    const text = await (await exportCsv(new NextRequest("http://localhost/admin/export?country=Japan"))).text();
    const [header, row] = text.trim().split("\r\n").map((l) => l.split(","));
    expect(row).toHaveLength(header.length);
    const at = (name: string) => row[header.findIndex((h) => h.replace("\uFEFF", "") === name)];
    expect([at("Submitted"), at("Status"), at("School"), at("kWh of energy saved"), at("Energy cost savings")]).toEqual(["2026-12-02", "Needs changes", "La Salle College", "1200", "300"]);
    expect(prisma.report.findMany.mock.calls[0][0].where.AND[0]).toEqual({ country: "Japan" });
  });
});

describe("needs changes", () => {
  beforeEach(() => {
    asAdmin();
    prisma.report.update.mockResolvedValue({ submitterEmail: "a@b.co", submitterName: "A", projectTitle: "Trees" });
  });
  it("needs a note", async () => {
    expect((await updateStatus("x", "changes", "  ")).error).toMatch(/Write/);
    expect(prisma.report.update).not.toHaveBeenCalled();
  });
  it("saves the note and says whether the email went out", async () => {
    mail.sendChangesRequested.mockResolvedValue(false);
    expect(await updateStatus("x", "changes", " Add a date ")).toEqual({ ok: true, emailed: false });
    expect(prisma.report.update.mock.calls[0][0].data).toEqual({ status: "changes", reviewNote: "Add a date" });
    expect(mail.sendChangesRequested).toHaveBeenCalledWith({ to: "a@b.co", submitterName: "A", projectTitle: "Trees", note: "Add a date" });
  });
  it("clears the note and sends nothing on approval", async () => {
    expect(await updateStatus("x", "approved", "ignored")).toEqual({ ok: true });
    expect(prisma.report.update.mock.calls[0][0].data).toEqual({ status: "approved", reviewNote: null });
    expect(mail.sendChangesRequested).not.toHaveBeenCalled();
  });
});

describe("school addresses", () => {
  it("are different for every listed school", () => {
    const slugs = LEAD_SCHOOLS.map((s) => schoolSlug(s.name));
    expect(slugs.filter((s, i) => !s || slugs.indexOf(s) !== i)).toEqual([]);
  });
  it("are shared by old and new names, and empty when unreadable", () => {
    expect(schoolSlug("La Salle College (Kowloon)")).toBe(schoolSlug("La Salle College"));
    expect(schoolSlug("ラサール")).toBe("");
  });
});

describe("reminders", () => {
  const now = new Date("2026-12-20T01:00:00Z");
  const report = (over: Partial<ReminderReport>): ReminderReport => ({
    id: "r", createdAt: new Date("2026-11-10T00:00:00Z"), schoolName: "La Salle College", submitterName: "A", submitterEmail: "a@b.co",
    projectTitle: "Trees", editToken: "t", hasReflections: true, ...over,
  });
  const none = { optedOut: new Set<string>(), sent: new Set<string>() };

  it("skips schools that reported this month, counting old names and Manila time", () => {
    expect(planReminders([report({ id: "n", createdAt: new Date("2026-11-30T17:00:00Z"), schoolName: "La Salle College (Kowloon)" }), report({})], none, now)).toEqual([]);
  });
  it("asks only the latest person, in one email", () => {
    const plan = planReminders([
      report({ submitterEmail: "New@b.co", createdAt: new Date("2026-11-20T00:00:00Z"), hasReflections: false }),
      report({ id: "old" }),
      report({ id: "other", submitterEmail: "new@b.co", schoolName: "La Salle Gakuen" }),
    ], none, now);
    expect(plan.map((p) => [p.email, p.schools, p.reflections.length])).toEqual([["new@b.co", ["La Salle College", "La Salle Gakuen"], 1]]);
  });
  it("respects opt-outs, sent reflections and age", () => {
    const r = report({ hasReflections: false });
    expect(planReminders([r], { ...none, optedOut: new Set(["a@b.co"]) }, now)).toEqual([]);
    expect(planReminders([r], { ...none, sent: new Set(["reflection:r"]) }, now)[0].reflections).toEqual([]);
    expect(planReminders([report({ createdAt: new Date("2025-11-01"), hasReflections: false })], none, now)).toEqual([]);
  });
  it("never sends the same one twice, and can retry a failure", async () => {
    prisma.report.findMany.mockResolvedValue([report({})]);
    prisma.reminderOptOut.findMany.mockResolvedValue([]);
    prisma.reminderLog.findMany.mockResolvedValue([]);
    prisma.reminderLog.createMany.mockResolvedValue({ count: 0 });
    expect(await sendReminders(now)).toEqual({ sent: 0, failed: 0 });
    expect(mail.sendReminder).not.toHaveBeenCalled();

    prisma.reminderLog.createMany.mockResolvedValue({ count: 1 });
    mail.sendReminder.mockResolvedValue(false);
    expect(await sendReminders(now)).toEqual({ sent: 0, failed: 1 });
    expect(prisma.reminderLog.delete).toHaveBeenCalledWith({ where: { key: "monthly:2026-12:a@b.co" } });
  });
  it("stops only with the right key", async () => {
    const post = (query: string, body = "") => stop(new NextRequest(`http://localhost/api/reminders/stop?${query}`, { method: "POST", body, headers: { "content-type": "application/x-www-form-urlencoded" } }));
    expect(validStop("other@b.co", new URLSearchParams(stopQuery("a@b.co")).get("key"))).toBe(false);
    expect((await post("email=a%40b.co&key=nope")).status).toBe(403);
    expect(prisma.reminderOptOut.upsert).not.toHaveBeenCalled();
    expect((await post(stopQuery("a@b.co"), "List-Unsubscribe=One-Click")).status).toBe(200);
    expect((await post(stopQuery("a@b.co"), "from=page")).status).toBe(303);
    expect(prisma.reminderOptOut.upsert).toHaveBeenCalledTimes(2);
  });
});

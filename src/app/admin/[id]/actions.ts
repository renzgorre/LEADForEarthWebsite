"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getAdmin } from "@/lib/admin";
import { sendChangesRequested } from "@/lib/mail";
import { prisma } from "@/lib/prisma";
import { MAX_NOTE, REPORT_STATUSES } from "@/lib/reportStatus";
import { revalidatePublicReport } from "@/lib/revalidatePublic";
import { countryForSchool } from "@/lib/schoolCountry";

// "Needs changes" comes with a note, which is emailed to whoever sent the report.
// `emailed` is false when the status was saved but that email didn't go out.
export async function updateStatus(id: string, status: string, note = ""): Promise<{ error?: string; ok?: boolean; emailed?: boolean }> {
  if (!(await getAdmin())) return { error: "Unauthorized" };
  if (!REPORT_STATUSES.some((s) => s.key === status)) return { error: "Invalid status." };

  const reviewNote = status === "changes" ? String(note).trim() : null;
  if (reviewNote === "") return { error: "Write what the school needs to change." };
  if (reviewNote && reviewNote.length > MAX_NOTE) return { error: `Keep the note under ${MAX_NOTE} characters.` };

  try {
    const report = await prisma.report.update({
      where: { id },
      data: { status, reviewNote },
      select: { submitterEmail: true, submitterName: true, projectTitle: true },
    });
    revalidatePublicReport(id);
    revalidatePath("/admin");
    revalidatePath(`/admin/${id}`);
    if (!reviewNote) return { ok: true };
    const { submitterEmail: to, submitterName, projectTitle } = report;
    return { ok: true, emailed: await sendChangesRequested({ to, submitterName, projectTitle, note: reviewNote }) };
  } catch {
    return { error: "Failed to update status." };
  }
}

export async function deleteReport(id: string): Promise<{ error?: string }> {
  if (!(await getAdmin())) return { error: "Unauthorized" };

  try {
    await prisma.report.delete({ where: { id } });
  } catch {
    return { error: "Failed to delete report." };
  }
  revalidatePublicReport(id);
  revalidatePath("/admin");
  redirect("/admin");
}

// Editable subset; the fields most likely to need typo fixes.
// Structured (impact/effectiveness/SDGs) stay read-only; those live in JSON blobs.
export async function updateReport(
  id: string,
  data: {
    schoolName: string;
    projectTitle: string;
    description: string;
    dateImplemented: string;
    projectDuration: string;
    targetParticipants: string;
    projectLead: string;
    students: string;
    faculty: string;
    staffAdmin: string;
    totalParticipants: string;
    submitterName: string;
    submitterRole: string;
  }
): Promise<{ error?: string; ok?: boolean }> {
  if (!(await getAdmin())) return { error: "Unauthorized" };

  const toInt = (v: string) => (v.trim() === "" ? null : Number.isFinite(Number(v)) ? Math.trunc(Number(v)) : null);
  const toDate = (v: string) => (v.trim() === "" ? null : new Date(v));

  if (!data.schoolName.trim() || !data.projectTitle.trim()) {
    return { error: "School name and project title are required." };
  }

  const schoolName = data.schoolName.trim();

  try {
    const current = await prisma.report.findUnique({ where: { id }, select: { schoolName: true } });
    if (!current) return { error: "Report not found." };

    await prisma.report.update({
      where: { id },
      data: {
        schoolName,
        // The sector follows the school. Left alone when the name is unchanged,
        // so an unrelated typo fix can't clear a sector that was set by hand.
        ...(schoolName !== current.schoolName && { country: countryForSchool(schoolName) }),
        projectTitle: data.projectTitle.trim(),
        description: data.description.trim() || null,
        dateImplemented: toDate(data.dateImplemented),
        projectDuration: data.projectDuration.trim() || null,
        targetParticipants: data.targetParticipants.trim() || null,
        projectLead: data.projectLead.trim() || null,
        students: toInt(data.students),
        faculty: toInt(data.faculty),
        staffAdmin: toInt(data.staffAdmin),
        totalParticipants: toInt(data.totalParticipants),
        submitterName: data.submitterName.trim(),
        submitterRole: data.submitterRole.trim(),
      },
    });
    revalidatePublicReport(id);
    revalidatePath("/admin");
    revalidatePath(`/admin/${id}`);
    return { ok: true };
  } catch {
    return { error: "Failed to save changes." };
  }
}

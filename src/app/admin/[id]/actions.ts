"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getAdmin } from "@/lib/admin";
import { prisma } from "@/lib/prisma";
import { revalidatePublicReport } from "@/lib/revalidatePublic";
import { countryForSchool } from "@/lib/schoolCountry";

const VALID_STATUSES = new Set(["new", "pending", "approved"]);

export async function updateStatus(id: string, status: string): Promise<{ error?: string; ok?: boolean }> {
  if (!(await getAdmin())) return { error: "Unauthorized" };
  if (!VALID_STATUSES.has(status)) return { error: "Invalid status." };

  try {
    await prisma.report.update({ where: { id }, data: { status } });
    revalidatePublicReport(id);
    revalidatePath("/admin");
    revalidatePath(`/admin/${id}`);
    return { ok: true };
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

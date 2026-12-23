import { prisma } from "@/lib/prisma";
import { certificateImage } from "@/lib/shareImage";
import { slugify } from "@/lib/uploads";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Only approved reports have one, the same rule as the public report itself.
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const report = UUID_RE.test(id)
    ? await prisma.report.findFirst({ where: { id, status: "approved" }, select: { projectTitle: true, schoolName: true, dateImplemented: true } })
    : null;
  if (!report) return new Response("Not found", { status: 404 });
  return certificateImage(report, `leadforearth-certificate-${slugify(report.schoolName, "school")}.png`);
}

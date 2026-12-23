import { prisma } from "@/lib/prisma";
import { previewImage } from "@/lib/shareImage";

export const alt = "The activity, the school and a photo from its #LEADforEarth report";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const dynamic = "force-dynamic";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const report = UUID_RE.test(id)
    ? await prisma.report.findFirst({ where: { id, status: "approved" }, select: { projectTitle: true, schoolName: true, documentationFiles: true } })
    : null;
  return report ? previewImage(report) : new Response("Not found", { status: 404 });
}

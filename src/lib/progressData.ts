import { EXAMPLE_EMAIL } from "@/data/example";
import { postsFrom } from "@/lib/posts";
import { prisma } from "@/lib/prisma";
import { PROGRESS_FIELDS, toProgressRow } from "@/lib/progressRows";
import { schoolSlug } from "@/lib/schoolSlug";

// Only approved reports may be shown publicly. `everything` is for admins.
export async function loadProgress({ everything = false, school }: { everything?: boolean; school?: string } = {}) {
  const all = await prisma.report.findMany({
    where: { submitterEmail: { not: EXAMPLE_EMAIL }, ...(!everything && { status: "approved" }) },
    select: { ...PROGRESS_FIELDS, status: true, reflection: { select: { continuing: true } } },
    orderBy: { createdAt: "desc" },
  });
  // Names are free text, so schools are matched by their page address.
  const reports = school ? all.filter((r) => schoolSlug(r.schoolName) === school) : all;
  return {
    rows: reports.map(toProgressRow),
    posts: await postsFrom(reports),
    waiting: reports.filter((r) => r.status !== "approved").length,
  };
}

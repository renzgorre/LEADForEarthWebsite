import type { MetadataRoute } from "next";
import { EXAMPLE_EMAIL } from "@/data/example";
import { prisma } from "@/lib/prisma";
import { schoolSlug } from "@/lib/schoolSlug";
import { SITE } from "@/lib/site";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const reports = await prisma.report.findMany({
    where: { status: "approved", submitterEmail: { not: EXAMPLE_EMAIL } },
    select: { id: true, updatedAt: true, schoolName: true },
    orderBy: { createdAt: "desc" },
    take: 5000,
  });

  const schools = new Set(reports.map((r) => schoolSlug(r.schoolName)).filter(Boolean));

  return [
    { url: SITE, changeFrequency: "monthly", priority: 1 },
    { url: `${SITE}/community`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE}/progress`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE}/guidelines`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE}/report`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE}/reports/example`, changeFrequency: "yearly", priority: 0.4 },
    { url: `${SITE}/terms`, changeFrequency: "yearly", priority: 0.3 },
    ...[...schools].map((slug) => ({ url: `${SITE}/schools/${slug}`, changeFrequency: "weekly" as const, priority: 0.7 })),
    ...reports.map((r) => ({
      url: `${SITE}/reports/${r.id}`,
      lastModified: r.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];
}

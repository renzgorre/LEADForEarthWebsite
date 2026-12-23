import type { MetadataRoute } from "next";
import { EXAMPLE_EMAIL } from "@/data/example";
import { prisma } from "@/lib/prisma";

const SITE = "https://leadforearth.org";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const reports = await prisma.report.findMany({
    where: { status: "approved", submitterEmail: { not: EXAMPLE_EMAIL } },
    select: { id: true, updatedAt: true },
    orderBy: { createdAt: "desc" },
    take: 5000,
  });

  return [
    { url: SITE, changeFrequency: "monthly", priority: 1 },
    { url: `${SITE}/community`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE}/progress`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE}/guidelines`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE}/report`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE}/reports/example`, changeFrequency: "yearly", priority: 0.4 },
    { url: `${SITE}/terms`, changeFrequency: "yearly", priority: 0.3 },
    ...reports.map((r) => ({
      url: `${SITE}/reports/${r.id}`,
      lastModified: r.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];
}

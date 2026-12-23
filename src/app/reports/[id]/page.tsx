import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import PublicReport from "@/components/PublicReport";
import SkipLink from "@/components/SkipLink";
import { outlineForSchool } from "@/lib/districtMapData";
import { prisma } from "@/lib/prisma";
import { reportCountry } from "@/lib/schoolCountry";
import { schoolSlug } from "@/lib/schoolSlug";

export const revalidate = 300;

// Nothing is built ahead of time, but declaring this lets each report be cached
// after its first visit. Without it the route renders on every request.
export function generateStaticParams(): { id: string }[] {
  return [];
}

// Basic UUID shape check so junk paths short-circuit to 404 before hitting the DB.
const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  if (!UUID_RE.test(id)) return { title: "Report not found | LEADForEarth" };
  const report = await prisma.report.findFirst({
    where: { id, status: "approved" },
    select: { schoolName: true, projectTitle: true, description: true },
  });
  if (!report) return { title: "Report not found | LEADForEarth" };
  const description = report.description?.slice(0, 160) || `A #LEADforEarth report from ${report.schoolName}.`;
  // No images here: opengraph-image.tsx beside this file draws the picture.
  const card = { title: `${report.projectTitle} · ${report.schoolName}`, description };
  return {
    title: `${card.title} | LEADForEarth`,
    description,
    openGraph: { ...card, type: "article", siteName: "LEADForEarth", url: `/reports/${id}` },
    twitter: { ...card, card: "summary_large_image" },
  };
}

export default async function ReportPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!UUID_RE.test(id)) notFound();

  const report = await prisma.report.findFirst({
    where: { id, status: "approved" },
    include: { reflection: true },
    omit: { reviewNote: true },
  });
  if (!report) notFound();

  const country = reportCountry(report);
  const slug = schoolSlug(report.schoolName);
  const countryOutline = outlineForSchool(country, report.schoolName);

  return (
    <>
      <SkipLink />
      <Header />
      <main
        id="main"
        tabIndex={-1}
        className="pt-[68px] focus:outline-none"
        style={{ backgroundColor: "var(--surface-page)" }}
      >
        <PublicReport
          report={report}
          country={country}
          countryOutline={countryOutline}
          schoolHref={slug ? `/schools/${slug}` : undefined}
          certificateHref={`/reports/${report.id}/certificate`}
          top={
            <Link href="/community" className="inline-block py-1 text-[16px] font-semibold text-white underline underline-offset-4 hover:no-underline">
              Back to all schools
            </Link>
          }
        />
      </main>
      <Footer />
    </>
  );
}

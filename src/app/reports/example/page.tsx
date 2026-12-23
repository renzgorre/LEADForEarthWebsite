import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import PublicReport from "@/components/PublicReport";
import SkipLink from "@/components/SkipLink";
import { EXAMPLE_EMAIL } from "@/data/example";
import { outlineForSchool } from "@/lib/districtMapData";
import { prisma } from "@/lib/prisma";
import { reportCountry } from "@/lib/schoolCountry";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "See what your report looks like | LEADForEarth",
  description:
    "A sample #LEADforEarth report so institutions can preview how their own submission will appear once approved.",
};

export default async function ExampleReportPage() {
  const report = await prisma.report.findFirst({
    where: { submitterEmail: EXAMPLE_EMAIL },
    include: { reflection: true },
    omit: { reviewNote: true },
    orderBy: { createdAt: "desc" },
  });
  if (!report) notFound();

  const country = reportCountry(report);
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
          top={
            <div className="rounded-2xl px-5 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-x-8 gap-y-2 bg-[#f2c14e] text-[#231a02]">
              <p className="text-[17px] leading-snug">
                <strong className="font-bold">This is an example.</strong> The details are made up, to show what your own
                report will look like.
              </p>
              <Link href="/report" className="shrink-0 py-1 text-[17px] font-bold underline underline-offset-4 hover:no-underline">
                Start your report
              </Link>
            </div>
          }
        />
      </main>
      <Footer />
    </>
  );
}

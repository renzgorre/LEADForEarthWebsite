import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import ProgressView from "@/components/ProgressView";
import SkipLink from "@/components/SkipLink";
import { LEAD_SCHOOLS } from "@/data/schools";
import { loadProgress } from "@/lib/progressData";
import { schoolSlug } from "@/lib/schoolSlug";

export const revalidate = 300;

// Built on the first visit, then cached.
export function generateStaticParams(): { slug: string }[] {
  return [];
}

type Props = { params: Promise<{ slug: string }> };

// Any school on the district list has a page. Others get one with their first
// approved report.
const loadSchool = cache(async (slug: string) => {
  if (!/^[a-z0-9-]{1,100}$/.test(slug)) return null;
  const listed = LEAD_SCHOOLS.find((s) => schoolSlug(s.name) === slug);
  const { rows, posts } = await loadProgress({ school: slug });
  const name = listed?.name ?? rows[0]?.school;
  return name ? { name, country: listed?.country ?? rows[0]?.country ?? null, rows, posts } : null;
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const school = await loadSchool((await params).slug);
  if (!school) return { title: "School not found | LEADForEarth" };
  return { title: `${school.name} | LEADForEarth`, description: `What ${school.name} has done for #LEADforEarth, from its own reports.` };
}

const monthFormat = new Intl.DateTimeFormat("en-US", { year: "numeric", month: "long", timeZone: "UTC" });
const heading = { color: "var(--text-heading)" };

export default async function SchoolPage({ params }: Props) {
  const school = await loadSchool((await params).slug);
  if (!school) notFound();
  const { name, country, rows, posts } = school;

  return (
    <>
      <SkipLink />
      <Header />
      <main id="main" tabIndex={-1} className="pt-[68px] focus:outline-none" style={{ backgroundColor: "var(--surface-page)" }}>
        <header className="text-white bg-[#0f3d1f]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-14 sm:pb-20">
            <Link href="/community" className="inline-block py-1 text-[16px] font-semibold underline underline-offset-4 hover:no-underline">Back to all schools</Link>
            <h1 className="mt-10 text-4xl sm:text-6xl font-extrabold tracking-tight leading-[1.06] max-w-4xl text-balance [overflow-wrap:anywhere]">{name}</h1>
            {country && <p className="mt-4 text-xl text-white/90">{country}</p>}
          </div>
        </header>

        {rows.length === 0 ? (
          <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight" style={heading}>No published reports yet</h2>
            <p className="mt-4 text-lg leading-relaxed max-w-xl" style={{ color: "var(--text-body)" }}>
              This school&apos;s reports show up here once the committee has approved them.
            </p>
            <Link href="/report" className="mt-8 inline-flex px-8 py-3.5 rounded-full text-[17px] font-semibold text-[color:var(--text-inverse)] bg-[color:var(--brand)] hover:bg-[color:var(--brand-strong)]">Submit a report</Link>
          </section>
        ) : (
          <>
            <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 sm:pt-20">
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight" style={heading}>{rows.length === 1 ? "Its report" : `Its ${rows.length} reports`}</h2>
              <ul className="mt-6 max-w-3xl">
                {rows.map((r) => (
                  <li key={r.id} className="border-t first:border-t-0" style={{ borderColor: "var(--border-default)" }}>
                    <Link href={`/reports/${r.id}`} className="group block py-4">
                      <span className="block text-xl font-semibold leading-snug underline-offset-4 group-hover:underline text-[color:var(--brand)] [overflow-wrap:anywhere]">{r.title}</span>
                      {r.month && <span className="block mt-1 text-[16px]" style={{ color: "var(--text-muted)" }}>{monthFormat.format(new Date(`${r.month}-01`))}</span>}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
            <ProgressView rows={rows} posts={posts} />
          </>
        )}
      </main>
      <Footer />
    </>
  );
}

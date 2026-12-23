import Link from "next/link";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { Landscape, Sky } from "@/components/HeroPlaces";
import HeroScene from "@/components/HeroScenes";
import ProgressView from "@/components/ProgressView";
import SkipLink from "@/components/SkipLink";
import type { Post } from "@/lib/posts";
import type { ProgressRow } from "@/lib/progress";

const mainCls =
  "inline-flex items-center justify-center px-8 py-3.5 rounded-full text-[17px] font-semibold transition-colors text-[color:var(--text-inverse)] bg-[color:var(--brand)] hover:bg-[color:var(--brand-strong)]";
const linkCls = "py-2 text-[16px] font-semibold underline underline-offset-4 hover:no-underline text-[color:var(--brand)]";

export default function ProgressScreen({ rows, posts }: { rows: ProgressRow[]; posts: Post[] }) {
  return (
    <>
      <SkipLink />
      <Header />
      <main id="main" tabIndex={-1} className="pt-[68px] focus:outline-none">
        <section className="relative overflow-hidden text-white bg-[#170d22]">
          <div aria-hidden="true" className="absolute inset-0">
            <Sky name="share" />
            <div className="hidden lg:block"><Landscape name="share" /></div>
            <div className="hidden lg:block absolute bottom-0 inset-x-0 max-w-6xl mx-auto px-8">
              <div className="ml-auto w-[52%]"><HeroScene name="share" /></div>
            </div>
          </div>
          <div className="relative max-w-6xl mx-auto px-6 lg:px-8 pt-14 lg:pt-20 lg:min-h-[480px]">
            <h1 className="text-5xl sm:text-6xl xl:text-7xl font-extrabold leading-[1.05] tracking-tight max-w-2xl text-balance">What we&apos;ve done together</h1>
            <p className="mt-5 text-lg sm:text-xl leading-relaxed max-w-xl text-white/90">
              Every approved report from every school, added up.
            </p>
          </div>
          <div aria-hidden="true" className="lg:hidden relative mt-6">
            <Landscape name="share" />
            <div className="relative"><HeroScene name="share" /></div>
          </div>
        </section>

        {rows.length > 0 ? (
          <ProgressView rows={rows} posts={posts} />
        ) : (
          <section className="py-16 sm:py-24" style={{ backgroundColor: "var(--surface-page)" }}>
            <div className="max-w-6xl mx-auto px-6 lg:px-8">
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight" style={{ color: "var(--text-heading)" }}>The first results are on their way</h2>
              <p className="mt-4 text-lg leading-relaxed max-w-xl" style={{ color: "var(--text-body)" }}>
                Reports show up here once the committee has reviewed them. Yours could be one of the first.
              </p>
            </div>
          </section>
        )}

        <section className="py-14 sm:py-20" style={{ backgroundColor: "var(--surface-page)" }}>
          <div className="max-w-6xl mx-auto px-6 lg:px-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight" style={{ color: "var(--text-heading)" }}>Add your school&apos;s results</h2>
            <div className="flex flex-wrap items-center gap-x-7 gap-y-3 shrink-0">
              <Link href="/report" className={mainCls}>Submit a report</Link>
              <Link href="/community" className={linkCls}>See all schools</Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}

import Link from "next/link";
import CopyHashtag from "@/components/CopyHashtag";
import { ChooseArt, PostArt, ReportArt } from "@/components/StepArt";

const buttonCls = "inline-flex items-center justify-center px-5 py-3 rounded-full text-[15px] font-semibold border transition-colors";
const quietCls = `${buttonCls} text-[color:var(--brand)] border-[color:var(--border-brand)] hover:bg-[color:var(--overlay-brand-hover)]`;
const mainCls = `${buttonCls} text-[color:var(--text-inverse)] border-transparent bg-[color:var(--brand)] hover:bg-[color:var(--brand-strong)]`;

const steps = [
  {
    title: "Choose an action",
    description: "Pick something meaningful and feasible for your own community. Any size counts.",
    art: <ChooseArt />,
    action: (
      <Link href="/guidelines" className={`${quietCls} w-full`}>
        Read the guidelines
      </Link>
    ),
  },
  {
    title: "Post with #LEADforEarth",
    description: "Share photos and stories on your school's official social media, using the campaign hashtag.",
    art: <PostArt />,
    action: <CopyHashtag className={`${quietCls} w-full`} />,
  },
  {
    title: "Submit your report",
    description: "Six short sections that most schools finish in about ten minutes. Sign in with Google to send it.",
    art: <ReportArt />,
    action: (
      <Link href="/report" className={`${mainCls} w-full`}>
        Start your report
      </Link>
    ),
  },
];

export default function WhatWeDo() {
  return (
    <section id="what-we-do" className="py-20 sm:py-24" style={{ backgroundColor: "var(--surface-accent)" }}>
      <div className="max-w-6xl mx-auto px-6 lg:px-8">
        <div className="text-center">
          <h2 className="text-4xl sm:text-5xl font-bold tracking-tight leading-[1.05]" style={{ color: "var(--text-heading)" }}>
            How your school takes part
          </h2>
          <p className="mt-4 text-lg leading-relaxed" style={{ color: "var(--text-body)" }}>
            Three steps, and every campus chooses its own action.
          </p>
        </div>

        <ol className="mt-12 grid md:grid-cols-3 gap-6">
          {steps.map((s, i) => (
            <li
              key={s.title}
              className="flex flex-col rounded-3xl overflow-hidden"
              style={{ backgroundColor: "var(--surface-elevated)", boxShadow: "var(--shadow-card)" }}
            >
              <div className="h-[200px] md:h-[180px] lg:h-[200px]">{s.art}</div>
              <div className="relative flex flex-col flex-1 px-6 pb-6 pt-9">
                <span
                  aria-hidden="true"
                  className="absolute left-6 top-0 -translate-y-1/2 w-12 h-12 rounded-full flex items-center justify-center text-xl font-bold border-4"
                  style={{ backgroundColor: "var(--brand)", color: "var(--text-inverse)", borderColor: "var(--surface-elevated)" }}
                >
                  {i + 1}
                </span>
                <h3 className="text-[22px] md:text-xl lg:text-[22px] font-bold tracking-tight mb-2" style={{ color: "var(--text-heading)" }}>
                  {s.title}
                </h3>
                <p className="text-[16px] leading-relaxed mb-6" style={{ color: "var(--text-body)" }}>
                  {s.description}
                </p>
                <div className="mt-auto">{s.action}</div>
              </div>
            </li>
          ))}
        </ol>

        <div
          className="mt-6 rounded-3xl p-6 lg:px-8 flex flex-col lg:flex-row lg:items-center gap-6 lg:gap-10"
          style={{ backgroundColor: "var(--surface-elevated)", boxShadow: "var(--shadow-card)" }}
        >
          <div className="flex-1">
            <h3 className="text-xl font-bold tracking-tight" style={{ color: "var(--text-heading)" }}>
              What happens next
            </h3>
            <p className="mt-1.5 text-[16px] leading-relaxed" style={{ color: "var(--text-body)" }}>
              The district committee reviews your report, then shares your story alongside other schools.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <Link href="/reports/example" className={quietCls}>
              See an example report
            </Link>
            <Link href="/community" className={quietCls}>
              Browse the community
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import GrowingTree from "./GrowingTree";
import { linkCls } from "./steps";
import s from "./report.module.css";

export type SentReport = { reportId: string; reflectUrl: string; emailed: boolean };

export default function Sent({ result, onAnother }: { result: SentReport; onAnother: () => void }) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [bloom, setBloom] = useState(false);
  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
    const t = setTimeout(() => setBloom(true), 900);
    return () => clearTimeout(t);
  }, []);

  const next = [
    result.emailed ? "We've emailed you a copy, with a link to add your reflection." : "Your report is saved, but we couldn't email your copy.",
    "The committee reviews your report and may contact you with a question.",
    "Once approved, it appears on the Community page and counts toward the district's results.",
  ];

  return (
    <section className="py-10 sm:py-16" style={{ backgroundColor: "var(--surface-page)" }}>
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="rounded-3xl overflow-hidden grid md:grid-cols-[1fr_1.2fr]" style={{ backgroundColor: "var(--surface-elevated)", boxShadow: "var(--shadow-strong)" }}>
          <div className="relative bg-[#143f2a] flex items-end justify-center min-h-[270px] pt-8">
            <GrowingTree stage={bloom ? 7 : 6} className="w-full max-w-[340px]" />
            <svg viewBox="0 0 360 210" className="absolute inset-x-0 top-0 w-full overflow-visible" aria-hidden="true">
              <path className={s.trail} d="M20 190C70 120 120 190 170 120S250 40 322 26" fill="none" stroke="#fff" strokeOpacity={0.55} strokeWidth={2.5} strokeLinecap="round" />
              <g className={s.fly}>
                <path d="M-22 4L22 -14L4 22L-4 8Z" fill="#fff" />
                <path d="M-4 8L22 -14" stroke="#143f2a" strokeWidth={2} />
              </g>
            </svg>
          </div>
          <div className={`p-7 sm:p-10 ${s.rise}`}>
            <h1 ref={headingRef} tabIndex={-1} className="text-4xl sm:text-5xl font-bold tracking-tight leading-[1.1] focus:outline-none" style={{ color: "var(--text-heading)" }}>
              Thank you. Your report is in.
            </h1>
            <h2 className="mt-6 text-[19px] font-bold" style={{ color: "var(--text-heading)" }}>What happens next</h2>
            <ol className="mt-3 space-y-3">
              {next.map((text, i) => (
                <li key={text} className="flex gap-3.5 text-[17px] leading-relaxed" style={{ color: "var(--text-body)" }}>
                  <span aria-hidden="true" className="shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-[15px] font-bold" style={{ backgroundColor: "var(--brand)", color: "var(--text-inverse)" }}>
                    {i + 1}
                  </span>
                  {text}
                </li>
              ))}
            </ol>
          </div>
        </div>

        {result.reflectUrl && (
          <div className="mt-5 rounded-3xl p-7 sm:p-9 flex flex-col md:flex-row md:items-center gap-6" style={{ backgroundColor: "var(--surface-accent)" }}>
            <div className="flex-1 min-w-0">
              <h2 className="text-2xl font-bold tracking-tight" style={{ color: "var(--text-heading)" }}>Add your reflection</h2>
              <p className="mt-2 text-[17px] leading-relaxed" style={{ color: "var(--text-body)" }}>
                Tell us what people learned and what you would do differently. It&apos;s optional, and the committee reads
                it closely. Do it now, or later from {result.emailed ? "the link in your email." : "this link, so please save it:"}
              </p>
              {!result.emailed && <p className="mt-2 text-[15px] [overflow-wrap:anywhere] select-all" style={{ color: "var(--text-primary)" }}>{result.reflectUrl}</p>}
            </div>
            <a
              href={result.reflectUrl}
              className="shrink-0 inline-flex items-center justify-center px-7 py-3.5 rounded-full text-[16px] font-semibold transition-colors text-[color:var(--text-inverse)] bg-[color:var(--brand)] hover:bg-[color:var(--brand-strong)]"
            >
              Write a reflection
            </a>
          </div>
        )}

        <p className="mt-8 flex flex-wrap justify-center gap-x-8 gap-y-3 text-[16px]">
          <button type="button" onClick={onAnother} className={linkCls}>Submit another report</button>
          <Link href="/community" className={linkCls}>Visit the Community page</Link>
        </p>
      </div>
    </section>
  );
}

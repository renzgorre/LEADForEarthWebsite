"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import GrowingTree from "./GrowingTree";
import type { Account } from "./steps";

const NEEDED = [
  { title: "The basics", body: "Your school, a title for the activity, and when it took place." },
  { title: "Your numbers", body: "How many people joined, and any results you measured, such as kilos of waste collected." },
  { title: "Photos and links", body: "Pictures, documents, and links to your posts, if you have them." },
];

const mainCls =
  "inline-flex items-center justify-center min-h-13 px-8 py-3.5 rounded-full text-[17px] font-semibold cursor-pointer transition-colors bg-[#a8d5b0] text-[#0a1e18] hover:bg-white disabled:opacity-60 disabled:cursor-wait focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white";
const plainCls = "py-2 text-[16px] font-semibold text-white underline underline-offset-4 hover:no-underline cursor-pointer";

export default function Intro({ account, ready, draft, onStart, onStartOver }: {
  account: Account;
  ready: boolean;
  draft: { title: string; done: number } | null;
  onStart: () => void;
  onStartOver: () => void;
}) {
  const [grown, setGrown] = useState(0);
  const [confirming, setConfirming] = useState(false);
  const target = draft ? draft.done : 6;

  // Grow one stage at a time after the page appears.
  useEffect(() => {
    if (!ready || grown === target) return;
    const t = setTimeout(() => setGrown((n) => n + Math.sign(target - n)), 260);
    return () => clearTimeout(t);
  }, [ready, grown, target]);

  return (
    <>
      <section className="text-white bg-[#143f2a]">
        <div className="max-w-6xl mx-auto px-6 lg:px-8 pt-12 lg:pt-16 grid md:grid-cols-[1.2fr_1fr] gap-x-10 items-end">
          <div className="md:pb-16 lg:pb-20">
            <h1 className="text-5xl sm:text-6xl xl:text-7xl font-extrabold leading-[1.05] tracking-tight text-balance">
              {draft ? "Welcome back" : "Tell us what you did"}
            </h1>
            <p className="mt-5 text-lg sm:text-xl leading-relaxed max-w-lg text-white/90">
              {draft ? (
                <>
                  Your report{draft.title ? <> on <strong className="font-semibold text-white">{draft.title}</strong></> : ""} is
                  saved, right where you left it.
                </>
              ) : (
                "Six short steps, about ten minutes. Your answers are saved as you go, so you can stop and come back."
              )}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3">
              <button type="button" onClick={onStart} disabled={!ready} className={mainCls}>
                {draft ? "Continue your report" : "Start your report"}
              </button>
              {!draft && (
                <Link href="/reports/example" className={plainCls}>
                  See a finished example
                </Link>
              )}
              {draft && !confirming && (
                <button type="button" onClick={() => setConfirming(true)} className={plainCls}>
                  Start over
                </button>
              )}
            </div>
            {draft && confirming && (
              <div role="alert" className="mt-5 text-[16px] leading-relaxed">
                <p>This deletes your saved answers and any files you attached. It can&apos;t be undone.</p>
                <div className="mt-1 flex gap-6">
                  <button
                    type="button"
                    className={plainCls}
                    onClick={() => {
                      setConfirming(false);
                      onStartOver();
                    }}
                  >
                    Delete and start over
                  </button>
                  <button type="button" onClick={() => setConfirming(false)} className={plainCls}>
                    Keep my report
                  </button>
                </div>
              </div>
            )}
          </div>
          <GrowingTree stage={grown} className="w-full max-w-[420px] mx-auto mt-8 md:mt-0" />
        </div>
      </section>

      <section className="py-16 sm:py-20" style={{ backgroundColor: "var(--surface-page)" }}>
        <div className="max-w-6xl mx-auto px-6 lg:px-8">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight" style={{ color: "var(--text-heading)" }}>Good to have with you</h2>
          <ul className="mt-7 grid md:grid-cols-3 gap-x-10 gap-y-7">
            {NEEDED.map((n) => (
              <li key={n.title} className="border-t-4 pt-4" style={{ borderColor: "var(--brand-light)" }}>
                <h3 className="text-xl font-bold tracking-tight" style={{ color: "var(--text-heading)" }}>{n.title}</h3>
                <p className="mt-1.5 text-[17px] leading-relaxed" style={{ color: "var(--text-body)" }}>{n.body}</p>
              </li>
            ))}
          </ul>
          {!account.email && account.signIn && (
            <div className="mt-12 rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center gap-5" style={{ backgroundColor: "var(--surface-accent)" }}>
              <p className="flex-1 text-[17px] leading-relaxed" style={{ color: "var(--text-body)" }}>
                <strong className="font-semibold" style={{ color: "var(--text-heading)" }}>You&apos;ll need a Google account to send the report.</strong>{" "}
                Sign in now to attach photos and continue on any device, or do it at the end.
              </p>
              {account.signIn}
            </div>
          )}
        </div>
      </section>
    </>
  );
}

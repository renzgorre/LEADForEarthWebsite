"use client";

import { REVIEW, STEPS, summarize, type Problem } from "./formState";
import { useForm } from "./fields";
import { linkCls, type Account } from "./steps";
import s from "./report.module.css";

export type Consent = { accurate: boolean; terms: boolean };

export default function Review({ account, problems, consent, onConsent, asked, onEdit }: {
  account: Account;
  problems: Problem[];
  consent: Consent;
  onConsent: (next: Consent) => void;
  // True once the person tried to send without ticking both boxes.
  asked: boolean;
  onEdit: (step: number) => void;
}) {
  const { form } = useForm();
  const rows = summarize(form);

  const check = (key: keyof Consent, text: React.ReactNode) => (
    <label
      className="flex items-start gap-3.5 p-4 rounded-2xl border cursor-pointer transition-colors"
      style={{
        borderColor: consent[key] ? "var(--brand)" : asked ? "var(--danger-fg)" : "var(--border-strong)",
        backgroundColor: consent[key] ? "var(--surface-accent)" : undefined,
      }}
    >
      <input
        type="checkbox"
        checked={consent[key]}
        onChange={(e) => onConsent({ ...consent, [key]: e.target.checked })}
        aria-invalid={asked && !consent[key]}
        className="mt-0.5 w-5 h-5 shrink-0 accent-green-700"
      />
      <span className="text-[16px] leading-relaxed" style={{ color: "var(--text-body)" }}>{text}</span>
    </label>
  );

  return (
    <>
      {problems.length > 0 && (
        <div className={`rounded-2xl p-5 bg-[#f2c14e] text-[#231a02] ${s.reveal}`}>
          <p className="text-[17px] font-bold">
            {problems.length === 1 ? "One answer still needs you" : `${problems.length} answers still need you`}
          </p>
          <ul className="mt-2 space-y-1">
            {problems.map((p) => (
              <li key={p.path}>
                <button type="button" onClick={() => onEdit(p.step)} className="py-1 text-left text-[16px] font-semibold underline underline-offset-4 hover:no-underline cursor-pointer">
                  {p.message}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div>
        {STEPS.slice(0, REVIEW).map((step, i) => (
          <section key={step.short} className="py-5 border-t first:border-t-0 first:pt-0" style={{ borderColor: "var(--border-default)" }}>
            <div className="flex items-baseline justify-between gap-4">
              <h3 className="text-[19px] font-bold tracking-tight" style={{ color: "var(--text-heading)" }}>{step.short}</h3>
              <button type="button" onClick={() => onEdit(i)} className={`${linkCls} py-1 text-[16px]`}>
                {rows[i].length ? "Change" : "Add"}
                <span className="sr-only"> {step.short.toLowerCase()}</span>
              </button>
            </div>
            {rows[i].length ? (
              <dl className="mt-2 grid sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-x-6 text-[16px] leading-relaxed">
                {rows[i].map((r, n) => (
                  <div key={n} className="contents">
                    <dt className="sm:py-1" style={{ color: "var(--text-muted)" }}>{r.label}</dt>
                    <dd className="pb-2.5 sm:py-1 whitespace-pre-line [overflow-wrap:anywhere]" style={{ color: "var(--text-primary)" }}>{r.value}</dd>
                  </div>
                ))}
              </dl>
            ) : (
              <p className="mt-1 text-[16px]" style={{ color: "var(--text-muted)" }}>Nothing added. That&apos;s fine if it doesn&apos;t apply.</p>
            )}
          </section>
        ))}
      </div>

      <div className="rounded-2xl p-5 text-[16px] leading-relaxed" style={{ backgroundColor: "var(--surface-accent)", color: "var(--text-body)" }}>
        <h3 className="text-[18px] font-bold" style={{ color: "var(--text-heading)" }}>What happens to your report</h3>
        <p className="mt-1">
          The committee reviews it first. Once approved, it appears on the Community page and counts toward the
          district&apos;s results. Your email address is only for the committee.
        </p>
      </div>

      {account.email ? (
        <div className="space-y-3">
          {check(
            "accurate",
            "Everything above is accurate to the best of my knowledge, and my institution is OK with the committee reaching out if they have follow-up questions.",
          )}
          {check(
            "terms",
            <>
              I have read and accept the{" "}
              <a href="/terms" target="_blank" rel="noopener noreferrer" className={linkCls}>
                Report Submission Terms
              </a>
              . In particular, my institution has obtained every consent required under section 4 for each person
              appearing in the photos or documents we uploaded, including a parent or guardian&apos;s consent for anyone
              under 18.
            </>,
          )}
        </div>
      ) : (
        <p className="text-[17px] leading-relaxed" style={{ color: "var(--text-body)" }}>
          <strong className="font-semibold" style={{ color: "var(--text-heading)" }}>Sign in with Google to send it.</strong>{" "}
          This confirms the report comes from a real person. You&apos;ll come straight back here with your answers in place.
        </p>
      )}
    </>
  );
}

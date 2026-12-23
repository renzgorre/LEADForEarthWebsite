"use client";

import { useEffect, useMemo, useReducer, useRef, useState } from "react";
import { TERMS_VERSION } from "@/lib/terms";
import { FormProvider } from "@/components/report/fields";
import {
  INITIAL,
  REVIEW,
  STEPS,
  forSending,
  parseDraft,
  pickDraft,
  problemsIn,
  reducer,
  type Draft,
  type Report,
} from "@/components/report/formState";
import Intro from "@/components/report/Intro";
import ProgressPanel, { type StepState } from "@/components/report/ProgressPanel";
import Review, { type Consent } from "@/components/report/Review";
import Sent, { type SentReport } from "@/components/report/Sent";
import { AboutYou, Activity, HowItWent, People, Results, Sharing, type Account } from "@/components/report/steps";
import s from "@/components/report/report.module.css";

// Climate literacy, participant feedback, the Lasallian reflection and lessons
// learned are filed afterwards from the link in the confirmation email
// (/report/[id]/reflect), so sending the report itself stays short.

const STORAGE_KEY = "lfe-report-draft-v1";
// Set once the form is open, so a refresh or the trip to Google and back
// returns to the same step instead of the welcome page.
const OPEN_KEY = "lfe-report-open";
const SIGN_IN_FORM = "lfe-signin-form";

const NO_CONSENT: Consent = { accurate: false, terms: false };

const mainCls =
  "inline-flex items-center justify-center gap-2.5 min-h-13 px-8 py-3 rounded-full text-[17px] font-semibold cursor-pointer transition-colors text-[color:var(--text-inverse)] bg-[color:var(--brand)] hover:bg-[color:var(--brand-strong)] disabled:cursor-wait focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[color:var(--brand)]";

function readLocal(): Draft | null {
  try {
    return parseDraft(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null"));
  } catch {
    return null;
  }
}

function setOpenFlag(open: boolean) {
  try {
    if (open) sessionStorage.setItem(OPEN_KEY, "1");
    else sessionStorage.removeItem(OPEN_KEY);
  } catch { /* storage may be turned off */ }
}

type Props = {
  initialSubmitter?: { name?: string; email?: string };
  signInAction?: () => Promise<void>;
  signOutAction?: () => Promise<void>;
};

export default function ReportForm({ initialSubmitter, signInAction, signOutAction }: Props = {}) {
  const email = initialSubmitter?.email || null;
  const accountName = initialSubmitter?.name ?? "";

  const [form, dispatch] = useReducer(reducer, INITIAL);
  const [step, setStep] = useState(0);
  const [visited, setVisited] = useState<number[]>([]);
  const [direction, setDirection] = useState<"forward" | "back">("forward");
  const [screen, setScreen] = useState<"intro" | "form">("intro");
  const [ready, setReady] = useState(false);
  const [saved, setSaved] = useState("");
  // Steps where the person tried to go on; their messages stay visible.
  const [tried, setTried] = useState<number[]>([]);
  const [nudge, setNudge] = useState({ count: 0, text: "" });
  const [consent, setConsent] = useState(NO_CONSENT);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState<SentReport | null>(null);

  const topRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  // What is already stored, to tell real changes from re-renders.
  const stored = useRef({ all: "", form: "", savedAt: 0 });

  const problems = useMemo(() => problemsIn(form), [form]);
  const problemsHere = problems.filter((p) => p.step === step);
  const errors = tried.includes(step) ? Object.fromEntries(problemsHere.map((p) => [p.path, p.message])) : {};

  const states = STEPS.map((_, i): StepState => {
    const missing = problems.some((p) => p.step === i);
    if (i < REVIEW && visited.includes(i) && missing) return "attention";
    if (i === step) return "current";
    return i < REVIEW && visited.includes(i) ? "done" : "todo";
  });
  const grown = visited.filter((i) => i < REVIEW && !problems.some((p) => p.step === i)).length;

  // The account's name fills an empty field only; the email always comes from
  // the account, and the server enforces that.
  const withAccount = (f: Report): Report =>
    email ? { ...f, submitter: { ...f.submitter, email, name: f.submitter.name || accountName } } : f;

  function draftNow(): Draft {
    const formText = JSON.stringify(form);
    if (formText !== stored.current.form) stored.current.savedAt = Date.now();
    stored.current.form = formText;
    return { form, step, visited, savedAt: stored.current.savedAt, owner: email };
  }

  function saveLocal(draft: Draft): boolean {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
      return true;
    } catch {
      return false; // full or turned off
    }
  }

  async function saveToAccount(draft: Draft): Promise<boolean> {
    try {
      const res = await fetch("/api/report/draft", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(draft),
      });
      return res.ok;
    } catch {
      return false; // offline; this device still has it
    }
  }

  // Open the newest draft, from this device or the account.
  useEffect(() => {
    let cancelled = false;
    async function load() {
      const local = readLocal();
      let account: Draft | null = null;
      if (email) {
        try {
          const res = await fetch("/api/report/draft", { cache: "no-store", signal: AbortSignal.timeout(8000) });
          if (res.ok) account = parseDraft((await res.json())?.draft);
        } catch { /* offline; use this device's copy */ }
      }
      if (cancelled) return;
      const draft = pickDraft(local, account, email);
      const base = draft?.form ?? INITIAL;
      const next: Report = email
        ? { ...base, submitter: { ...base.submitter, email, name: base.submitter.name || accountName } }
        : base;
      const at = draft?.step ?? 0;
      const seen = draft?.visited ?? [];
      stored.current = {
        // Work that only this device has still needs to reach the account.
        all: draft && draft === local && email ? "" : JSON.stringify([next, at, seen]),
        form: JSON.stringify(next),
        savedAt: draft?.savedAt ?? 0,
      };
      dispatch({ type: "REPLACE", form: next });
      setStep(at);
      setVisited(seen);
      let wasOpen = false;
      try {
        wasOpen = sessionStorage.getItem(OPEN_KEY) === "1";
      } catch { /* storage may be turned off */ }
      if (wasOpen && draft) setScreen("form");
      setReady(true);
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [email, accountName]);

  // Save shortly after each change: always on this device, and to the account
  // when signed in.
  useEffect(() => {
    if (!ready || sent) return;
    const all = JSON.stringify([form, step, visited]);
    if (all === stored.current.all) return;
    const timer = setTimeout(async () => {
      stored.current.all = all;
      const draft = draftNow();
      const onDevice = saveLocal(draft);
      const onAccount = email ? await saveToAccount(draft) : false;
      setSaved(onAccount ? "Saved to your account" : onDevice ? "Saved on this device" : "Not saved. Please keep this page open.");
    }, 900);
    return () => clearTimeout(timer);
    // draftNow only reads the values listed here.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, sent, form, step, visited, email]);

  function show(top: boolean) {
    // After React has drawn the new step.
    requestAnimationFrame(() => {
      if (top) {
        const y = (topRef.current?.getBoundingClientRect().top ?? 0) + window.scrollY - 84;
        window.scrollTo({ top: Math.max(0, y), behavior: "instant" });
      }
      headingRef.current?.focus({ preventScroll: true });
    });
  }

  function goTo(next: number) {
    if (next === step || next < 0 || next > REVIEW) return;
    setVisited((v) => (v.includes(step) ? v : [...v, step]));
    // Coming back to a step that needs something: say what, right away.
    if (step === REVIEW || visited.includes(next)) setTried((t) => (t.includes(next) ? t : [...t, next]));
    setDirection(next > step ? "forward" : "back");
    setStep(next);
    setNudge({ count: 0, text: "" });
    show(true);
  }

  function complain(text: string, focus: boolean) {
    setNudge((n) => ({ count: n.count + 1, text }));
    if (focus)
      requestAnimationFrame(() => {
        const field = document.querySelector<HTMLElement>("#lfe-report-form :is([aria-invalid=true], [data-invalid=true])");
        field?.focus({ preventScroll: true });
        // Centered, so the question above the field is not under the header.
        field?.scrollIntoView({ block: "center", behavior: "instant" });
      });
  }

  async function send() {
    if (sending) return;
    if (problems.length) return complain("A few answers are still missing. They are listed at the top of this step.", false);
    if (!consent.accurate || !consent.terms) {
      setTried((t) => [...t, REVIEW]);
      return complain("Please tick both boxes to send your report.", true);
    }
    setSending(true);
    setNudge({ count: 0, text: "" });
    try {
      const res = await fetch("/api/report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...forSending(form), termsAccepted: consent.terms, termsVersion: TERMS_VERSION }),
      });
      const result = await res.json().catch(() => null);
      if (!res.ok) throw new Error(result?.error ?? "We couldn't send your report. Your answers are saved, so please try again.");
      setSent({ reportId: result.reportId, reflectUrl: result.reflectUrl, emailed: Boolean(result.emailed) });
      window.scrollTo({ top: 0, behavior: "instant" });
      forgetDraft();
    } catch (err) {
      // fetch itself throws a TypeError when there is no connection.
      complain(
        err instanceof Error && !(err instanceof TypeError)
          ? err.message
          : "We couldn't reach the server. Your answers are saved. Check your connection and try again.",
        false,
      );
    } finally {
      setSending(false);
    }
  }

  function forgetDraft() {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch { /* ignore */ }
    setOpenFlag(false);
    if (email) fetch("/api/report/draft", { method: "DELETE" }).catch(() => { /* best effort */ });
  }

  function startWith(next: Report) {
    stored.current = { all: JSON.stringify([next, 0, []]), form: JSON.stringify(next), savedAt: 0 };
    dispatch({ type: "REPLACE", form: next });
    setStep(0);
    setVisited([]);
    setTried([]);
    setConsent(NO_CONSENT);
    setNudge({ count: 0, text: "" });
    setSaved("");
  }

  function openForm() {
    setOpenFlag(true);
    setScreen("form");
    show(true);
  }

  function startOver() {
    // The files were only ever part of this draft.
    for (const file of form.documentationFiles) {
      fetch("/api/upload/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ publicId: file.publicId, resourceType: file.resourceType }),
      }).catch(() => { /* best effort */ });
    }
    forgetDraft();
    startWith(withAccount(INITIAL));
  }

  function another() {
    // Same person, same school: keep those answers.
    const next = structuredClone(INITIAL);
    next.submitter = { ...form.submitter };
    next.overview.schoolName = form.overview.schoolName;
    next.currency = form.currency;
    startWith(next);
    setSent(null);
    openForm();
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (step === REVIEW) {
      if (email) send();
      return;
    }
    if (problemsHere.length) {
      setTried((t) => (t.includes(step) ? t : [...t, step]));
      complain(problemsHere.length === 1 ? "One answer above needs your attention." : `${problemsHere.length} answers above need your attention.`, true);
      return;
    }
    goTo(step + 1);
  }

  const account: Account = {
    email,
    signIn: signInAction ? (
      <button
        type="submit"
        form={SIGN_IN_FORM}
        // Leaving the page: store the latest answers first.
        onClick={() => {
          if (ready && screen === "form") saveLocal(draftNow());
        }}
        className={`${mainCls} shrink-0`}
      >
        <svg viewBox="0 0 24 24" className="w-5 h-5" aria-hidden="true">
          <path fill="currentColor" d="M21.35 11.1H12v3.2h5.35c-.23 1.4-1.63 4.1-5.35 4.1-3.22 0-5.85-2.67-5.85-5.95S8.78 6.5 12 6.5c1.83 0 3.06.78 3.76 1.45l2.57-2.47C16.7 3.9 14.55 3 12 3 6.98 3 3 6.98 3 12s3.98 9 9 9c5.2 0 8.63-3.65 8.63-8.78 0-.6-.07-1.05-.15-1.52z" />
        </svg>
        Sign in with Google
      </button>
    ) : null,
    switchAccount: signOutAction ? () => signOutAction() : undefined,
  };

  if (sent) return <Sent result={sent} onAnother={another} />;

  const hasDraft = ready && (visited.length > 0 || stored.current.savedAt > 0);

  return (
    <>
      {/* Its own form, because forms can't be nested. */}
      {signInAction && !email && <form id={SIGN_IN_FORM} action={signInAction} className="hidden" />}
      {screen === "intro" ? (
        <Intro
          account={account}
          ready={ready}
          draft={hasDraft ? { title: form.overview.projectTitle.trim(), done: grown } : null}
          onStart={openForm}
          onStartOver={startOver}
        />
      ) : (
        <FormProvider value={{ form, errors, set: (path, value) => dispatch({ type: "SET", path, value }) }}>
          <section className="py-6 sm:py-10" style={{ backgroundColor: "var(--surface-page)" }}>
            <div ref={topRef} className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-[290px_minmax(0,1fr)] gap-5 lg:gap-8 items-start">
              <ProgressPanel step={step} states={states} grown={grown} saved={saved} onGo={goTo} />

              <form
                id="lfe-report-form"
                noValidate
                onSubmit={onSubmit}
                className="min-w-0 rounded-3xl p-5 sm:p-9"
                style={{ backgroundColor: "var(--surface-elevated)", boxShadow: "var(--shadow-card)" }}
              >
                <div key={step} className={direction === "forward" ? s.forward : s.back}>
                  <h1 ref={headingRef} tabIndex={-1} className="text-3xl sm:text-4xl font-bold tracking-tight leading-[1.1] focus:outline-none" style={{ color: "var(--text-heading)" }}>
                    {STEPS[step].title}
                  </h1>
                  <p className="mt-3 text-[17px] leading-relaxed max-w-2xl" style={{ color: "var(--text-body)" }}>
                    {STEPS[step].intro}
                  </p>
                  <div className="mt-8 space-y-7">
                    {step === 0 && <AboutYou account={account} />}
                    {step === 1 && <Activity />}
                    {step === 2 && <People />}
                    {step === 3 && <Results />}
                    {step === 4 && <HowItWent />}
                    {step === 5 && <Sharing account={account} />}
                    {step === REVIEW && (
                      <Review
                        account={account}
                        problems={problems}
                        consent={consent}
                        onConsent={setConsent}
                        asked={tried.includes(REVIEW)}
                        onEdit={goTo}
                      />
                    )}
                  </div>
                </div>

                <div role="alert">
                  {nudge.text && (
                    // The key replays the shake on every attempt.
                    <p key={nudge.count} className={`mt-8 rounded-xl px-4 py-3 text-[16px] font-semibold ${s.shake}`} style={{ backgroundColor: "var(--danger-bg)", color: "var(--danger-fg)" }}>
                      {nudge.text}
                    </p>
                  )}
                </div>

                <div className="mt-8 pt-6 border-t flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3" style={{ borderColor: "var(--border-default)" }}>
                  {step > 0 ? (
                    <button
                      type="button"
                      onClick={() => goTo(step - 1)}
                      className="min-h-13 px-6 rounded-full text-[17px] font-semibold cursor-pointer transition-colors text-[color:var(--brand)] hover:bg-[color:var(--overlay-brand-hover)]"
                    >
                      Back
                    </button>
                  ) : (
                    <span />
                  )}
                  {step < REVIEW ? (
                    <button type="submit" className={mainCls}>
                      Next: {STEPS[step + 1].short.toLowerCase()}
                    </button>
                  ) : email ? (
                    <button type="submit" disabled={sending} className={mainCls}>
                      <svg viewBox="0 0 24 24" className={`w-5 h-5 ${sending ? s.plane : ""}`} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M22 2 11 13" />
                        <path d="M22 2 15 22l-4-9-9-4 20-7Z" />
                      </svg>
                      {sending ? "Sending your report" : "Send report"}
                    </button>
                  ) : (
                    account.signIn
                  )}
                </div>
              </form>
            </div>
          </section>
        </FormProvider>
      )}
    </>
  );
}

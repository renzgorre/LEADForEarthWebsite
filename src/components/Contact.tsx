"use client";

import { useState } from "react";
import MailArt from "@/components/MailArt";
import { CONTACT_LIMITS } from "@/lib/contact";

type FormState = "idle" | "loading" | "success" | "error";

// Inputs pick up their border/background/text/placeholder colors from CSS
// tokens (see globals.css) via inline style so dark mode flips them
// automatically. The focus ring uses focus-visible for keyboard-only.
const inputCls =
  "w-full rounded-xl px-4 py-3.5 text-[16px] focus:outline-none transition";
const inputStyle: React.CSSProperties = {
  border: "1.5px solid var(--border-strong)",
  backgroundColor: "var(--surface)",
  color: "var(--text-primary)",
};
const labelCls = "block text-[15px] font-semibold mb-1.5";
const labelStyle: React.CSSProperties = { color: "var(--text-heading)" };

export default function Contact() {
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    organization: "",
    subject: "",
    message: "",
    website: "", // honeypot: hidden from people, tempting to bots
  });
  const [status, setStatus] = useState<FormState>("idle");
  const [errorMsg, setErrorMsg] = useState("");

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    setErrorMsg("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          name: `${form.firstName} ${form.lastName}`.trim(),
        }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error ?? "Something went wrong.");
      }
      setStatus("success");
      setForm({
        firstName: "",
        lastName: "",
        email: "",
        organization: "",
        subject: "",
        message: "",
        website: "",
      });
    } catch (err) {
      setStatus("error");
      setErrorMsg(err instanceof Error ? err.message : "Something went wrong.");
    }
  }

  return (
    <section id="contact" style={{ backgroundColor: "var(--surface-page)" }} className="py-20 sm:py-24">
      <div className="max-w-6xl mx-auto px-6 lg:px-8">
        <div
          className="rounded-3xl overflow-hidden grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]"
          style={{ backgroundColor: "var(--surface-elevated)", boxShadow: "var(--shadow-strong)" }}
        >
          {/* Fixed colors, like the hero: the same in both themes. */}
          <div className="flex flex-col overflow-hidden text-white" style={{ backgroundColor: "#143f2a" }}>
            <div className="p-7 sm:p-10 lg:pb-6">
              <h2 className="text-4xl sm:text-5xl font-bold tracking-tight leading-[1.05]">Contact us</h2>
              <p className="mt-4 text-[17px] leading-relaxed text-white/90">
                Questions, ideas, or ready to bring your campus in? Drop us a note.
              </p>
              <p className="mt-6 text-[15px] text-white/85">Prefer email?</p>
              <a
                href="mailto:LeadForEarth@gmail.com"
                className="mt-1 inline-block text-[18px] font-semibold underline underline-offset-4 hover:no-underline break-all"
                style={{ color: "#a8d5b0" }}
              >
                LeadForEarth@gmail.com
              </a>
            </div>
            <div className="h-[220px] sm:h-[380px] lg:h-auto lg:flex-1 lg:min-h-[260px] relative">
              <div className="absolute inset-0">
                <MailArt />
              </div>
            </div>
          </div>

          <div className="p-6 sm:p-10">
            {status === "success" ? (
              <div className="h-full flex items-center justify-center">
                <SuccessState onReset={() => setStatus("idle")} />
              </div>
            ) : (
              <>
                {status === "error" && (
                  <div
                    role="alert"
                    className="mb-5 flex items-start gap-3 px-4 py-3 rounded-xl text-[15px]"
                    style={{
                      backgroundColor: "var(--danger-bg)",
                      border: "1px solid var(--danger-border)",
                      color: "var(--danger-fg)",
                    }}
                  >
                    <svg viewBox="0 0 24 24" className="w-4 h-4 mt-0.5 shrink-0" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="12" cy="12" r="10" />
                      <line x1="12" y1="8" x2="12" y2="12" />
                      <line x1="12" y1="16" x2="12.01" y2="16" />
                    </svg>
                    <span>{errorMsg}</span>
                  </div>
                )}

                <form className="space-y-5" onSubmit={handleSubmit}>
                  <div aria-hidden="true" className="hidden">
                    <label htmlFor="website">Leave this empty</label>
                    <input
                      id="website"
                      type="text"
                      name="website"
                      value={form.website}
                      onChange={handleChange}
                      tabIndex={-1}
                      autoComplete="off"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label htmlFor="firstName" className={labelCls} style={labelStyle}>
                        First name <span style={{ color: "var(--danger-fg)" }}>*</span>
                      </label>
                      <input
                        id="firstName"
                        type="text"
                        name="firstName"
                        value={form.firstName}
                        maxLength={CONTACT_LIMITS.firstName}
                        onChange={handleChange}
                        placeholder="Juan"
                        required
                        className={inputCls}
                        style={inputStyle}
                      />
                    </div>
                    <div>
                      <label htmlFor="lastName" className={labelCls} style={labelStyle}>
                        Last name <span style={{ color: "var(--danger-fg)" }}>*</span>
                      </label>
                      <input
                        id="lastName"
                        type="text"
                        name="lastName"
                        value={form.lastName}
                        maxLength={CONTACT_LIMITS.lastName}
                        onChange={handleChange}
                        placeholder="Dela Cruz"
                        required
                        className={inputCls}
                        style={inputStyle}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label htmlFor="email" className={labelCls} style={labelStyle}>
                        Email <span style={{ color: "var(--danger-fg)" }}>*</span>
                      </label>
                      <input
                        id="email"
                        type="email"
                        name="email"
                        value={form.email}
                        maxLength={CONTACT_LIMITS.email}
                        onChange={handleChange}
                        placeholder="you@example.com"
                        required
                        className={inputCls}
                        style={inputStyle}
                      />
                    </div>
                    <div>
                      <label htmlFor="organization" className={labelCls} style={labelStyle}>
                        Organization <span className="font-normal" style={{ color: "var(--text-muted)" }}>(optional)</span>
                      </label>
                      <input
                        id="organization"
                        type="text"
                        name="organization"
                        value={form.organization}
                        onChange={handleChange}
                        placeholder="De La Salle University"
                        className={inputCls}
                        style={inputStyle}
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="subject" className={labelCls} style={labelStyle}>
                      Subject <span style={{ color: "var(--danger-fg)" }}>*</span>
                    </label>
                    <input
                      id="subject"
                      type="text"
                      name="subject"
                      value={form.subject}
                      maxLength={CONTACT_LIMITS.subject}
                      onChange={handleChange}
                      placeholder="How can we help?"
                      required
                      className={inputCls}
                      style={inputStyle}
                    />
                  </div>

                  <div>
                    <label htmlFor="message" className={labelCls} style={labelStyle}>
                      Message <span style={{ color: "var(--danger-fg)" }}>*</span>
                    </label>
                    <textarea
                      id="message"
                      rows={4}
                      name="message"
                      value={form.message}
                      maxLength={CONTACT_LIMITS.message}
                      onChange={handleChange}
                      placeholder="Tell us what's on your mind…"
                      required
                      className={`${inputCls} resize-y min-h-[140px]`}
                      style={inputStyle}
                    />
                  </div>

                  <div className="pt-1">
                    <button
                      type="submit"
                      disabled={status === "loading"}
                      className="inline-flex items-center justify-center gap-2 w-full px-8 py-3.5 rounded-full font-semibold text-[16px] transition-colors text-[color:var(--text-inverse)] bg-[color:var(--brand)] hover:bg-[color:var(--brand-strong)] disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      {status === "loading" ? (
                        <>
                          <svg viewBox="0 0 24 24" className="w-4 h-4 animate-spin" fill="none" aria-hidden="true">
                            <circle cx="12" cy="12" r="9" stroke="rgba(255,255,255,0.3)" strokeWidth={2.5} />
                            <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" />
                          </svg>
                          Sending…
                        </>
                      ) : (
                        <>
                          Send message
                          <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
                            <line x1="5" y1="12" x2="19" y2="12" />
                            <polyline points="12 5 19 12 12 19" />
                          </svg>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function SuccessState({ onReset }: { onReset: () => void }) {
  return (
    <div role="status" className="text-center py-8 sm:py-12">
      <div
        className="w-16 h-16 mx-auto mb-6 rounded-full flex items-center justify-center"
        style={{ backgroundColor: "var(--surface-accent)", color: "var(--brand)" }}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" className="w-7 h-7">
          <polyline points="20 6 9 17 4 12" />
        </svg>
      </div>
      <h3
        className="text-3xl font-bold tracking-tight mb-3"
        style={{ color: "var(--text-heading)" }}
      >
        Thanks for reaching out.
      </h3>
      <p className="text-[17px] mb-8 max-w-sm mx-auto leading-relaxed" style={{ color: "var(--text-muted)" }}>
        Your message is in. We&apos;ll get back to you soon.
      </p>
      <button
        onClick={onReset}
        className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-[13.5px] font-semibold transition-all duration-200 hover:-translate-y-px"
        style={{
          color: "var(--brand)",
          backgroundColor: "transparent",
          boxShadow: "inset 0 0 0 1.5px var(--border-brand)",
        }}
      >
        Send another message
      </button>
    </div>
  );
}

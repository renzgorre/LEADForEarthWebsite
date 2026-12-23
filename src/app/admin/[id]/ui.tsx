"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { MAX_NOTE, REPORT_STATUSES, statusOf } from "@/lib/reportStatus";
import { updateStatus, deleteReport } from "./actions";

export function StatusControl({
  reportId, currentStatus, submitterEmail,
}: { reportId: string; currentStatus: string; submitterEmail: string }) {
  const [open, setOpen] = useState(false);
  const [asking, setAsking] = useState(false);
  const [note, setNote] = useState("");
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();
  const [status, setStatus] = useState(currentStatus);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    if (open) document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [open]);

  function save(next: string) {
    const before = status;
    setMessage("");
    setStatus(next);
    startTransition(async () => {
      const res = await updateStatus(reportId, next, note);
      if (res.error) {
        setStatus(before);
        setMessage(res.error);
        return;
      }
      setAsking(false);
      setNote("");
      if (next === "changes")
        setMessage(res.emailed ? `Sent to ${submitterEmail}.` : `Saved, but the email didn't go out. Please write to ${submitterEmail} yourself.`);
    });
  }

  function pick(next: string) {
    setOpen(false);
    setMessage("");
    // Can be picked again to send another note.
    if (next === "changes") return setAsking(true);
    setAsking(false);
    if (next !== status) save(next);
  }

  const style = statusOf(status);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        disabled={pending}
        aria-haspopup="menu"
        aria-expanded={open}
        className="inline-flex items-center gap-2 text-[12px] font-semibold px-3 py-1.5 rounded-full transition-all duration-200 disabled:opacity-60"
        style={{
          backgroundColor: style.bg,
          color: style.color,
          boxShadow: `inset 0 0 0 1px ${style.ring}`,
        }}
      >
        <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: style.color, opacity: 0.9 }} />
        {pending ? "Updating…" : style.label}
        <svg viewBox="0 0 24 24" className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-full mt-2 min-w-[180px] rounded-2xl p-1.5 z-50"
          style={{ backgroundColor: "var(--surface-elevated)", boxShadow: "var(--shadow-strong)" }}
        >
          {REPORT_STATUSES.map((o) => (
            <button
              key={o.key}
              type="button"
              role="menuitem"
              onClick={() => pick(o.key)}
              className="w-full flex items-center justify-between gap-3 px-3 py-2 rounded-xl text-[13px] font-medium transition-colors text-left text-[color:var(--text-body)] hover:bg-[color:var(--overlay-hover)]"
            >
              {o.label}
              {o.key === status && (
                <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" style={{ color: "var(--brand)" }}>
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              )}
            </button>
          ))}
        </div>
      )}

      {asking && (
        <form
          onSubmit={(e) => { e.preventDefault(); save("changes"); }}
          className="absolute right-0 top-full mt-2 w-[min(400px,calc(100vw-6rem))] rounded-2xl p-5 z-40"
          style={{ backgroundColor: "var(--surface-elevated)", boxShadow: "var(--shadow-strong)" }}
        >
          <label htmlFor="review-note" className="block text-[15px] font-semibold" style={{ color: "var(--text-heading)" }}>
            What needs to change?
          </label>
          <p className="mt-1 text-[13px] leading-relaxed [overflow-wrap:anywhere]" style={{ color: "var(--text-muted)" }}>
            We&apos;ll email this to {submitterEmail}. The report won&apos;t be public until you approve it.
          </p>
          <textarea
            id="review-note"
            required
            autoFocus
            rows={5}
            maxLength={MAX_NOTE}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="mt-3 w-full rounded-xl px-4 py-3 text-[15px] border focus:outline-none focus:ring-2 text-[color:var(--text-primary)] bg-[color:var(--surface)] border-[color:var(--border-input)] focus:border-[color:var(--border-input-focus)] focus:ring-[color:var(--brand-mid)]/25"
          />
          <div className="mt-3 flex justify-end gap-2">
            <button type="button" onClick={() => setAsking(false)} className="px-4 py-2 rounded-full text-[13px] font-semibold text-[color:var(--text-body)] hover:bg-[color:var(--overlay-hover)]">
              Cancel
            </button>
            <button type="submit" disabled={pending} className="px-5 py-2 rounded-full text-[13px] font-semibold disabled:opacity-60 text-[color:var(--text-inverse)] bg-[color:var(--brand)] hover:bg-[color:var(--brand-strong)]">
              {pending ? "Sending…" : "Send to school"}
            </button>
          </div>
        </form>
      )}

      <p role="status" className={message ? "absolute right-0 top-full mt-2 w-max max-w-[280px] rounded-xl px-4 py-2.5 text-[13px] z-50 [overflow-wrap:anywhere]" : "sr-only"} style={{ backgroundColor: "var(--surface-elevated)", color: "var(--text-body)", boxShadow: message ? "var(--shadow-strong)" : undefined }}>
        {message}
      </p>
    </div>
  );
}

export function ActionsMenu({
  reportId, reportLabel,
}: { reportId: string; reportLabel: string }) {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const ref = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    if (open) document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [open]);

  function handleDelete() {
    setOpen(false);
    const confirmed = window.confirm(
      `Delete this report?\n\n"${reportLabel}"\n\nThis will permanently remove the report and any associated reflection. This action cannot be undone.`
    );
    if (!confirmed) return;
    startTransition(async () => {
      const res = await deleteReport(reportId);
      if (res?.error) {
        alert(res.error);
      } else {
        router.push("/admin");
      }
    });
  }

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        disabled={pending}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Report actions"
        className="w-9 h-9 rounded-full flex items-center justify-center transition-colors disabled:opacity-40"
        style={{ color: "var(--text-muted)" }}
        onMouseEnter={(e) => { if (!e.currentTarget.disabled) e.currentTarget.style.backgroundColor = "var(--overlay-hover)"; }}
        onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = "transparent"; }}
      >
        <svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor" aria-hidden="true">
          <circle cx="12" cy="5" r="1.6" />
          <circle cx="12" cy="12" r="1.6" />
          <circle cx="12" cy="19" r="1.6" />
        </svg>
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-full mt-2 min-w-[180px] rounded-2xl p-1.5 z-50"
          style={{ backgroundColor: "var(--surface-elevated)", boxShadow: "var(--shadow-strong)" }}
        >
          <Link
            href={`/admin/${reportId}/edit`}
            role="menuitem"
            onClick={() => setOpen(false)}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] font-medium transition-colors"
            style={{ color: "var(--text-body)" }}
            onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = "var(--overlay-hover)"; }}
            onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = "transparent"; }}
          >
            <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 20h9" />
              <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z" />
            </svg>
            Edit
          </Link>
          <button
            type="button"
            role="menuitem"
            onClick={handleDelete}
            disabled={pending}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] font-medium transition-colors text-left disabled:opacity-50"
            style={{ color: "var(--danger-fg)" }}
            onMouseEnter={(e) => { if (!e.currentTarget.disabled) e.currentTarget.style.backgroundColor = "var(--danger-bg)"; }}
            onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = "transparent"; }}
          >
            <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
              <polyline points="3 6 5 6 21 6" />
              <path d="M19 6l-2 14a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2L5 6" />
              <path d="M10 11v6M14 11v6" />
              <path d="M9 6V4a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2" />
            </svg>
            {pending ? "Deleting…" : "Delete"}
          </button>
        </div>
      )}
    </div>
  );
}

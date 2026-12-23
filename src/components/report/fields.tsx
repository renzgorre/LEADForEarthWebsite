"use client";

import { createContext, useContext } from "react";
import { CURRENCIES } from "@/data/currencies";
import { readText, wordCount, type Option, type Report } from "./formState";
import s from "./report.module.css";

type FormApi = {
  form: Report;
  set: (path: string, value: unknown) => void;
  // Messages for the step on screen, once the person has tried to go on.
  errors: Record<string, string>;
};
const FormContext = createContext<FormApi | null>(null);
export const FormProvider = FormContext.Provider;
export function useForm(): FormApi {
  const api = useContext(FormContext);
  if (!api) throw new Error("useForm needs a FormProvider");
  return api;
}

export const fieldId = (path: string) => `f-${path.replace(/\./g, "-")}`;
export const inputCls =
  "w-full min-h-12 border rounded-xl px-4 py-2.5 text-[16px] transition bg-[color:var(--surface)] text-[color:var(--text-primary)] border-[color:var(--border-strong)] focus:outline-none focus:border-[color:var(--brand-mid)] focus:ring-2 focus:ring-[color:var(--brand-mid)]/30 aria-invalid:border-[color:var(--danger-fg)]";
export const labelCls = "block text-[16px] font-semibold leading-snug mb-1.5";
const labelStyle = { color: "var(--text-heading)" };
const mutedStyle = { color: "var(--text-muted)" };

const Required = () => (
  <span className="ml-1.5 text-[14px] font-medium" style={mutedStyle}>
    (required)
  </span>
);

export function Label({ path, children, required }: { path: string; children: React.ReactNode; required?: boolean }) {
  return (
    <label htmlFor={fieldId(path)} className={labelCls} style={labelStyle}>
      {children}
      {required && <Required />}
    </label>
  );
}

// Hint, or the message that replaces it when the answer needs attention.
export function Note({ path, hint }: { path: string; hint?: React.ReactNode }) {
  const error = useForm().errors[path];
  if (!error && !hint) return null;
  return (
    <p
      id={`${fieldId(path)}-note`}
      className={`mt-1.5 text-[15px] leading-snug ${error ? `font-semibold ${s.reveal}` : ""}`}
      style={{ color: error ? "var(--danger-fg)" : "var(--text-muted)" }}
    >
      {error || hint}
    </p>
  );
}

type FieldProps = { path: string; label: string; hint?: React.ReactNode; required?: boolean; placeholder?: string };

export function Field({ path, label, hint, required, placeholder, type = "text", autoComplete }: FieldProps & { type?: "text" | "number" | "date"; autoComplete?: string }) {
  const { form, set, errors } = useForm();
  return (
    <div className="min-w-0">
      <Label path={path} required={required}>{label}</Label>
      <input
        id={fieldId(path)}
        type={type}
        {...(type === "number" && {
          min: 0,
          step: "any",
          inputMode: "decimal" as const,
          // Scrolling the page must not change a number.
          onWheel: (e: React.WheelEvent<HTMLInputElement>) => e.currentTarget.blur(),
        })}
        value={readText(form, path)}
        onChange={(e) => set(path, type === "number" ? e.target.value.replace("-", "") : e.target.value)}
        placeholder={placeholder}
        autoComplete={autoComplete ?? "off"}
        aria-required={required}
        aria-invalid={!!errors[path]}
        aria-describedby={errors[path] || hint ? `${fieldId(path)}-note` : undefined}
        className={inputCls}
      />
      <Note path={path} hint={hint} />
    </div>
  );
}

export function Textarea({ path, label, hint, required, placeholder, rows = 4, maxWords }: FieldProps & { rows?: number; maxWords?: number }) {
  const { form, set, errors } = useForm();
  const value = readText(form, path);
  const words = wordCount(value);
  const over = !!maxWords && words > maxWords;
  return (
    <div>
      <Label path={path} required={required}>{label}</Label>
      <textarea
        id={fieldId(path)}
        rows={rows}
        value={value}
        onChange={(e) => set(path, e.target.value)}
        placeholder={placeholder}
        aria-invalid={!!errors[path] || over}
        aria-describedby={errors[path] || hint ? `${fieldId(path)}-note` : undefined}
        className={`${inputCls} py-3 leading-relaxed resize-y`}
      />
      <Note path={path} hint={hint} />
      {!!maxWords && words > 0 && (
        <p className="mt-1 text-[15px] tabular-nums" style={{ color: over ? "var(--danger-fg)" : "var(--text-muted)" }}>
          {words} of {maxWords} words
        </p>
      )}
    </div>
  );
}

// A number together with its unit.
export function UnitField({ path, unitPath, units, label, hint }: { path: string; unitPath: string; units: readonly Option[]; label: string; hint?: string }) {
  const { form, set, errors } = useForm();
  const wrong = errors[path] ? path : unitPath;
  return (
    <div className="min-w-0">
      <Label path={path}>{label}</Label>
      <div className="flex gap-2">
        <input
          id={fieldId(path)}
          type="number"
          min={0}
          step="any"
          inputMode="decimal"
          autoComplete="off"
          onWheel={(e) => e.currentTarget.blur()}
          value={readText(form, path)}
          onChange={(e) => set(path, e.target.value.replace("-", ""))}
          aria-invalid={!!errors[path]}
          aria-describedby={`${fieldId(wrong)}-note`}
          className={inputCls}
        />
        <select
          aria-label={`Unit for ${label.toLowerCase()}`}
          value={readText(form, unitPath)}
          onChange={(e) => set(unitPath, e.target.value)}
          aria-invalid={!!errors[unitPath]}
          className={`${inputCls} !w-auto shrink-0 cursor-pointer !px-3`}
        >
          <option value="">Unit</option>
          {units.map((u) => (
            <option key={u.key} value={u.key}>{u.label}</option>
          ))}
        </select>
      </div>
      <Note path={wrong} hint={hint} />
    </div>
  );
}

// An amount together with its currency, which is shared by the whole report.
export function MoneyField({ path, label }: { path: string; label: string }) {
  const { form, set } = useForm();
  return (
    <div className="min-w-0">
      <Label path={path}>{label}</Label>
      <div className="flex gap-2">
        <select
          aria-label="Currency"
          value={form.currency}
          onChange={(e) => set("currency", e.target.value)}
          className={`${inputCls} !w-auto shrink-0 cursor-pointer !px-3`}
        >
          <option value="">Currency</option>
          {CURRENCIES.map((c) => (
            <option key={c.code} value={c.code}>
              {c.code} {c.symbol}
            </option>
          ))}
        </select>
        <input
          id={fieldId(path)}
          inputMode="decimal"
          autoComplete="off"
          value={readText(form, path)}
          onChange={(e) => set(path, e.target.value)}
          className={inputCls}
        />
      </div>
    </div>
  );
}

// Give it a path when the group itself can need attention.
export function Group({ label, hint, path, required, children }: { label: string; hint?: string; path?: string; required?: boolean; children: React.ReactNode }) {
  return (
    <fieldset className="min-w-0" aria-describedby={path && `${fieldId(path)}-note`}>
      <legend className={labelCls} style={labelStyle}>
        {label}
        {required && <Required />}
      </legend>
      {hint && <p className="mb-3 text-[15px] leading-snug" style={mutedStyle}>{hint}</p>}
      {children}
      {path && <Note path={path} />}
    </fieldset>
  );
}

const chipCls =
  "relative inline-flex items-center gap-2 min-h-11 px-4 py-2 rounded-full border text-[16px] font-medium leading-tight cursor-pointer select-none transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-[color:var(--brand)]";
const chipOn = "bg-[color:var(--brand)] border-[color:var(--brand)] text-[color:var(--text-inverse)]";
const chipOff = "bg-[color:var(--surface)] border-[color:var(--border-strong)] text-[color:var(--text-primary)] hover:border-[color:var(--brand-mid)] hover:bg-[color:var(--overlay-brand-hover)]";

export function Tick({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path pathLength={1} className={s.tick} d="M5 12.5 10 17.5 19 7.5" fill="none" stroke="currentColor" strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// Several answers allowed: each chip is a real checkbox.
export function Chips({ label, options, basePath, values }: { label: string; options: readonly Option[]; basePath: string; values: Record<string, boolean> }) {
  const { set } = useForm();
  return (
    <Group label={label}>
      <div className="flex flex-wrap gap-2.5">
        {options.map((o) => (
          <label key={o.key} className={`${chipCls} ${values[o.key] ? chipOn : chipOff}`}>
            <input type="checkbox" className="sr-only" checked={!!values[o.key]} onChange={(e) => set(`${basePath}.${o.key}`, e.target.checked)} />
            {values[o.key] && <Tick />}
            {o.label}
          </label>
        ))}
      </div>
    </Group>
  );
}

// One answer: chips over real radio buttons.
export function Choice({ label, options, path, hint, required }: { label: string; options: readonly Option[]; path: string; hint?: string; required?: boolean }) {
  const { form, set, errors } = useForm();
  const value = readText(form, path);
  return (
    <Group label={label} hint={hint} path={path} required={required}>
      <div className="flex flex-wrap gap-2.5">
        {options.map((o) => (
          <label key={o.key} className={`${chipCls} px-6 ${value === o.key ? chipOn : chipOff}`}>
            <input type="radio" name={fieldId(path)} className="sr-only" data-invalid={!!errors[path]} checked={value === o.key} onChange={() => set(path, o.key)} />
            {value === o.key && <Tick />}
            {o.label}
          </label>
        ))}
      </div>
    </Group>
  );
}

// Content that opens in response to an answer.
export function Reveal({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`${s.reveal} ${className}`}>{children}</div>;
}

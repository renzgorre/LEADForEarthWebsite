"use client";

import { useMemo, useRef, useState } from "react";
import { LEAD_SCHOOLS } from "@/data/schools";
import { isListedSchool } from "@/components/report/formState";
import { Label, Note, fieldId, inputCls, useForm } from "@/components/report/fields";

const MAX_RESULTS = 8;
const PATH = "overview.schoolName";

export default function SchoolAutocomplete() {
  const { form, set, errors } = useForm();
  const value = form.overview.schoolName;
  const [open, setOpen] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const id = fieldId(PATH);

  const matches = useMemo(() => {
    const q = value.trim().toLowerCase();
    if (!q) return [];
    return LEAD_SCHOOLS.map((s) => {
      const name = s.name.toLowerCase();
      const score = name.startsWith(q) ? 0 : name.includes(q) ? 1 : s.country.toLowerCase().includes(q) ? 2 : -1;
      return { s, score };
    })
      .filter((x) => x.score >= 0)
      .sort((a, b) => a.score - b.score || a.s.name.localeCompare(b.s.name))
      .slice(0, MAX_RESULTS)
      .map((x) => x.s);
  }, [value]);

  const chosen = isListedSchool(value);
  const showList = open && !chosen && value.trim() !== "";
  // Clamp while rendering: the list shrinks as the person types.
  const active = Math.min(activeIdx, Math.max(0, matches.length - 1));

  function pick(name: string) {
    set(PATH, name);
    setOpen(false);
    inputRef.current?.focus();
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (!showList || matches.length === 0) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIdx((active + (e.key === "ArrowDown" ? 1 : -1) + matches.length) % matches.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      pick(matches[active].name);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  }

  return (
    <div className="relative">
      <Label path={PATH} required>School</Label>
      <input
        ref={inputRef}
        id={id}
        type="text"
        role="combobox"
        aria-expanded={showList}
        aria-controls={`${id}-list`}
        aria-autocomplete="list"
        aria-activedescendant={showList && matches.length ? `${id}-${active}` : undefined}
        aria-required
        aria-invalid={!!errors[PATH]}
        aria-describedby={`${id}-note`}
        autoComplete="off"
        value={value}
        onChange={(e) => {
          set(PATH, e.target.value);
          setActiveIdx(0);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        // Choosing with the mouse keeps focus (see onMouseDown below).
        onBlur={() => setOpen(false)}
        onKeyDown={onKeyDown}
        placeholder="Start typing your school's name"
        className={inputCls}
      />
      {showList && (
        <ul
          id={`${id}-list`}
          role="listbox"
          aria-label="Schools"
          className="absolute z-20 mt-1.5 w-full rounded-xl overflow-hidden border"
          style={{ backgroundColor: "var(--surface-elevated)", borderColor: "var(--border-strong)", boxShadow: "var(--shadow-strong)" }}
        >
          {matches.map((s, i) => (
            <li
              key={`${s.country}:${s.name}`}
              id={`${id}-${i}`}
              role="option"
              aria-selected={i === active}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => pick(s.name)}
              onMouseEnter={() => setActiveIdx(i)}
              className="px-4 py-3 text-[16px] leading-snug flex flex-wrap justify-between gap-x-4 cursor-pointer"
              style={{ backgroundColor: i === active ? "var(--overlay-brand-hover)" : undefined, color: "var(--text-primary)" }}
            >
              {s.name}
              <span className="text-[15px]" style={{ color: "var(--text-muted)" }}>{s.country}</span>
            </li>
          ))}
          {matches.length === 0 && (
            <li className="px-4 py-3 text-[16px]" style={{ color: "var(--text-body)" }}>
              No school matches. Try a shorter part of the name.
            </li>
          )}
        </ul>
      )}
      <Note
        path={PATH}
        hint={
          <>
            Not on the list?{" "}
            <a href="mailto:LeadForEarth@gmail.com" className="font-semibold underline underline-offset-2 text-[color:var(--brand)]">
              Email the committee
            </a>{" "}
            and we&apos;ll help.
          </>
        }
      />
    </div>
  );
}

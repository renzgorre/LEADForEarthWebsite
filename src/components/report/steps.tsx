"use client";

import { useState } from "react";
import Image from "next/image";
import FileUpload from "@/components/FileUpload";
import SchoolAutocomplete from "@/components/SchoolAutocomplete";
import { SDG_GOALS } from "@/data/sdgs";
import {
  AREA_UNITS,
  BASIS,
  COMPARED_WITH,
  CONTINUING,
  IMPACT,
  INITIATIVE_TYPES,
  MAX_DESCRIPTION_WORDS,
  SOCIAL_PLATFORMS,
  basisPath,
  chosenTypes,
  comparing,
  comparisonLabels,
  hasFigures,
  readText,
  suggestedGoals,
  type ImpactField,
  type InitiativeKey,
} from "./formState";
import { Chips, Choice, Field, Group, MoneyField, Reveal, Textarea, Tick, UnitField, fieldId, inputCls, labelCls, useForm } from "./fields";
import { TYPE_STYLE } from "./typeStyle";
import s from "./report.module.css";

export type Account = {
  email: string | null;
  // Button that starts Google sign-in; null when sign-in is unavailable.
  signIn: React.ReactNode;
  switchAccount?: () => void;
};

export const linkCls =
  "font-semibold underline underline-offset-4 hover:no-underline cursor-pointer text-[color:var(--brand)]";
const two = "grid sm:grid-cols-2 gap-x-5 gap-y-6";

// ---- 1. About you ----------------------------------------------------------

export function AboutYou({ account }: { account: Account }) {
  return (
    <>
      <SchoolAutocomplete />
      <div className={two}>
        <Field path="submitter.name" label="Your name" required autoComplete="name" />
        <Field path="submitter.role" label="Your role at the school" required placeholder="Club moderator, student leader" autoComplete="organization-title" />
      </div>
      <p className="text-[16px] leading-relaxed" style={{ color: "var(--text-body)" }}>
        {account.email ? (
          <>
            Signed in as <strong className="font-semibold [overflow-wrap:anywhere]">{account.email}</strong>. We&apos;ll email your copy there.{" "}
            {account.switchAccount && (
              <button type="button" onClick={account.switchAccount} className={linkCls}>
                Use another account
              </button>
            )}
          </>
        ) : (
          "No need to type your email. We'll use the one from your Google account when you send the report."
        )}
      </p>
    </>
  );
}

// ---- 2. Your activity ------------------------------------------------------

function TypeTiles({ label, hint }: { label: string; hint: string }) {
  const { form, set, errors } = useForm();
  return (
    <Group label={label} hint={hint} path="overview.initiativeTypes" required>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {INITIATIVE_TYPES.map((t) => {
          const on = !!form.overview.initiativeTypes[t.key];
          const { color, icon } = TYPE_STYLE[t.key];
          return (
            <label
              key={t.key}
              className={`relative flex flex-col gap-3 min-h-[104px] p-4 rounded-2xl border-2 cursor-pointer select-none transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-[color:var(--brand)] ${
                on ? "text-white" : "text-[color:var(--text-primary)] bg-[color:var(--surface)] hover:border-[color:var(--brand-mid)]"
              }`}
              style={on ? { backgroundColor: color, borderColor: color } : { borderColor: "var(--border-default)" }}
            >
              <input
                type="checkbox"
                className="sr-only"
                aria-invalid={!!errors["overview.initiativeTypes"]}
                checked={on}
                onChange={(e) => set(`overview.initiativeTypes.${t.key}`, e.target.checked)}
              />
              <span
                className="w-10 h-10 rounded-xl flex items-center justify-center text-white"
                style={{ backgroundColor: on ? "rgba(255,255,255,0.2)" : color }}
              >
                {icon}
              </span>
              <span className="text-[16px] font-semibold leading-tight">{t.label}</span>
              {on && (
                <span className={`absolute top-3 right-3 w-6 h-6 rounded-full bg-white flex items-center justify-center ${s.pop}`} style={{ color }}>
                  <Tick />
                </span>
              )}
            </label>
          );
        })}
      </div>
    </Group>
  );
}

function Goals() {
  const { form, set } = useForm();
  const [all, setAll] = useState(false);
  const picked = form.overview.sdgGoals;
  const suggested = suggestedGoals(form);
  const shown = SDG_GOALS.filter((g) => all || picked[g.key] || suggested.includes(g.num));
  return (
    <Group label="Which global goals did it support?" hint="These are the UN's Sustainable Development Goals. We show the ones closest to your activity first.">
      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
        {shown.map((g) => {
          const on = !!picked[g.key];
          return (
            <label
              key={g.key}
              className="relative block rounded-xl overflow-hidden aspect-square cursor-pointer transition-transform hover:-translate-y-0.5 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-[color:var(--brand)]"
              style={{ backgroundColor: g.color, boxShadow: on ? "0 0 0 3px var(--surface-elevated), 0 0 0 6px var(--brand)" : undefined }}
            >
              <input
                type="checkbox"
                className="sr-only"
                checked={on}
                onChange={(e) => set(`overview.sdgGoals.${g.key}`, e.target.checked)}
              />
              <Image src={`/sdg/sdg-${String(g.num).padStart(2, "0")}.png`} alt={`Goal ${g.num}: ${g.title}`} fill sizes="160px" className="object-cover" />
              {on && (
                <span className={`absolute bottom-1.5 right-1.5 w-7 h-7 rounded-full bg-white text-[#1a5c2a] flex items-center justify-center ${s.pop}`}>
                  <Tick />
                </span>
              )}
            </label>
          );
        })}
      </div>
      <button type="button" aria-expanded={all} onClick={() => setAll((v) => !v)} className={`${linkCls} mt-4 py-1 text-[16px]`}>
        {all ? "Show fewer goals" : `Show all ${SDG_GOALS.length} goals`}
      </button>
    </Group>
  );
}

export function Activity() {
  const { form } = useForm();
  return (
    <>
      <TypeTiles label="What did you work on?" hint="Choose all that apply." />
      {form.overview.initiativeTypes.other && (
        <Reveal>
          <Field path="overview.initiativeOther" label="What was it?" />
        </Reveal>
      )}
      <Field path="overview.projectTitle" label="Title of the activity" required placeholder="Campus tree planting day" />
      <Textarea path="overview.description" label="What happened?" hint="A few sentences is enough." maxWords={MAX_DESCRIPTION_WORDS} />
      <div className={two}>
        <Field path="overview.dateImplemented" label="When did it take place?" type="date" required hint="The first day, if it ran longer." />
        <Field path="overview.projectDuration" label="How long did it run?" placeholder="1 week" />
        <Field path="overview.projectLead" label="Which group led it?" hint="A club, class, office, or department." />
        <Field path="overview.targetParticipants" label="Who was it for?" placeholder="Grade 10 students" />
      </div>
      <Goals />
    </>
  );
}

// ---- 3. People -------------------------------------------------------------

export function People() {
  return (
    <>
      <div className="grid sm:grid-cols-3 gap-5 sm:items-end">
        <Field path="participation.students" label="Students" type="number" />
        <Field path="participation.faculty" label="Faculty" type="number" />
        <Field path="participation.staffAdmin" label="Staff and administration" type="number" />
      </div>
      <div className="rounded-2xl p-5 sm:p-6 sm:max-w-sm" style={{ backgroundColor: "var(--surface-accent)" }}>
        <Field path="participation.total" label="Total" type="number" required hint="Added up for you. Change it if others joined too, such as parents or partners." />
      </div>
    </>
  );
}

// ---- 4. Results ------------------------------------------------------------

function Answer({ type, field: f }: { type: InitiativeKey; field: ImpactField }) {
  const path = `impact.${type}.${f.key}`;
  if (f.kind === "money") return <MoneyField path={path} label={f.label} />;
  if (f.kind === "area") return <UnitField path={path} unitPath={`${path}Unit`} units={AREA_UNITS} label={f.label} hint={f.hint} />;
  return <Field path={path} label={f.label} type={f.kind} hint={f.hint} />;
}

function Comparison({ type }: { type: Exclude<InitiativeKey, "other"> }) {
  const { form } = useForm();
  const c = IMPACT[type].comparison;
  if (!c) return null;
  const at = (key: string) => `impact.${type}.${key}`;
  const labels = comparisonLabels(c, readText(form, at("comparedWith")));
  return (
    <>
      <Choice
        path={at("comparedWith")}
        label="What can you compare with?"
        hint="Last year is the fairer comparison, because school breaks change the figures too."
        options={COMPARED_WITH}
      />
      {comparing(form, type) && (
        <Reveal className={two}>
          {[c.before, c.after].map((key, i) =>
            c.units ? (
              <UnitField key={key} path={at(key)} unitPath={at(c.units.key)} units={c.units.options} label={labels[i]} />
            ) : (
              <Field key={key} path={at(key)} label={labels[i]} type="number" />
            ),
          )}
        </Reveal>
      )}
    </>
  );
}

function ResultsFor({ type }: { type: Exclude<InitiativeKey, "other"> }) {
  const { form } = useForm();
  const { choices, ask, main, fields } = IMPACT[type];
  const answers = form.impact[type];
  const picked = choices ? (answers[choices.key] as Record<string, boolean>) : {};
  return (
    <>
      {choices && <Chips label={choices.label} options={choices.options} basePath={`impact.${type}.${choices.key}`} values={picked} />}
      {type === "cleanup" && picked.other && (
        <Reveal>
          <Field path="impact.cleanup.areaOther" label="Which other area?" />
        </Reveal>
      )}
      <Choice path={basisPath(type)} label={ask} options={BASIS} required />
      {hasFigures(String(answers.basis)) && (
        <Reveal className="space-y-6">
          <Comparison type={type} />
          <div className={two}>
            {main.map((f) => <Answer key={f.key} type={type} field={f} />)}
          </div>
        </Reveal>
      )}
      <div className={`${two} pt-6 border-t`} style={{ borderColor: "var(--border-default)" }}>
        {fields.map((f) => <Answer key={f.key} type={type} field={f} />)}
      </div>
    </>
  );
}

export function Results() {
  const { form } = useForm();
  const types = chosenTypes(form);
  // Remember how this step opened: the picker must not vanish on the first tick.
  const [pickHere] = useState(types.length === 0);
  return (
    <>
      {pickHere && <TypeTiles label="What did you work on?" hint="Choose all that apply, and the matching questions appear below." />}
      {types.map((t) => {
        const { color, icon } = TYPE_STYLE[t.key];
        return (
          <Reveal key={t.key}>
            <section className="rounded-2xl border overflow-hidden" style={{ borderColor: "var(--border-default)" }}>
              <h3 className="flex items-center gap-3 px-5 py-3.5 text-[18px] font-bold text-white" style={{ backgroundColor: color }}>
                {icon}
                {t.label}
              </h3>
              <div className="p-5 sm:p-6 space-y-6">
                {t.key === "other" ? (
                  <>
                    <Choice path={basisPath("other")} label="Do you have a figure for the result?" options={BASIS} required />
                    <Textarea path="impact.otherImpact" label={form.impact.otherBasis === "none" ? "What changed?" : "What changed, and how did you measure it?"} />
                  </>
                ) : (
                  <ResultsFor type={t.key} />
                )}
              </div>
            </section>
          </Reveal>
        );
      })}
    </>
  );
}

// ---- 5. How it went --------------------------------------------------------

function Rating({ index }: { index: number }) {
  const { form, set } = useForm();
  const { criteria, rating, remarks } = form.effectiveness[index];
  const [noting, setNoting] = useState(false);
  const path = `effectiveness.${index}.remarks`;
  return (
    <fieldset className="min-w-0">
      <legend className={`${labelCls} float-left w-full mb-3`} style={{ color: "var(--text-heading)" }}>
        {criteria}
      </legend>
      <div className="clear-both flex gap-2 max-w-md">
        {["1", "2", "3", "4", "5"].map((n) => {
          const on = rating === n;
          return (
            <label
              key={n}
              className={`flex-1 h-12 rounded-xl flex items-center justify-center text-[18px] font-bold cursor-pointer select-none border transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-[color:var(--brand)] ${
                rating && Number(n) <= Number(rating)
                  ? "bg-[color:var(--brand)] border-[color:var(--brand)] text-[color:var(--text-inverse)]"
                  : "bg-[color:var(--surface)] border-[color:var(--border-strong)] text-[color:var(--text-primary)] hover:bg-[color:var(--overlay-brand-hover)]"
              }`}
            >
              <input
                type="radio"
                name={`rating-${index}`}
                className="sr-only"
                checked={on}
                onChange={() => set(`effectiveness.${index}.rating`, n)}
                aria-label={n === "1" ? "1, poor" : n === "3" ? "3, OK" : n === "5" ? "5, excellent" : n}
              />
              <span className={on ? s.pop : ""}>{n}</span>
            </label>
          );
        })}
      </div>
      <div className="flex justify-between max-w-md mt-1.5 text-[15px]" style={{ color: "var(--text-muted)" }} aria-hidden="true">
        <span>Poor</span>
        <span>Excellent</span>
      </div>
      {noting || remarks ? (
        <Reveal className="mt-3">
          <label htmlFor={fieldId(path)} className="sr-only">Note on {criteria.toLowerCase()}</label>
          <input id={fieldId(path)} value={remarks} onChange={(e) => set(path, e.target.value)} placeholder="What made you choose this?" autoComplete="off" autoFocus={noting} className={inputCls} />
        </Reveal>
      ) : (
        <button type="button" onClick={() => setNoting(true)} className={`${linkCls} mt-2 py-1 text-[16px]`}>
          Add a note
        </button>
      )}
    </fieldset>
  );
}

export function HowItWent() {
  const { form } = useForm();
  return (
    <>
      {form.effectiveness.map((e, i) => (
        <Rating key={e.criteria} index={i} />
      ))}
      <Choice path="impact.continuing" label="Will you continue this?" hint="The same activity or a similar one." options={CONTINUING} />
    </>
  );
}

// ---- 6. Sharing ------------------------------------------------------------

export function Sharing({ account }: { account: Account }) {
  const { form, set } = useForm();
  const d = form.digitalAdvocacy;
  const posted = Object.values(d.platforms).some(Boolean) || Object.values(d.reach).some(Boolean) || !!d.postLinks;
  return (
    <>
      <Chips label="Where did you post about it?" options={SOCIAL_PLATFORMS} basePath="digitalAdvocacy.platforms" values={d.platforms} />
      {d.platforms.other && (
        <Reveal>
          <Field path="digitalAdvocacy.platformOther" label="Which other platform?" />
        </Reveal>
      )}
      {posted && (
        <Reveal className="space-y-6">
          <Textarea path="digitalAdvocacy.postLinks" label="Links to your posts" hint="One link on each line." rows={3} />
          <div className={two}>
            <Field path="digitalAdvocacy.reach.views" label="Total views" type="number" hint="Add the views from all your posts together." />
          </div>
        </Reveal>
      )}
      <Choice
        label="Did you use #LEADforEarth?"
        path="digitalAdvocacy.hashtagUsed"
        options={[
          { key: "Yes", label: "Yes" },
          { key: "No", label: "No" },
        ]}
      />
      {account.email ? (
        <FileUpload
          label="Photos and documents"
          value={form.documentationFiles}
          onChange={(files) => set("documentationFiles", files)}
          // Files are sorted into month/sector/school folders on the server.
          schoolName={form.overview.schoolName}
          hint="Such as photos, certificates, attendance sheets, or slides."
        />
      ) : (
        <div>
          <p className={labelCls} style={{ color: "var(--text-heading)" }}>Photos and documents</p>
          <div className="rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center gap-4" style={{ backgroundColor: "var(--surface-accent)" }}>
            <p className="flex-1 text-[16px] leading-relaxed" style={{ color: "var(--text-body)" }}>
              Sign in to attach files. Your answers stay as they are.
            </p>
            {account.signIn}
          </div>
        </div>
      )}
      <Textarea path="documentationLinks" label="Links to files kept elsewhere" hint="Such as a Google Drive folder. One link on each line." rows={2} />
    </>
  );
}

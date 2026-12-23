// Questions, answers and rules of the report form. No React in here, so the
// rules can be tested on their own.
import { SDG_GOALS } from "@/data/sdgs";
import { currencyForCountry, symbolFor } from "@/data/currencies";
import { countryForSchool } from "@/lib/schoolCountry";
import { LEAD_SCHOOLS } from "@/data/schools";
import type { UploadedFile } from "@/lib/uploads";

// ---------------------------------------------------------------------------
// Editable content
// ---------------------------------------------------------------------------

export type Option = { key: string; label: string };

export const INITIATIVE_TYPES = [
  { key: "energy", label: "Energy conservation" },
  { key: "water", label: "Water conservation" },
  { key: "biodiversity", label: "Biodiversity" },
  { key: "waste", label: "Waste reduction and recycling" },
  { key: "education", label: "Environmental education" },
  { key: "cleanup", label: "Clean-up drive" },
  { key: "circular", label: "Circular economy drive" },
  { key: "other", label: "Something else" },
] as const;
export type InitiativeKey = (typeof INITIATIVE_TYPES)[number]["key"];

export const EFFECTIVENESS_CRITERIA = ["Overall effectiveness"];

const BIODIVERSITY_TYPES: Option[] = [
  { key: "habitat", label: "Habitat restoration" },
  { key: "species", label: "Native species protection" },
  { key: "greening", label: "Campus greening" },
  { key: "awareness", label: "Wildlife awareness campaign" },
];
const EDUCATION_TYPES: Option[] = [
  { key: "forum", label: "Forum" },
  { key: "seminar", label: "Seminar" },
  { key: "workshop", label: "Workshop" },
  { key: "awareness", label: "Awareness campaign" },
];
const CLEANUP_AREAS: Option[] = [
  { key: "campus", label: "Campus" },
  { key: "community", label: "Community" },
  { key: "river", label: "River" },
  { key: "coastal", label: "Coast" },
  { key: "park", label: "Park" },
  { key: "other", label: "Other" },
];
export const SOCIAL_PLATFORMS: Option[] = [
  { key: "facebook", label: "Facebook" },
  { key: "instagram", label: "Instagram" },
  { key: "tiktok", label: "TikTok" },
  { key: "twitter", label: "X / Twitter" },
  { key: "other", label: "Other" },
];

type Unit = Option & { factor: number };
// Every unit converts to one base unit, so results can be added up.
export const AREA_UNITS: Unit[] = [
  { key: "sqm", label: "m²", factor: 1 },
  { key: "ha", label: "hectares", factor: 10_000 },
];
export const WATER_UNITS: Unit[] = [
  { key: "L", label: "liters", factor: 1 },
  { key: "m3", label: "m³", factor: 1000 },
];

export type ImpactField = {
  key: string;
  label: string;
  kind: "number" | "text" | "money" | "area";
  hint?: string;
};

// Use before and after, for activities that cut something down.
type Comparison = { before: string; after: string; noun: string; unit?: string; units?: { key: string; options: Unit[] } };

type ImpactSection = {
  choices?: { key: string; label: string; options: Option[] };
  // Asks for the main result and how it was obtained, in one question.
  ask: string;
  // Shown when the report has a figure; at least one is then required.
  main: ImpactField[];
  missing: string;
  comparison?: Comparison;
  fields: ImpactField[];
};

export const BASIS: Option[] = [
  { key: "measured", label: "Yes, measured or counted" },
  { key: "estimated", label: "Yes, an estimate" },
  { key: "none", label: "No, we didn't measure" },
];
export const COMPARED_WITH: Option[] = [
  { key: "lastYear", label: "The same month last year" },
  { key: "monthBefore", label: "The month before" },
  { key: "none", label: "No figures to compare" },
];
export const CONTINUING: Option[] = [
  { key: "Yes", label: "Yes" },
  { key: "NotYet", label: "Not decided yet" },
  { key: "No", label: "No" },
];

const UNITS: ImpactField = { key: "unitsParticipating", label: "Classrooms, offices, or departments that joined", kind: "number" };
const PARTNERS: ImpactField = { key: "partnerOrgs", label: "Partner organizations", kind: "text" };
const VOLUNTEERS: ImpactField = { key: "volunteers", label: "Volunteers", kind: "number" };
const SAVINGS: ImpactField = { key: "costSavings", label: "Estimated cost savings", kind: "money" };

// The questions shown for each kind of activity. Keys match the stored report.
export const IMPACT: Record<Exclude<InitiativeKey, "other">, ImpactSection> = {
  energy: {
    ask: "Do you know how much energy you saved?",
    comparison: { before: "baselineKwh", after: "postKwh", noun: "Use", unit: "kWh" },
    main: [{ key: "kwhReduced", label: "Energy saved (kWh)", kind: "number", hint: "Worked out for you if you fill in both months." }],
    missing: "Enter the energy saved, or both months.",
    fields: [SAVINGS, UNITS],
  },
  water: {
    ask: "Do you know how much water you saved?",
    comparison: { before: "baselineWater", after: "postWater", noun: "Use", units: { key: "waterUnit", options: WATER_UNITS } },
    main: [{ key: "litersSaved", label: "Water saved (liters)", kind: "number", hint: "Worked out for you if you fill in both months." }],
    missing: "Enter the water saved, or both months.",
    fields: [SAVINGS, UNITS],
  },
  biodiversity: {
    choices: { key: "types", label: "What kind of activity was it?", options: BIODIVERSITY_TYPES },
    ask: "Do you know how much you planted or restored?",
    main: [
      { key: "plantsPlanted", label: "Trees or plants planted", kind: "number", hint: "Count each seedling." },
      { key: "areaRehabilitated", label: "Area restored", kind: "area" },
    ],
    missing: "Enter the number of plants or the area restored.",
    fields: [
      { key: "nativeSpecies", label: "Different native species", kind: "number", hint: "300 seedlings of 3 kinds count as 3." },
      { key: "awarenessActivities", label: "Awareness activities held", kind: "number" },
      PARTNERS,
      UNITS,
    ],
  },
  waste: {
    ask: "Do you know how much waste you reduced or recycled?",
    comparison: { before: "baselineKg", after: "postKg", noun: "Waste", unit: "kg" },
    main: [
      { key: "recycledDiverted", label: "Waste recycled or diverted (kg)", kind: "number" },
      { key: "totalCollected", label: "Total waste collected (kg)", kind: "number" },
      { key: "reductionPct", label: "Reduction in waste (%)", kind: "number", hint: "Worked out for you if you fill in both months." },
    ],
    missing: "Enter at least one of these figures, or both months.",
    fields: [UNITS],
  },
  education: {
    choices: { key: "types", label: "What kind of activity was it?", options: EDUCATION_TYPES },
    ask: "Do you know how many people attended?",
    main: [{ key: "attendees", label: "Attendees", kind: "number" }],
    missing: "Enter the number of attendees.",
    fields: [
      { key: "sessions", label: "Sessions held", kind: "number" },
      { key: "speakers", label: "Speakers or resource persons", kind: "number" },
      { key: "materials", label: "Learning materials given out", kind: "number" },
    ],
  },
  cleanup: {
    choices: { key: "areas", label: "Where did you clean up?", options: CLEANUP_AREAS },
    ask: "Do you know how much waste you collected?",
    main: [{ key: "wasteCollected", label: "Waste collected (kg)", kind: "number" }],
    missing: "Enter the waste collected.",
    fields: [
      { key: "bagsFilled", label: "Trash bags filled", kind: "number" },
      { key: "areaCleaned", label: "Area cleaned", kind: "area" },
      VOLUNTEERS,
      PARTNERS,
    ],
  },
  circular: {
    ask: "Do you know how many items you collected or passed on?",
    main: [
      { key: "itemsCollected", label: "Donated items collected", kind: "number" },
      { key: "itemsRedistributed", label: "Items sold or passed on", kind: "number" },
    ],
    missing: "Enter at least one of these figures.",
    fields: [
      { key: "fundsRaised", label: "Funds raised", kind: "money" },
      { key: "beneficiaryOrgs", label: "Who benefited (organizations)", kind: "text" },
      PARTNERS,
      VOLUNTEERS,
    ],
  },
};

export function comparisonLabels(c: Comparison, comparedWith: string): [string, string] {
  const unit = c.unit ? ` (${c.unit})` : "";
  return comparedWith === "lastYear"
    ? [`${c.noun} in that month last year${unit}`, `${c.noun} in that month this year${unit}`]
    : [`${c.noun} in the month before${unit}`, `${c.noun} in the month after${unit}`];
}

// Goals offered first for each kind of activity. All 17 stay one click away.
const RELATED_SDGS: Record<InitiativeKey, number[]> = {
  energy: [7, 12, 13],
  water: [6, 12, 14],
  biodiversity: [13, 14, 15],
  waste: [11, 12, 13],
  education: [4, 13],
  cleanup: [11, 14, 15],
  circular: [1, 12],
  other: [],
};
const COMMON_SDGS = [6, 7, 12, 13, 14, 15];

export const STEPS = [
  { short: "About you", title: "Who is sending this report?", intro: "So we know which school this is from and who to ask if we have a question." },
  { short: "Your activity", title: "What did you do?", intro: "Pick what you worked on. The questions about results will match your choice." },
  { short: "People", title: "Who took part?", intro: "Use your attendance list if you have one. A careful estimate is fine too." },
  { short: "Results", title: "What changed?", intro: "Give measured figures or credible estimates. If you didn't measure something, just say so." },
  { short: "How it went", title: "How well did it go?", intro: "Two quick questions. An honest answer helps other schools learn." },
  { short: "Sharing", title: "Where did you share it?", intro: "Add your posts, and any photos or documents that show the activity." },
  { short: "Check and send", title: "Check your report", intro: "Read it once more. You can change anything before you send it." },
] as const;
export const REVIEW = STEPS.length - 1;

export const MAX_DESCRIPTION_WORDS = 250;

// ---------------------------------------------------------------------------
// Answers: this shape is what gets sent and stored
// ---------------------------------------------------------------------------

type Flags = Record<string, boolean>;
type Answers = Record<string, string | Flags>;

export type Report = {
  submitter: { name: string; role: string; email: string };
  overview: {
    schoolName: string;
    projectTitle: string;
    description: string;
    dateImplemented: string;
    projectDuration: string;
    targetParticipants: string;
    projectLead: string;
    initiativeTypes: Flags;
    initiativeOther: string;
    sdgGoals: Flags;
  };
  participation: { students: string; faculty: string; staffAdmin: string; total: string };
  impact: Record<Exclude<InitiativeKey, "other">, Answers> & {
    otherImpact: string;
    otherBasis: string;
    // "Yes", "NotYet" or "No", the values the reflection form also uses.
    continuing: string;
  };
  effectiveness: { criteria: string; rating: string; remarks: string }[];
  digitalAdvocacy: {
    platforms: Flags;
    platformOther: string;
    hashtagUsed: string;
    reach: { views: string };
    postLinks: string;
  };
  // ISO 4217 code for every amount on the report. Preselected from the school.
  currency: string;
  documentationLinks: string;
  documentationFiles: UploadedFile[];
};

const flags = (items: readonly { key: string }[]): Flags => Object.fromEntries(items.map((i) => [i.key, false]));

const unitKey = (field: string) => `${field}Unit`;

function emptyImpact(key: Exclude<InitiativeKey, "other">): Answers {
  const { choices, comparison: c, main, fields } = IMPACT[key];
  const all = [...main, ...fields];
  return {
    ...(choices && { [choices.key]: flags(choices.options) }),
    ...(key === "cleanup" && { areaOther: "" }),
    basis: "",
    ...(c && { comparedWith: "", [c.before]: "", [c.after]: "", ...(c.units && { [c.units.key]: "" }) }),
    ...Object.fromEntries(all.map((f) => [f.key, ""])),
    ...Object.fromEntries(all.filter((f) => f.kind === "area").map((f) => [unitKey(f.key), ""])),
  };
}

export const INITIAL: Report = {
  submitter: { name: "", role: "", email: "" },
  overview: {
    schoolName: "",
    projectTitle: "",
    description: "",
    dateImplemented: "",
    projectDuration: "",
    targetParticipants: "",
    projectLead: "",
    initiativeTypes: flags(INITIATIVE_TYPES),
    initiativeOther: "",
    sdgGoals: flags(SDG_GOALS),
  },
  participation: { students: "", faculty: "", staffAdmin: "", total: "" },
  impact: {
    energy: emptyImpact("energy"),
    water: emptyImpact("water"),
    biodiversity: emptyImpact("biodiversity"),
    waste: emptyImpact("waste"),
    education: emptyImpact("education"),
    cleanup: emptyImpact("cleanup"),
    circular: emptyImpact("circular"),
    otherImpact: "",
    otherBasis: "",
    continuing: "",
  },
  effectiveness: EFFECTIVENESS_CRITERIA.map((criteria) => ({ criteria, rating: "", remarks: "" })),
  digitalAdvocacy: {
    platforms: flags(SOCIAL_PLATFORMS),
    platformOther: "",
    hashtagUsed: "",
    reach: { views: "" },
    postLinks: "",
  },
  currency: "",
  documentationLinks: "",
  documentationFiles: [],
};

export function read(form: Report, path: string): unknown {
  return path.split(".").reduce<unknown>((at, key) => (at as Record<string, unknown> | undefined)?.[key], form);
}
export const readText = (form: Report, path: string) => String(read(form, path) ?? "");

function write(form: Report, path: string, value: unknown): Report {
  const next = structuredClone(form);
  const keys = path.split(".");
  const last = keys.pop() as string;
  const parent = keys.reduce<Record<string, unknown>>(
    (at, key) => at[key] as Record<string, unknown>,
    next as unknown as Record<string, unknown>,
  );
  parent[last] = value;
  return next;
}

// ---------------------------------------------------------------------------
// Answers the form can work out
// ---------------------------------------------------------------------------

const num = (v: string) => (v.trim() === "" ? null : Number(v));
const tidy = (n: number, places: number) => String(Number(n.toFixed(places)));

const factorOf = (units: Unit[], key: string) => units.find((u) => u.key === key)?.factor;

export const comparing = (form: Report, type: InitiativeKey) =>
  ["lastYear", "monthBefore"].includes(readText(form, `impact.${type}.comparedWith`));

// Both months, once the person has said what they compare and filled them in.
function months(form: Report, type: "energy" | "water" | "waste") {
  const c = IMPACT[type].comparison;
  if (!c || !comparing(form, type)) return null;
  const before = num(readText(form, `impact.${type}.${c.before}`));
  const after = num(readText(form, `impact.${type}.${c.after}`));
  return before === null || after === null ? null : { before, after };
}

const DERIVED: { path: string; from: (form: Report) => string }[] = [
  {
    path: "participation.total",
    from: ({ participation: p }) => {
      const parts = [p.students, p.faculty, p.staffAdmin].map(num).filter((n) => n !== null);
      return parts.length ? String(parts.reduce((a, b) => a + b, 0)) : "";
    },
  },
  {
    path: "impact.energy.kwhReduced",
    from: (form) => {
      const m = months(form, "energy");
      return m && m.before >= m.after ? tidy(m.before - m.after, 2) : "";
    },
  },
  {
    path: "impact.water.litersSaved",
    from: (form) => {
      const m = months(form, "water");
      const factor = factorOf(WATER_UNITS, readText(form, "impact.water.waterUnit"));
      return m && factor && m.before >= m.after ? tidy((m.before - m.after) * factor, 2) : "";
    },
  },
  {
    path: "impact.waste.reductionPct",
    from: (form) => {
      const m = months(form, "waste");
      return m && m.before > 0 && m.before >= m.after ? tidy(((m.before - m.after) / m.before) * 100, 1) : "";
    },
  },
];

export type Action = { type: "SET"; path: string; value: unknown } | { type: "REPLACE"; form: Report };

export function reducer(form: Report, action: Action): Report {
  if (action.type === "REPLACE") return action.form;
  let next = write(form, action.path, action.value);
  for (const { path, from } of DERIVED) {
    if (path === action.path) continue;
    const before = from(form);
    const after = from(next);
    // Follow the inputs until the person types a figure of their own.
    const own = readText(form, path);
    if (before !== after && (own === "" || own === before)) next = write(next, path, after);
  }
  if (action.path === "overview.schoolName") {
    // The currency follows the school until the person picks another one.
    const guess = (f: Report) => currencyForCountry(countryForSchool(f.overview.schoolName)) ?? "";
    if (form.currency === guess(form)) next = write(next, "currency", guess(next));
  }
  return next;
}

// ---------------------------------------------------------------------------
// Rules
// ---------------------------------------------------------------------------

export const isListedSchool = (name: string) => LEAD_SCHOOLS.some((s) => s.name === name);
export const wordCount = (s: string) => (s.trim() === "" ? 0 : s.trim().split(/\s+/).length);

export type Problem = { step: number; path: string; message: string };

export function problemsIn(form: Report): Problem[] {
  const out: Problem[] = [];
  const need = (step: number, path: string, message: string) => {
    if (!readText(form, path).trim()) out.push({ step, path, message });
  };
  need(0, "overview.schoolName", "Choose your school.");
  if (form.overview.schoolName.trim() && !isListedSchool(form.overview.schoolName))
    out.push({ step: 0, path: "overview.schoolName", message: "Choose your school from the list." });
  need(0, "submitter.name", "Enter your name.");
  need(0, "submitter.role", "Enter your role at the school.");
  need(1, "overview.projectTitle", "Give your activity a title.");
  const words = wordCount(form.overview.description);
  if (words > MAX_DESCRIPTION_WORDS)
    out.push({
      step: 1,
      path: "overview.description",
      message: `Shorten this to ${MAX_DESCRIPTION_WORDS} words. It has ${words}.`,
    });
  if (!chosenTypes(form).length)
    out.push({ step: 1, path: "overview.initiativeTypes", message: "Choose at least one kind of activity." });
  need(1, "overview.dateImplemented", "Enter the date.");
  need(2, "participation.total", "Enter how many people took part.");
  for (const t of chosenTypes(form)) problemsInResults(form, t.key, out);
  return out;
}

export const hasFigures = (basis: string) => basis === "measured" || basis === "estimated";
export const basisPath = (type: InitiativeKey) => (type === "other" ? "impact.otherBasis" : `impact.${type}.basis`);

function problemsInResults(form: Report, type: InitiativeKey, out: Problem[]) {
  const label = INITIATIVE_TYPES.find((t) => t.key === type)!.label;
  const add = (path: string, message: string) => out.push({ step: 3, path, message });
  const basis = readText(form, basisPath(type));
  if (!basis) add(basisPath(type), `${label}: choose an answer.`);
  if (type === "other") {
    if (hasFigures(basis) && !form.impact.otherImpact.trim()) add("impact.otherImpact", "Describe the result.");
    return;
  }
  const at = (key: string) => `impact.${type}.${key}`;
  const filled = (key: string) => !!readText(form, at(key)).trim();
  const { comparison: c, main, missing, fields } = IMPACT[type];
  if (hasFigures(basis)) {
    if (c?.units && comparing(form, type) && (filled(c.before) || filled(c.after)) && !filled(c.units.key))
      add(at(c.units.key), "Choose the unit, liters or m³.");
    // Two months count as a result even when use went up.
    const compared = !!c && comparing(form, type) && filled(c.before) && filled(c.after);
    if (!compared && !main.some((f) => filled(f.key))) add(at(main[0].key), missing);
  }
  for (const f of [...(hasFigures(basis) ? main : []), ...fields])
    if (f.kind === "area" && filled(f.key) && !filled(unitKey(f.key))) add(at(unitKey(f.key)), "Choose the unit, m² or hectares.");
}

export const chosenTypes = (form: Report) => INITIATIVE_TYPES.filter((t) => form.overview.initiativeTypes[t.key]);

// Answers belonging to an activity or platform that was later unticked are
// kept on screen in case it is ticked again, but never sent.
export function forSending(form: Report): Report {
  const next = structuredClone(form);
  const on = next.overview.initiativeTypes;
  for (const key of Object.keys(IMPACT) as Exclude<InitiativeKey, "other">[]) {
    if (!on[key]) next.impact[key] = structuredClone(INITIAL.impact[key]);
    const answers = next.impact[key];
    const { comparison: c, main, fields } = IMPACT[key];
    const figures = hasFigures(String(answers.basis));
    if (c && (!figures || !comparing(form, key))) for (const k of [c.before, c.after, c.units?.key]) if (k) answers[k] = "";
    if (!figures) for (const f of main) answers[f.key] = "";
    for (const f of [...main, ...fields].filter((x) => x.kind === "area")) {
      const factor = factorOf(AREA_UNITS, String(answers[unitKey(f.key)]));
      if (!answers[f.key]) answers[unitKey(f.key)] = "";
      // The same area in one unit, so the district can add it up.
      else if (factor) answers[`${f.key}Sqm`] = tidy(Number(answers[f.key]) * factor, 2);
    }
  }
  if (!on.other) {
    next.overview.initiativeOther = "";
    next.impact.otherImpact = "";
    next.impact.otherBasis = "";
  }
  if (!(next.impact.cleanup.areas as Flags).other) next.impact.cleanup.areaOther = "";
  if (!next.digitalAdvocacy.platforms.other) next.digitalAdvocacy.platformOther = "";
  return next;
}

export function suggestedGoals(form: Report): number[] {
  const related = chosenTypes(form).flatMap((t) => RELATED_SDGS[t.key]);
  return [...new Set(related.length ? related : COMMON_SDGS)].sort((a, b) => a - b);
}

// ---------------------------------------------------------------------------
// Drafts
// ---------------------------------------------------------------------------

export type Draft = {
  form: Report;
  step: number;
  visited: number[];
  savedAt: number;
  // Account the draft belongs to; null when written before signing in.
  owner: string | null;
};

// Copies the known answers of `value` onto `base`, ignoring anything else.
function fit<T>(base: T, value: unknown): T {
  if (typeof base === "string") return (typeof value === "string" ? value : typeof value === "number" ? String(value) : base) as T;
  if (typeof base === "boolean") return (value === true) as T;
  if (Array.isArray(base) || !base || !value || typeof value !== "object") return base;
  const from = value as Record<string, unknown>;
  return Object.fromEntries(Object.entries(base).map(([k, v]) => [k, k in from ? fit(v, from[k]) : v])) as T;
}

// Area and water used to be free text, such as "2 hectares".
function splitUnit(answers: Answers, key: string, unit: string, units: Unit[]) {
  const text = String(answers[key]).trim();
  if (!text || !Number.isNaN(Number(text))) return;
  const [, amount = "", rest = ""] = /^(\d[\d,]*(?:\.\d+)?)\s*(.*)$/.exec(text) ?? [];
  answers[key] = amount.replace(/,/g, "");
  const known = { sqm: /^(m2|m²|sq)/i, ha: /^(ha\b|hect)/i, L: /^(l\b|lit)/i, m3: /^(m3|m³|cu)/i } as Record<string, RegExp>;
  if (!answers[unit]) answers[unit] = units.find((u) => known[u.key].test(rest))?.key ?? "";
}

// Turns stored or received data into a complete form. Also opens reports
// started on an older version of the form.
export function readForm(raw: unknown): Report {
  const form = fit(INITIAL, raw);
  const from = (raw ?? {}) as Partial<Report>;
  if (Array.isArray(from.documentationFiles)) form.documentationFiles = from.documentationFiles;
  const ratings = Array.isArray(from.effectiveness) ? from.effectiveness : [];
  form.effectiveness = INITIAL.effectiveness.map((e) => fit(e, ratings.find((x) => x?.criteria === e.criteria)));
  const { water, biodiversity, cleanup } = form.impact;
  splitUnit(water, "baselineWater", "waterUnit", WATER_UNITS);
  splitUnit(water, "postWater", "waterUnit", WATER_UNITS);
  splitUnit(biodiversity, "areaRehabilitated", unitKey("areaRehabilitated"), AREA_UNITS);
  splitUnit(cleanup, "areaCleaned", unitKey("areaCleaned"), AREA_UNITS);
  for (const key of ["energy", "water", "waste"] as const) {
    const c = IMPACT[key].comparison!;
    // The form used to ask for the month before only.
    if (!form.impact[key].comparedWith && (form.impact[key][c.before] || form.impact[key][c.after]))
      form.impact[key].comparedWith = "monthBefore";
  }
  return form;
}

export function parseDraft(raw: unknown): Draft | null {
  if (!raw || typeof raw !== "object") return null;
  const d = raw as Partial<Draft>;
  if (!d.form || typeof d.form !== "object") return null;
  const last = STEPS.length - 1;
  const step = typeof d.step === "number" ? Math.max(0, Math.min(d.step, last)) : 0;
  return {
    form: readForm(d.form),
    step,
    visited: Array.isArray(d.visited)
      ? d.visited.filter((n) => Number.isInteger(n) && n >= 0 && n <= last)
      : Array.from({ length: step }, (_, i) => i),
    savedAt: typeof d.savedAt === "number" ? d.savedAt : 0,
    owner: typeof d.owner === "string" ? d.owner : null,
  };
}

// The newest draft wins, so work done before signing in is not replaced by an
// older one saved to the account. A draft left by another account on a shared
// computer is ignored.
export function pickDraft(local: Draft | null, account: Draft | null, email: string | null): Draft | null {
  const mine = local && (!local.owner || local.owner === email) ? local : null;
  if (!mine) return account;
  if (!account) return mine;
  return mine.savedAt > account.savedAt ? mine : account;
}

// ---------------------------------------------------------------------------
// Summary for the last step
// ---------------------------------------------------------------------------

export type Row = { label: string; value: string };

export function summarize(form: Report): Row[][] {
  const f = forSending(form);
  const list = (options: readonly Option[], on: Flags) =>
    options.filter((o) => on[o.key]).map((o) => o.label).join(", ");
  const lines = (s: string) => s.split("\n").filter((l) => l.trim()).length;
  const links = (s: string) => (lines(s) ? `${lines(s)} ${lines(s) === 1 ? "link" : "links"}` : "");
  const labelOf = (options: readonly Option[], key: unknown) => options.find((x) => x.key === key)?.label ?? "";
  const basis = (type: string, key: unknown) => ({
    label: `${type} figures`,
    value: { measured: "Measured or counted", estimated: "Estimated", none: "Not measured" }[String(key)] ?? "",
  });
  const o = f.overview;
  const d = f.digitalAdvocacy;

  const steps: Row[][] = [
    [
      { label: "School", value: o.schoolName },
      { label: "Name", value: f.submitter.name },
      { label: "Role", value: f.submitter.role },
    ],
    [
      { label: "Title", value: o.projectTitle },
      { label: "Type", value: list(INITIATIVE_TYPES, o.initiativeTypes) },
      { label: "Described as", value: o.initiativeOther },
      { label: "Description", value: o.description },
      { label: "Date", value: o.dateImplemented },
      { label: "Duration", value: o.projectDuration },
      { label: "Meant for", value: o.targetParticipants },
      { label: "Led by", value: o.projectLead },
      {
        label: "Global goals",
        value: SDG_GOALS.filter((g) => o.sdgGoals[g.key]).map((g) => `${g.num}. ${g.title}`).join(", "),
      },
    ],
    [
      { label: "Students", value: f.participation.students },
      { label: "Faculty", value: f.participation.faculty },
      { label: "Staff and administration", value: f.participation.staffAdmin },
      { label: "Total", value: f.participation.total },
    ],
    [
      ...chosenTypes(f).flatMap((t): Row[] => {
        if (t.key === "other") return [basis("Other", f.impact.otherBasis), { label: "Other results", value: f.impact.otherImpact }];
        const { choices, comparison: c, main, fields } = IMPACT[t.key];
        const answers = f.impact[t.key];
        const withUnit = (key: string, units: Unit[], unit: string) =>
          answers[key] ? `${answers[key]} ${labelOf(units, answers[unit])}`.trim() : "";
        const [before, after] = c ? comparisonLabels(c, String(answers.comparedWith)) : ["", ""];
        return [
          ...(choices ? [{ label: t.key === "cleanup" ? "Places cleaned" : `Kind of ${t.label.toLowerCase()} activity`, value: list(choices.options, answers[choices.key] as Flags) }] : []),
          ...(t.key === "cleanup" ? [{ label: "Other area", value: String(answers.areaOther) }] : []),
          basis(t.label, answers.basis),
          ...(c
            ? [[c.before, before], [c.after, after]].map(([key, label]) => ({
                label,
                value: c.units ? withUnit(key, c.units.options, c.units.key) : String(answers[key]),
              }))
            : []),
          ...[...main, ...fields].map((q) => ({
            label: q.label,
            value:
              q.kind === "area"
                ? withUnit(q.key, AREA_UNITS, unitKey(q.key))
                : answers[q.key] && q.kind === "money"
                  ? `${symbolFor(f.currency)}${answers[q.key]}`
                  : String(answers[q.key]),
          })),
        ];
      }),
    ],
    [
      ...f.effectiveness.map((e) => ({
        label: e.criteria,
        value: [e.rating && `${e.rating} out of 5`, e.remarks].filter(Boolean).join(". "),
      })),
      { label: "Will you continue this?", value: labelOf(CONTINUING, f.impact.continuing) },
    ],
    [
      { label: "Platforms", value: list(SOCIAL_PLATFORMS, d.platforms) },
      { label: "Other platform", value: d.platformOther },
      { label: "Used #LEADforEarth", value: d.hashtagUsed },
      { label: "Views", value: d.reach.views },
      { label: "Posts", value: links(d.postLinks) },
      { label: "Files", value: f.documentationFiles.map((x) => x.name).join(", ") },
      { label: "Other links", value: links(f.documentationLinks) },
    ],
  ];
  return steps.map((rows) => rows.filter((r) => r.value.trim()));
}

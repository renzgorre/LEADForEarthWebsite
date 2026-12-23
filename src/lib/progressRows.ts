import type { Report } from "@prisma/client";
import { AREA_UNITS, WATER_UNITS, readForm, type Report as Form } from "@/components/report/formState";
import { canonicalSchoolName, reportCountry } from "@/lib/schoolCountry";
import type { Basis, MeasureKey, ProgressRow } from "@/lib/progress";

export const PROGRESS_FIELDS = {
  id: true, projectTitle: true, schoolName: true, country: true, dateImplemented: true, initiativeTypes: true,
  sdgGoals: true, totalParticipants: true, impact: true, postLinks: true,
} as const;
export type ProgressReport = Pick<Report, keyof typeof PROGRESS_FIELDS> & { reflection: { continuing: string | null } | null };

// Only plain numbers can be added up; "about half" is left out, not guessed.
function num(v: unknown): number | null {
  const text = String(v ?? "").replace(/,/g, "").trim();
  return /^\d+(\.\d+)?$/.test(text) ? Number(text) : null;
}
const some = (v: unknown) => num(v) || null;

export function toProgressRow(r: ProgressReport): ProgressRow {
  // The form's reader also understands reports from before the units were fixed.
  const { energy, water, biodiversity: bio, waste, cleanup, circular, education, continuing } = readForm({ impact: r.impact } as unknown as Form).impact;
  const has = (type: string) => r.initiativeTypes.includes(type);

  // Saved, or the change between two months. A rise counts against the total.
  const saved = (own: unknown, before: unknown, after: unknown, factor = 1) => {
    const [b, a] = [num(before), num(after)];
    return some(own) ?? (b && a !== null ? (b - a) * factor : null);
  };
  const waterFactor = WATER_UNITS.find((u) => u.key === water.waterUnit)?.factor;
  const areaFactor = AREA_UNITS.find((u) => u.key === bio.areaRehabilitatedUnit)?.factor;
  const area = some(bio.areaRehabilitated);

  const found: [MeasureKey, string, number | null, unknown][] = [
    ["energy", "energy", saved(energy.kwhReduced, energy.baselineKwh, energy.postKwh), energy.basis],
    ["water", "water", waterFactor ? saved(water.litersSaved, water.baselineWater, water.postWater, waterFactor) : some(water.litersSaved), water.basis],
    ["plants", "biodiversity", some(bio.plantsPlanted), bio.basis],
    ["restored", "biodiversity", area && areaFactor ? area * areaFactor : null, bio.basis],
    ["recycled", "waste", some(waste.recycledDiverted), waste.basis],
    // The same waste is often entered under both activities, so take one.
    ["collected", "waste", some(waste.totalCollected), waste.basis],
    ["collected", "cleanup", some(cleanup.wasteCollected), cleanup.basis],
    ["items", "circular", some(circular.itemsRedistributed), circular.basis],
    ["learners", "education", some(education.attendees), education.basis],
  ];
  const results: ProgressRow["results"] = {};
  for (const [key, type, value, basis] of found) {
    if (value === null || !has(type) || (results[key]?.value ?? -Infinity) >= value) continue;
    results[key] = { value, basis: basis === "measured" || basis === "estimated" ? (basis as Basis) : "" };
  }

  return {
    id: r.id,
    title: r.projectTitle,
    school: canonicalSchoolName(r.schoolName.trim()),
    country: reportCountry(r),
    month: r.dateImplemented?.toISOString().slice(0, 7) ?? null,
    types: r.initiativeTypes,
    goals: r.sdgGoals,
    people: r.totalParticipants ?? 0,
    // A reflection filed later has the newer answer.
    continuing: (r.reflection?.continuing || continuing) === "Yes",
    results,
  };
}

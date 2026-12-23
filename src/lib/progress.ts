// Totals across reports. Runs in the browser too, so the filters are instant.

export type Basis = "measured" | "estimated" | "";
export type MeasureKey = "energy" | "water" | "plants" | "restored" | "recycled" | "collected" | "items" | "learners";

// `type` is the kind of activity whose color and icon the figure borrows.
export const MEASURES: { key: MeasureKey; words: string; type: "energy" | "water" | "biodiversity" | "waste" | "cleanup" | "circular" | "education" }[] = [
  { key: "energy", words: "kWh of energy saved", type: "energy" },
  { key: "water", words: "liters of water saved", type: "water" },
  { key: "plants", words: "trees and plants planted", type: "biodiversity" },
  { key: "restored", words: "m² of nature restored", type: "biodiversity" },
  { key: "recycled", words: "kg of waste recycled or diverted", type: "waste" },
  { key: "collected", words: "kg of waste collected", type: "cleanup" },
  { key: "items", words: "items sold or passed on", type: "circular" },
  { key: "learners", words: "people at learning sessions", type: "education" },
];

export type ProgressRow = {
  id: string;
  title: string;
  school: string;
  country: string | null;
  // "2026-10", or null when the report has no date.
  month: string | null;
  types: string[];
  goals: string[];
  people: number;
  continuing: boolean;
  results: Partial<Record<MeasureKey, { value: number; basis: Basis }>>;
};

export type Total = { key: MeasureKey; value: number; reports: number; measured: number; estimated: number };
export type Count = { key: string; count: number };

const tally = (keys: string[]): Count[] => {
  const counts = new Map<string, number>();
  for (const k of keys) counts.set(k, (counts.get(k) ?? 0) + 1);
  return [...counts].map(([key, count]) => ({ key, count })).sort((a, b) => b.count - a.count || a.key.localeCompare(b.key));
};

export const yearsIn = (rows: ProgressRow[]) =>
  [...new Set(rows.flatMap((r) => (r.month ? [r.month.slice(0, 4)] : [])))].sort().reverse();

export function summarizeRows(rows: ProgressRow[]) {
  const totals = MEASURES.map(({ key }): Total => {
    const given = rows.flatMap((r) => r.results[key] ?? []);
    const of = (basis: Basis) => given.filter((g) => g.basis === basis).reduce((n, g) => n + g.value, 0);
    return { key, value: given.reduce((n, g) => n + g.value, 0), reports: given.length, measured: of("measured"), estimated: of("estimated") };
  }).filter((t) => t.reports > 0);

  const countries = tally(rows.map((r) => r.country ?? "Other")).map((c) => {
    const own = rows.filter((r) => (r.country ?? "Other") === c.key);
    return { ...c, schools: new Set(own.map((r) => r.school.toLowerCase())).size, people: own.reduce((n, r) => n + r.people, 0) };
  });

  return {
    reports: rows.length,
    schools: new Set(rows.map((r) => r.school.toLowerCase())).size,
    people: rows.reduce((n, r) => n + r.people, 0),
    peopleReports: rows.filter((r) => r.people > 0).length,
    continuing: rows.filter((r) => r.continuing).length,
    totals,
    types: tally(rows.flatMap((r) => r.types)),
    goals: tally(rows.flatMap((r) => r.goals)),
    countries,
  };
}

// Reports over time: one column per year, or per month inside a chosen year.
// Empty periods in between are kept, so gaps look like gaps.
export function timeline(rows: ProgressRow[], year: string | null): Count[] {
  const dated = rows.flatMap((r) => (r.month ? [r.month] : []));
  if (!dated.length) return [];
  if (year)
    return Array.from({ length: 12 }, (_, i) => {
      const key = `${year}-${String(i + 1).padStart(2, "0")}`;
      return { key, count: dated.filter((m) => m === key).length };
    });
  const years = dated.map((m) => Number(m.slice(0, 4)));
  const first = Math.min(...years);
  return Array.from({ length: Math.max(...years) - first + 1 }, (_, i) => ({
    key: String(first + i),
    count: years.filter((y) => y === first + i).length,
  }));
}

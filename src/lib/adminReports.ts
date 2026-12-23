import type { Prisma } from "@prisma/client";
import { INITIATIVE_TYPES } from "@/components/report/formState";
import { LEAD_SCHOOLS_BY_COUNTRY } from "@/data/schools";
import { REPORT_STATUSES } from "@/lib/reportStatus";

// The admin list's search and filters. The spreadsheet export reads the same
// address, so it always contains what the list shows.
export type ReportFilters = { q: string; status: string; country: string; type: string };
export type SearchParams = Record<string, string | string[] | undefined>;

export const COUNTRIES = Object.keys(LEAD_SCHOOLS_BY_COUNTRY).sort();
export const PAGE_SIZE = 25;

export function readFilters(params: SearchParams): ReportFilters {
  const one = (key: string) => {
    const v = params[key];
    return ((Array.isArray(v) ? v[0] : v) ?? "").trim();
  };
  const known = (key: string, allowed: readonly string[]) => (allowed.includes(one(key)) ? one(key) : "");
  return {
    q: one("q").slice(0, 100),
    status: known("status", REPORT_STATUSES.map((s) => s.key)),
    country: known("country", COUNTRIES),
    type: known("type", INITIATIVE_TYPES.map((t) => t.key)),
  };
}

export function readPage(params: SearchParams): number {
  const page = Number(params.page);
  return Number.isInteger(page) && page > 0 ? page : 1;
}

export function whereFor({ q, status, country, type }: ReportFilters): Prisma.ReportWhereInput {
  const has = { contains: q, mode: "insensitive" as const };
  return {
    ...(status && { status }),
    ...(country && { country }),
    ...(type && { initiativeTypes: { has: type } }),
    ...(q && { OR: [{ schoolName: has }, { projectTitle: has }, { submitterName: has }, { submitterEmail: has }] }),
  };
}

export function queryFor(filters: ReportFilters, page = 1): string {
  const params = new URLSearchParams(Object.entries(filters).filter(([, v]) => v));
  if (page > 1) params.set("page", String(page));
  return params.size ? `?${params}` : "";
}

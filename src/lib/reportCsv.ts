import type { Report } from "@prisma/client";
import { INITIATIVE_TYPES } from "@/components/report/formState";
import { MEASURES } from "@/lib/progress";
import { PROGRESS_FIELDS, toProgressRow, type ProgressReport } from "@/lib/progressRows";
import { statusOf } from "@/lib/reportStatus";
import { SITE } from "@/lib/site";

export const CSV_FIELDS = {
  ...PROGRESS_FIELDS, createdAt: true, status: true, submitterName: true, submitterEmail: true, projectLead: true,
  students: true, faculty: true, staffAdmin: true, currency: true, reachViews: true, hasReflections: true,
} as const;
export type CsvReport = Pick<Report, keyof typeof CSV_FIELDS> & Pick<ProgressReport, "reflection">;

type Cell = string | number | null | undefined;

// Spreadsheets run text that starts like a formula, and these answers come from
// the public. A leading apostrophe makes them show it as plain text instead.
export function cell(value: Cell): string {
  if (typeof value === "number") return String(value);
  const text = String(value ?? "").replace(/^(?=\s*[=+\-@\t\r])/, "'");
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

const day = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Manila", year: "numeric", month: "2-digit", day: "2-digit" });

function money(impact: unknown, type: string, field: string): Cell {
  const v = (impact as Record<string, Record<string, unknown>> | null)?.[type]?.[field];
  const text = typeof v === "string" || typeof v === "number" ? String(v).trim() : "";
  const plain = text.replace(/,/g, "");
  return /^\d+(\.\d+)?$/.test(plain) ? Number(plain) : text;
}

export function reportsCsv(reports: CsvReport[]): string {
  const header = [
    "Submitted", "Status", "School", "Place", "Activity", "Date of activity", "Kinds of activity", "Global goals",
    "Students", "Faculty", "Staff", "Total people",
    ...MEASURES.flatMap((m) => [m.words, `${m.words}: basis`]),
    "Currency", "Energy cost savings", "Water cost savings", "Funds raised",
    "Post views", "Will continue", "Reflection added", "Project lead", "Submitted by", "Email", "Admin link",
  ];
  const lines = reports.map((r): Cell[] => {
    const row = toProgressRow(r);
    return [
      day.format(r.createdAt), statusOf(r.status).label, row.school, row.country, r.projectTitle,
      r.dateImplemented?.toISOString().slice(0, 10),
      r.initiativeTypes.map((k) => INITIATIVE_TYPES.find((t) => t.key === k)?.label ?? k).join("; "),
      r.sdgGoals.map((g) => g.replace("sdg", "")).join("; "),
      r.students, r.faculty, r.staffAdmin, r.totalParticipants,
      ...MEASURES.flatMap((m): Cell[] => [row.results[m.key]?.value, row.results[m.key]?.basis]),
      r.currency, money(r.impact, "energy", "costSavings"), money(r.impact, "water", "costSavings"), money(r.impact, "circular", "fundsRaised"),
      r.reachViews, row.continuing ? "Yes" : "", r.hasReflections ? "Yes" : "No", r.projectLead, r.submitterName, r.submitterEmail,
      `${SITE}/admin/${r.id}`,
    ];
  });
  // The leading mark tells Excel the file is UTF-8, so ñ and Thai names survive.
  return "\uFEFF" + [header, ...lines].map((l) => l.map(cell).join(",")).join("\r\n") + "\r\n";
}

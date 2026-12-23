export const REPORT_STATUSES = [
  { key: "new", label: "New", bg: "var(--surface-accent)", color: "var(--success-fg)", ring: "var(--border-brand)" },
  { key: "pending", label: "Pending", bg: "var(--surface-sunken)", color: "var(--brand-mid)", ring: "var(--border-brand-soft)" },
  { key: "changes", label: "Needs changes", bg: "var(--danger-bg)", color: "var(--danger-fg)", ring: "var(--danger-fg)" },
  { key: "approved", label: "Approved", bg: "var(--brand)", color: "var(--text-inverse)", ring: "var(--border-brand)" },
] as const;

export const statusOf = (key: string) => REPORT_STATUSES.find((s) => s.key === key) ?? REPORT_STATUSES[0];
export const MAX_NOTE = 2000;

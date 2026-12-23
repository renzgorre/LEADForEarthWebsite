import type { InitiativeKey } from "./formState";

const icon = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.7,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  className: "w-6 h-6",
  "aria-hidden": true,
};

// Color (dark enough for white text) and icon of each kind of activity.
export const TYPE_STYLE: Record<InitiativeKey, { color: string; icon: React.ReactNode }> = {
  energy: { color: "#8a5f00", icon: <svg {...icon}><path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z" /></svg> },
  water: { color: "#0b6fa4", icon: <svg {...icon}><path d="M12 3c-3.5 4.5-6 8-6 11a6 6 0 0 0 12 0c0-3-2.5-6.5-6-11z" /></svg> },
  biodiversity: { color: "#2f7a3a", icon: <svg {...icon}><path d="M12 21v-9" /><path d="M12 12c0-4 2.5-6.5 7-7 0 4.5-2.5 7-7 7z" /><path d="M12 15c0-3-2-5-6-5.5 0 3.5 2 5.5 6 5.5z" /><path d="M7 21h10" /></svg> },
  waste: { color: "#5f6d1a", icon: <svg {...icon}><path d="M4 7h16" /><path d="M9 7V4h6v3" /><path d="M6 7l1 13h10l1-13" /><path d="M10 11v5M14 11v5" /></svg> },
  education: { color: "#6a3a8a", icon: <svg {...icon}><path d="M12 6c-2-1.5-5-2-9-2v14c4 0 7 .5 9 2 2-1.5 5-2 9-2V4c-4 0-7 .5-9 2Z" /><path d="M12 6v14" /></svg> },
  cleanup: { color: "#19486a", icon: <svg {...icon}><path d="M14 3 9.5 12" /><path d="M6 12h8l2 9H4l2-9Z" /><path d="M8 21v-4M12 21v-4" /><path d="M19 7v3M17.5 8.5h3" /></svg> },
  circular: { color: "#a34a12", icon: <svg {...icon}><path d="M20 11a8 8 0 0 0-14.5-3.5L4 9" /><path d="M4 4v5h5" /><path d="M4 13a8 8 0 0 0 14.5 3.5L20 15" /><path d="M20 20v-5h-5" /></svg> },
  other: { color: "#4a5a50", icon: <svg {...icon}><circle cx="12" cy="12" r="9" /><path d="M12 8v8M8 12h8" /></svg> },
};

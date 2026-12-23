import { ACTION_CATEGORIES } from "@/data/actions";

// One color per category, taken from the home page wheel.
const COLORS = ["#2f7a3a", "#19486a", "#0b6fa4", "#6b7a1e", "#8a5f00", "#a21942", "#6a3a8a"];

export default function ActionIdeas() {
  return (
    <ul className="grid sm:grid-cols-2 gap-4">
      {ACTION_CATEGORIES.map((c, i) => (
        <li
          key={c.title}
          className="rounded-2xl overflow-hidden last:odd:sm:col-span-2"
          style={{ backgroundColor: "var(--surface-elevated)", boxShadow: "var(--shadow-card)" }}
        >
          <h3 className="flex items-center gap-3 px-5 py-3.5 text-[17px] font-bold text-white" style={{ backgroundColor: COLORS[i % COLORS.length] }}>
            <span aria-hidden="true">{c.icon}</span>
            {c.title}
          </h3>
          <ul className="px-5 py-4 space-y-2 text-[16px] leading-snug" style={{ color: "var(--text-body)" }}>
            {c.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </li>
      ))}
    </ul>
  );
}

"use client";

import { useEffect, useState } from "react";

type Section = { id: string; title: string };

export default function GuidelinesTOC({ sections }: { sections: readonly Section[] }) {
  const [active, setActive] = useState<string>(sections[0]?.id ?? "");

  useEffect(() => {
    const elements = sections
      .map((s) => document.getElementById(s.id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        // Prefer whichever visible section is nearest the top viewport band.
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-96px 0px -60% 0px", threshold: 0 },
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [sections]);

  return (
    <nav aria-label="On this page">
      <p className="text-[15px] font-bold mb-3 px-4" style={{ color: "var(--text-heading)" }}>
        On this page
      </p>
      <ul className="space-y-1">
        {sections.map((s) => {
          const isActive = active === s.id;
          return (
            <li key={s.id}>
              <a
                href={`#${s.id}`}
                aria-current={isActive ? "location" : undefined}
                className="block px-4 py-2 text-[15px] rounded-xl transition-colors hover:bg-[color:var(--overlay-brand-hover)]"
                style={{
                  color: isActive ? "var(--brand)" : "var(--text-body)",
                  backgroundColor: isActive ? "var(--surface-accent)" : undefined,
                  fontWeight: isActive ? 700 : 500,
                }}
              >
                {s.title}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

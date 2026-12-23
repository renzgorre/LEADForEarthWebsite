"use client";

import { useEffect, useSyncExternalStore } from "react";

// Reads the current effective theme. The default (no data-theme on <html>)
// follows the OS via CSS media query, so we consult matchMedia when no
// explicit override is present.
type Theme = "light" | "dark";

function readTheme(): Theme {
  const attr = document.documentElement.getAttribute("data-theme");
  if (attr === "dark" || attr === "light") return attr;
  return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function applyTheme(next: Theme) {
  document.documentElement.setAttribute("data-theme", next);
  try {
    localStorage.setItem("lfe-theme", next);
  } catch {
    /* storage may be disabled */
  }
}

// The theme lives in the DOM (data-theme) with the OS setting as fallback, so
// watch both rather than keeping a second copy in state.
function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  media.addEventListener("change", onChange);
  return () => {
    observer.disconnect();
    media.removeEventListener("change", onChange);
  };
}

export default function ThemeToggle() {
  // Null until hydrated: the server can't know the visitor's theme.
  const theme = useSyncExternalStore<Theme | null>(subscribe, readTheme, () => null);
  const mounted = theme !== null;

  useEffect(() => {
    try {
      const stored = localStorage.getItem("lfe-theme");
      if (stored === "dark" || stored === "light") {
        document.documentElement.setAttribute("data-theme", stored);
      }
    } catch {
      /* storage disabled */
    }
  }, []);

  function toggle() {
    applyTheme(theme === "dark" ? "light" : "dark");
  }

  // Render a stable, no-op button pre-hydration so the layout doesn't shift.
  const label = mounted
    ? theme === "dark"
      ? "Switch to light mode"
      : "Switch to dark mode"
    : "Toggle theme";

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      title={label}
      className="fixed bottom-[4.5rem] left-4 z-40 inline-flex items-center justify-center w-11 h-11 rounded-full transition-all hover:-translate-y-px"
      style={{
        color: "var(--brand-strong)",
        backgroundColor: "var(--surface-elevated)",
        backdropFilter: "saturate(150%) blur(12px)",
        WebkitBackdropFilter: "saturate(150%) blur(12px)",
        boxShadow:
          "var(--shadow-brand), inset 0 0 0 1px var(--border-brand-soft)",
      }}
    >
      {/* Sun */}
      <svg
        viewBox="0 0 24 24"
        width={18}
        height={18}
        fill="none"
        stroke="currentColor"
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        style={{
          display: mounted && theme === "dark" ? "block" : "none",
        }}
      >
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
      </svg>
      {/* Moon */}
      <svg
        viewBox="0 0 24 24"
        width={18}
        height={18}
        fill="none"
        stroke="currentColor"
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        style={{
          display: !mounted || theme === "light" ? "block" : "none",
        }}
      >
        <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
      </svg>
    </button>
  );
}

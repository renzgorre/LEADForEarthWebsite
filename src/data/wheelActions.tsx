// Starter ideas for the home page wheel. Every label is a verb, so each one
// answers "What could your campus do?". The committee's official list of
// suggested actions is separate: see actions.tsx, shown in the guidelines.

// Illustrations live in components/HeroScenes.tsx.
export type SceneName = "plant" | "protect" | "save" | "clean" | "reuse" | "share" | "empower";

export type WheelAction = {
  verb: string;
  scene: SceneName;
  title: string;
  color: string; // dark enough for white text
  icon: React.ReactNode;
  ideas: string[];
};

const icon = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.7,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  className: "w-6 h-6",
};

export const WHEEL_ACTIONS: WheelAction[] = [
  {
    verb: "Plant",
    scene: "plant",
    title: "Plant something that lasts",
    color: "#2f7a3a",
    icon: (
      <svg {...icon}>
        <path d="M12 21v-9" />
        <path d="M12 12c0-4 2.5-6.5 7-7 0 4.5-2.5 7-7 7z" />
        <path d="M12 15c0-3-2-5-6-5.5 0 3.5 2 5.5 6 5.500z" />
        <path d="M7 21h10" />
      </svg>
    ),
    ideas: ["Adopt a native tree per class", "Start a vegetable garden", "Grow herbs hydroponically", "Plant flowers for pollinators"],
  },
  {
    verb: "Protect",
    scene: "protect",
    title: "Protect local wildlife",
    color: "#19486a",
    icon: (
      <svg {...icon}>
        <path d="M12 21s7-3.5 7-9.500V5.500L12 3 5 5.500v6C5 17.5 12 21 12 21z" />
        <path d="m9 11.5 2.2 2.200L15 10" />
      </svg>
    ),
    ideas: ["Run a campus bird count", "Map the species on campus", "Care for a nearby shore or river", "Hold a nature camp"],
  },
  {
    verb: "Save",
    scene: "save",
    title: "Save water and energy",
    color: "#0b6fa4",
    icon: (
      <svg {...icon}>
        <path d="M12 3c-3.5 4.5-6 8-6 11a6 6 0 0 0 12 0c0-3-2.5-6.5-6-11z" />
        <path d="M12.5 10 10.5 13.500h3L11.5 17" />
      </svg>
    ),
    ideas: ["Hold a lights-off hour each week", "Find and report leaking taps", "Collect rain for the garden", "Compare monthly power bills"],
  },
  {
    verb: "Clean",
    scene: "clean",
    title: "Clean up a shared space",
    color: "#8a5f00",
    icon: (
      <svg {...icon}>
        <path d="M5 7h14" />
        <path d="M9 7V4.500h6V7" />
        <path d="m6.5 7 1 13h9l1-13" />
        <path d="M10.5 11v5M13.5 11v5" />
      </svg>
    ),
    ideas: ["Clean a beach, river, or street", "Weigh and sort what you collect", "Adopt one spot all year", "Invite the neighborhood"],
  },
  {
    verb: "Reuse",
    scene: "reuse",
    title: "Reuse before you throw away",
    color: "#a34a12",
    icon: (
      <svg {...icon}>
        <path d="M4 12a8 8 0 0 1 13.7-5.600L20 8.5" />
        <path d="M20 4v4.500h-4.5" />
        <path d="M20 12a8 8 0 0 1-13.7 5.600L4 15.5" />
        <path d="M4 20v-4.500h4.5" />
      </svg>
    ),
    ideas: ["Swap uniforms and books", "Set up bottle refill points", "Compost canteen scraps", "Hold an upcycling contest"],
  },
  {
    verb: "Share",
    scene: "share",
    title: "Share with your community",
    color: "#a21942",
    icon: (
      <svg {...icon}>
        <path d="M12 20s-7.5-4.5-7.5-10A4 4 0 0 1 12 7.8 4 4 0 0 1 19.5 10c0 5.5-7.5 10-7.5 10z" />
      </svg>
    ),
    ideas: ["Cook for a feeding program", "Give away garden harvests", "Teach at a partner school", "Repair items for neighbors"],
  },
  {
    verb: "Empower",
    scene: "empower",
    title: "Empower others to act",
    color: "#6a3a8a",
    icon: (
      <svg {...icon}>
        <path d="m3 11 18-5v12L3 14v-3z" />
        <path d="M11.6 16.800a3 3 0 1 1-5.8-1.6" />
      </svg>
    ),
    ideas: ["Host a student climate forum", "Post a week of green habits", "Paint a mural about the Earth", "Pitch a plastic-free canteen"],
  },
];

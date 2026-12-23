// The committee's suggested environmental actions, shown in the guidelines.
export type ActionCategory = {
  title: string;
  icon: React.ReactNode;
  items: string[];
};

const iconProps = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.6,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  className: "w-5 h-5",
};

export const ACTION_CATEGORIES: ActionCategory[] = [
  {
    title: "Trees & Biodiversity",
    icon: (
      <svg {...iconProps}>
        <path d="m17 14 3 3.3a1 1 0 0 1-.7 1.7H4.7a1 1 0 0 1-.7-1.7L7 14h-.3a1 1 0 0 1-.7-1.7L9 9h-.2A1 1 0 0 1 8 7.3L12 3l4 4.3a1 1 0 0 1-.8 1.7H15l3 3.3a1 1 0 0 1-.7 1.7H17Z" />
        <path d="M12 22v-3" />
      </svg>
    ),
    items: [
      "Propagation and protection of native / endemic trees",
      "Birding activities",
      "Support biodiversity conservation efforts",
      "Nature camps",
    ],
  },
  {
    title: "Carbon & Climate",
    icon: (
      <svg {...iconProps}>
        <path d="M17.5 19a4.5 4.5 0 1 0-.5-8.98A6 6 0 0 0 5 12a4 4 0 0 0 1 7.87" />
      </svg>
    ),
    items: ["Project Carbon Neutral", "Low Carbon Footprint campaigns"],
  },
  {
    title: "Water Stewardship",
    icon: (
      <svg {...iconProps}>
        <path d="M12 3c-3.5 4.5-6 8-6 11a6 6 0 0 0 12 0c0-3-2.5-6.5-6-11z" />
      </svg>
    ),
    items: ["Water conservation initiatives", "Rain harvesting"],
  },
  {
    title: "Urban Growing & Food",
    icon: (
      <svg {...iconProps}>
        <path d="M7 20h10" />
        <path d="M10 20c5.5-2.5.8-6.4 3-10" />
        <path d="M9.5 9.4c1.1.8 1.8 2.2 2.3 3.7-2 .4-3.5.4-4.8-.3-1.2-.6-2.3-1.9-3-4.2 2.8-.5 4.4 0 5.5.8z" />
        <path d="M14.1 6a7 7 0 0 0-1.1 4c1.9-.1 3.3-.6 4.3-1.4 1-1 1.6-2.3 1.7-4.6-2.7.1-4 1-4.9 2z" />
      </svg>
    ),
    items: ["Urban gardening", "Composting", "Vermiculture", "Hydroponics"],
  },
  {
    title: "Waste & Circular Economy",
    icon: (
      <svg {...iconProps}>
        <path d="M7 19H5a2 2 0 0 1-1.7-3l3-5" />
        <path d="M14 5l1.5-2.5a2 2 0 0 1 3.4 0L21 6" />
        <path d="M17 19h2a2 2 0 0 0 1.7-3l-1.5-2.5" />
        <path d="M9 5L7 8" />
        <polyline points="4 11 7 8 10 11" />
        <polyline points="20 10 21 6 17 5" />
        <polyline points="10 19 14 19 12 22" />
      </svg>
    ),
    items: [
      "Cleanup drives",
      "Campaigns to reduce plastics",
      "Upcycling projects",
    ],
  },
  {
    title: "Community Wellbeing",
    icon: (
      <svg {...iconProps}>
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    ),
    items: [
      "Soup kitchens and feeding programs",
      "Campaigns addressing hunger",
      "Education caravans",
      "Alternative Learning Systems",
    ],
  },
  {
    title: "Advocacy & Awareness",
    icon: (
      <svg {...iconProps}>
        <path d="m3 11 18-5v12L3 14v-3z" />
        <path d="M11.6 16.8a3 3 0 1 1-5.8-1.6" />
      </svg>
    ),
    items: [
      "Awareness campaigns",
      "Gender sensitivity campaigns",
      "Gender equality initiatives",
      "DEI campaigns",
      "Peace education",
    ],
  },
];

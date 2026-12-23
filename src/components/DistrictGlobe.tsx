import type { GlobeData } from "@/lib/districtGlobeData";

// Fixed colors: the hero around the map is dark in both themes.
const SEA = "#0f3f4c";
const LAND = "#1d4d49";
const LAND_EDGE = "#2b615b";
const MEMBER = "#5fb878";
const MEMBER_HOVER = "#8fd9a3";
const CHOSEN = "#f2c14e";

// 5-point star (Signum Fidei) centered at origin, outer radius 1, inner ~0.382.
const STAR_PATH =
  "M 0,-1 L 0.225,-0.309 L 0.951,-0.309 L 0.363,0.118 L 0.588,0.809 L 0,0.382 L -0.588,0.809 L -0.363,0.118 L -0.951,-0.309 L -0.225,-0.309 Z";

// Where each name sits next to its star, clear of its neighbours.
const LABELS: Record<string, { dx: number; dy: number; anchor: "start" | "middle" | "end" }> = {
  Japan: { dx: 11, dy: 4, anchor: "start" },
  "Hong Kong": { dx: 7, dy: 9, anchor: "start" },
  Philippines: { dx: 17, dy: 0, anchor: "start" },
  Myanmar: { dx: -13, dy: 3, anchor: "end" },
  Thailand: { dx: 21, dy: 1, anchor: "start" },
  Malaysia: { dx: 4, dy: 18, anchor: "middle" },
  Singapore: { dx: -7, dy: 8, anchor: "end" },
};

type Props = {
  globeData: GlobeData;
  selected: string | null;
  hovered: string | null;
  onHover: (country: string | null) => void;
  onToggle: (country: string) => void;
};

// Mouse and touch shortcut for the country buttons beside it, which carry the
// same choice for keyboards and screen readers.
export default function DistrictGlobe({ globeData, selected, hovered, onHover, onToggle }: Props) {
  const { size, countries, stars } = globeData;
  const handlers = (country: string) => ({
    onClick: () => onToggle(country),
    onMouseEnter: () => onHover(country),
    onMouseLeave: () => onHover(null),
    style: { cursor: "pointer" },
  });

  return (
    // The view is cropped to the seven sectors; the rest of the globe spills
    // past the frame and is clipped by the hero.
    <svg
      viewBox={`${size * 0.27} ${size * 0.19} ${size * 0.5} ${size * 0.5}`}
      className="notranslate block w-full h-full overflow-visible select-none"
      aria-hidden="true"
    >
      <circle cx={size / 2} cy={size / 2} r={size / 2 - 6} fill={SEA} />
      {countries
        .filter((c) => !c.leadCountry)
        .map((c) => (
          <path key={c.id} d={c.d} fill={LAND} stroke={LAND_EDGE} strokeWidth={0.4} />
        ))}
      {countries.map((c) => {
        const country = c.leadCountry;
        if (!country) return null;
        return (
          <path
            key={c.id}
            d={c.d}
            className="transition-[fill] duration-200"
            fill={country === selected ? CHOSEN : country === hovered ? MEMBER_HOVER : MEMBER}
            stroke={SEA}
            strokeWidth={0.6}
            {...handlers(country)}
          />
        );
      })}
      {stars.map(({ country, x, y }) => {
        const label = LABELS[country];
        const active = country === selected || country === hovered;
        return (
          <g key={country} transform={`translate(${x} ${y})`} {...handlers(country)}>
            {/* Makes Singapore and Hong Kong easy to hit. */}
            <circle r={9} fill="transparent" />
            <path
              d={STAR_PATH}
              transform={`scale(${active ? 5.5 : 4.2})`}
              fill={country === selected ? CHOSEN : "#fff"}
              stroke="#0b2f39"
              strokeWidth={0.28}
              strokeLinejoin="round"
            />
            {label && (
              <text
                x={label.dx}
                y={label.dy}
                textAnchor={label.anchor}
                className="text-[10px] lg:text-[8px] font-bold"
                fill={country === selected ? CHOSEN : "#fff"}
                stroke="#0b2f39"
                strokeWidth={2.4}
                strokeLinejoin="round"
                paintOrder="stroke"
              >
                {country}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}

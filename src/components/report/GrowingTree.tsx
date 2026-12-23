import s from "./report.module.css";

// A tree that grows with the report: a seed at 0, full grown at 6, and in
// blossom at 7, once the report is sent. Decorative only; the step list beside
// it says the same in words.
const TRUNK = [0, 0.26, 0.44, 0.62, 0.78, 0.9, 1, 1];
const HEIGHT = 104;

const CROWN = [
  { from: 3, x: 0, y: -8, r: 30, fill: "#38994f" },
  { from: 4, x: -30, y: 6, r: 27, fill: "#2f8a45" },
  { from: 4, x: 30, y: 4, r: 27, fill: "#2f8a45" },
  { from: 5, x: -18, y: -28, r: 27, fill: "#46ac5e" },
  { from: 5, x: 20, y: -30, r: 25, fill: "#46ac5e" },
  { from: 6, x: 0, y: -48, r: 23, fill: "#62c278" },
];
const BLOSSOM = [[-34, 2], [-12, -20], [14, -4], [34, -6], [22, -36], [-20, -40], [2, -56], [-4, 8]];

export default function GrowingTree({ stage, className, close }: { stage: number; className?: string; close?: boolean }) {
  const at = Math.max(0, Math.min(stage, 7));
  const shown = (on: boolean) => ({ transform: `scale(${on ? 1 : 0})` });
  return (
    // Up close while the plant is small, for the little picture on phones.
    <svg viewBox={close && at < 3 ? "65 110 90 84" : "0 0 220 200"} className={className} aria-hidden="true">
      <ellipse cx="110" cy="190" rx="92" ry="14" fill="#2d6b3c" />
      <ellipse cx="110" cy="184" rx="26" ry="8" fill="#7a4f2c" />
      <g transform="translate(110 182)">
        {/* Seed */}
        <ellipse cy="-4" rx="6" ry="8" fill="#e0b070" className={s.part} style={shown(at === 0)} />
        <path
          d={`M-3 -${HEIGHT}H3L7 0H-7Z`}
          fill="#9a6b43"
          className={s.part}
          style={{ transform: `scale(${0.55 + TRUNK[at] * 0.45}, ${TRUNK[at]})` }}
        />
        <g className={s.part} style={{ transform: `translateY(${-HEIGHT * TRUNK[at]}px)` }}>
          <g className={s.sway}>
            {/* First leaves, replaced by the crown */}
            <g className={s.part} style={shown(at === 1 || at === 2)}>
              <path d="M0 2C2 -12 14 -18 26 -16C24 -4 14 4 0 2Z" fill="#62c278" />
              <path d="M0 2C-2 -12 -14 -18 -26 -16C-24 -4 -14 4 0 2Z" fill="#46ac5e" />
            </g>
            <g className={s.part} style={shown(at === 2)}>
              <path d="M0 22C2 10 12 4 22 6C20 16 12 24 0 22Z" fill="#46ac5e" />
              <path d="M0 26C-2 14 -12 8 -22 10C-20 20 -12 28 0 26Z" fill="#62c278" />
            </g>
            {CROWN.map((c, i) => (
              <g key={i} transform={`translate(${c.x} ${c.y})`}>
                <circle r={c.r} fill={c.fill} className={s.part} style={shown(at >= c.from)} />
              </g>
            ))}
            {BLOSSOM.map(([x, y], i) => (
              <g key={i} transform={`translate(${x} ${y})`}>
                <circle
                  r="4.5"
                  fill={i % 2 ? "#f2c14e" : "#ffd9e0"}
                  className={s.part}
                  style={{ ...shown(at === 7), transitionDelay: `${500 + i * 90}ms` }}
                />
              </g>
            ))}
          </g>
        </g>
      </g>
    </svg>
  );
}

// Small pictures for the three "How your school takes part" cards, in the same
// flat style as the hero scenes. Decorative only.
import { WHEEL_ACTIONS } from "@/data/wheelActions";

const WHITE = "#f3f7f2";
const FRAME = { viewBox: "0 0 360 200", preserveAspectRatio: "xMidYMid slice", className: "block w-full h-full", "aria-hidden": true } as const;

// A hand about to press the wheel.
export function ChooseArt() {
  const step = 360 / WHEEL_ACTIONS.length;
  return (
    <svg {...FRAME}>
      <rect width="360" height="200" fill="#123a27" />
      <path d="M0 150Q90 112 180 146T360 132V200H0Z" fill="#1b5135" />
      <g transform="translate(180 102)">
        {WHEEL_ACTIONS.map((a, i) => (
          <g key={a.verb} transform={`rotate(${i * step}) translate(0 ${i === 1 ? -9 : 0})`}>
            <path d="M-31 -71A78 78 0 0 1 31 -71L14 -34A37 37 0 0 0 -14 -34Z" fill={a.color} stroke={i === 1 ? WHITE : "none"} strokeWidth={3} strokeLinejoin="round" />
          </g>
        ))}
        <circle r="30" fill={WHITE} />
        <path d="M-9 14C-15 -6 -2 -17 12 -19C13 -3 8 11 -9 14ZM-9 14C-6 4 0 -5 6 -10" fill="#4fb065" stroke="#1a5c2a" strokeWidth={2} strokeLinejoin="round" />
      </g>
      <g transform="translate(238 66) rotate(-18)">
        <path d="M-7 4a7 7 0 0 1 14 0V34L30 40C38 42 40 48 39 55L34 84H2L-20 54C-24 47 -15 41 -9 46L-7 48Z" fill="#e8b98f" stroke="#123a27" strokeWidth={3} strokeLinejoin="round" />
        <path d="M0 82H36L38 104H-2Z" fill={WHITE} />
      </g>
    </svg>
  );
}

// A phone showing the school's post.
export function PostArt() {
  return (
    <svg {...FRAME}>
      <rect width="360" height="200" fill="#0f4a70" />
      <circle cx="70" cy="196" r="92" fill="#13587f" />
      <circle cx="306" cy="20" r="66" fill="#13587f" />
      <g transform="translate(118 16)">
        <rect width="124" height="210" rx="16" fill="#0a1e18" />
        <rect x="6" y="6" width="112" height="198" rx="11" fill={WHITE} />
        <circle cx="21" cy="22" r="8" fill="#1a5c2a" />
        <path d="M35 19H78M35 27H62" stroke="#9fb3a6" strokeWidth={4} strokeLinecap="round" />
        <rect x="6" y="38" width="112" height="88" fill="#bfe3ef" />
        <circle cx="94" cy="58" r="10" fill="#f6b95c" />
        <path d="M6 104Q40 84 70 100T118 94V126H6Z" fill="#4fb065" />
        <path d="M43 116V84H49V116Z" fill="#9a6b43" />
        <circle cx="46" cy="74" r="19" fill="#2f8a45" />
        <circle cx="37" cy="80" r="11" fill="#46ac5e" />
        <path d="M20 146C11 139 14 132 20 137C26 132 29 139 20 146Z" fill="#c2274f" stroke="#c2274f" strokeWidth={2} strokeLinejoin="round" />
        {/* The translate script would split this text and hide it. */}
        <text className="notranslate" x="14" y="166" fontSize="13" fontWeight="700" fill="#1a5c2a">#LEADforEarth</text>
      </g>
      {[[268, 74, 1.5], [292, 112, 1], [84, 70, 1.2]].map(([x, y, k]) => (
        <path key={x} transform={`translate(${x} ${y}) scale(${k})`} d="M0 8C-15 -4 -10 -16 0 -8C10 -16 15 -4 0 8Z" fill="#ff8fa6" />
      ))}
    </svg>
  );
}

// The report form: six sections, all ticked.
export function ReportArt() {
  return (
    <svg {...FRAME}>
      <rect width="360" height="200" fill="#7a3d17" />
      <path d="M0 160Q100 124 200 152T360 140V200H0Z" fill="#8f4b1f" />
      <rect x="112" y="30" width="150" height="190" rx="10" fill="#5c2c0f" transform="rotate(4 187 110)" />
      <g transform="translate(106 22)">
        <rect width="150" height="190" rx="10" fill={WHITE} />
        <rect x="48" y="-9" width="54" height="18" rx="6" fill="#f2c14e" />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <g key={i} transform={`translate(${i % 2 ? 80 : 16} ${28 + Math.floor(i / 2) * 32})`}>
            <circle cx="8" cy="8" r="9" fill="#2d8c3e" />
            <path d="M4 8L7 11.5L12.5 5" fill="none" stroke={WHITE} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
            <path d="M24 4H48M24 13H40" stroke="#b9c6bd" strokeWidth={4} strokeLinecap="round" />
          </g>
        ))}
        <rect x="16" y="126" width="118" height="28" rx="14" fill="#1a5c2a" />
        <path d="M58 140H88M81 134L88 140L81 146" fill="none" stroke={WHITE} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <path d="M284 60L322 44L306 84L298 70Z" fill={WHITE} />
      <path d="M298 70L322 44" stroke="#7a3d17" strokeWidth={2} />
      <path d="M288 92Q272 104 276 122" fill="none" stroke={WHITE} strokeWidth={2.5} strokeDasharray="2 8" strokeLinecap="round" />
    </svg>
  );
}

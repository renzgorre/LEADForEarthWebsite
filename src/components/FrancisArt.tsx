// St. Francis with the birds at sunrise: Laudato Si' takes its name from his
// Canticle of the Creatures. Decorative only; the panel behind it is DAWN.
export const DAWN = "#33234a";

function Bird({ x, y, scale = 1, flip, fill }: { x: number; y: number; scale?: number; flip?: boolean; fill: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})`}>
      <path d="M-14 0C-6 -8 8 -9 14 -3L21 -1L13 2C6 8 -6 7 -14 0Z" fill={fill} />
      <path d="M-13 0L-26 -5L-23 5Z" fill={fill} />
      <path d="M-5 -2C-9 -15 -16 -22 -23 -25C-7 -25 5 -15 6 -2Z" fill="#f3f7f2" />
      <circle cx="10" cy="-3" r="1.4" fill="#2a1b14" />
    </g>
  );
}

export default function FrancisArt() {
  return (
    <svg viewBox="0 0 520 460" preserveAspectRatio="xMidYMax slice" className="block w-full h-full" aria-hidden="true">
      <circle cx="290" cy="300" r="230" fill="#c9603f" opacity="0.22" />
      <circle cx="290" cy="300" r="170" fill="#e58a4a" opacity="0.32" />
      <circle cx="290" cy="300" r="112" fill="#f6b95c" />
      <path d="M0 372Q90 300 210 332T400 306T520 330V460H0Z" fill="#5a3a5c" />
      <path d="M0 412Q130 356 270 384T520 366V460H0Z" fill="#2f5a3f" />

      {/* Olive tree */}
      <path d="M432 408C438 370 428 350 440 318L450 320C444 350 456 372 452 408Z" fill="#6a4227" />
      {[[416, 300, 32], [472, 296, 34], [444, 268, 36], [438, 312, 28]].map(([cx, cy, r], i) => (
        <circle key={cx} cx={cx} cy={cy} r={r} fill={i === 2 ? "#5f9a62" : "#4a8252"} />
      ))}

      {/* Francis: brown habit, hood, rope belt, open arms */}
      <g transform="translate(278 420)">
        <ellipse cy="2" rx="52" ry="7" fill="#000" opacity="0.25" />
        <path d="M-22 -128L-78 -150L-84 -136L-30 -92Z" fill="#6f4529" />
        <path d="M22 -128L76 -164L86 -152L32 -90Z" fill="#6f4529" />
        <path d="M-78 -150L-92 -156L-96 -146L-84 -136Z" fill="#d39a6d" />
        <path d="M76 -164L88 -174L96 -164L86 -152Z" fill="#d39a6d" />
        <path d="M-24 -134Q0 -148 24 -134L30 -84L44 0H-44L-30 -84Z" fill="#85552f" />
        <path d="M-12 -80L-18 0H-6L-4 -80ZM14 -80L22 0H12L6 -80Z" fill="#6f4529" />
        <path d="M-30 -84Q0 -74 30 -84" fill="none" stroke="#efe3c4" strokeWidth={5} />
        <path d="M10 -80V-34M16 -81V-44" stroke="#efe3c4" strokeWidth={3.5} strokeLinecap="round" />
        <path d="M-24 -136Q0 -112 24 -136Q14 -152 0 -152T-24 -136Z" fill="#5c381f" />
        <circle cy="-164" r="19" fill="#d39a6d" />
        <path d="M-19 -166C-20 -190 20 -190 19 -166C12 -176 -12 -176 -19 -166Z" fill="#3a2415" />
        <path d="M-15 -157C-14 -138 14 -138 15 -157C8 -151 -8 -151 -15 -157Z" fill="#3a2415" />
        <path d="M-9 -165q3 -3 6 0M3 -165q3 -3 6 0" fill="none" stroke="#3a2415" strokeWidth={2} strokeLinecap="round" />
      </g>

      <Bird x={184} y={254} fill="#9fdcf5" />
      <Bird x={378} y={232} flip fill="#f2c14e" />
      <Bird x={120} y={150} scale={1.1} fill="#f2c14e" />
      <Bird x={214} y={96} scale={0.85} fill="#ff9d8a" />
      <Bird x={404} y={128} scale={1.05} flip fill="#9fdcf5" />
      {[[60, 424, "#f2c14e"], [104, 436, "#ff9d8a"], [156, 418, "#f3f7f2"], [372, 432, "#f2c14e"], [410, 422, "#f3f7f2"], [486, 430, "#ff9d8a"]].map(([x, y, c]) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <path d="M0 0V14" stroke="#7fd08f" strokeWidth={3} strokeLinecap="round" />
          <circle r="6" fill={String(c)} />
          <circle r="2.2" fill="#7a4d2b" />
        </g>
      ))}
    </svg>
  );
}

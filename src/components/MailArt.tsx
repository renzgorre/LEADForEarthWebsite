// A student posting a letter, for the contact panel. Decorative only.
import { At, Person } from "@/components/HeroScenes";
import s from "./HeroScenes.module.css";

const WHITE = "#f3f7f2";

function Envelope({ x, y, scale, tilt }: { x: number; y: number; scale: number; tilt: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${scale})`}>
      <rect x="-24" y="-16" width="48" height="32" rx="4" fill={WHITE} />
      <path d="M-22 -13L0 5L22 -13" fill="none" stroke="#2d8c3e" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
}

export default function MailArt() {
  return (
    <svg viewBox="0 0 440 260" preserveAspectRatio="xMidYMax slice" className={`${s.scene} block w-full h-full overflow-visible`} aria-hidden="true">
      <path d="M0 176Q110 118 230 158T440 132V260H0Z" fill="#1f5a39" />
      <path d="M0 222Q210 194 440 218V260H0Z" fill="#2f7a46" />
      <path d="M306 92C346 92 356 58 326 46S306 36 300 26" fill="none" stroke={WHITE} strokeWidth={2.5} strokeDasharray="2 9" strokeLinecap="round" opacity="0.7" />
      <Envelope x={296} y={24} scale={0.72} tilt={-14} />
      <Envelope x={334} y={72} scale={0.58} tilt={12} />

      {/* Mailbox */}
      <g transform="translate(262 220)">
        <ellipse cy="2" rx="38" ry="6" fill="#000" opacity="0.25" />
        <rect x="-6" y="-70" width="12" height="72" fill="#9a6b43" />
        <path d="M-34 -66V-96A22 22 0 0 1 -12 -118H26A22 22 0 0 1 48 -96V-66Z" fill="#c2413a" />
        <path d="M-34 -66V-96A22 22 0 0 1 10 -96V-66Z" fill="#94302b" />
        <path d="M-26 -88H2" stroke="#4d1512" strokeWidth={6} strokeLinecap="round" />
        <path d="M34 -92V-128H50V-116H34" fill="#f2c14e" stroke="#f2c14e" strokeWidth={4} strokeLinejoin="round" />
      </g>

      <At x={176} y={221} scale={1.25}>
        <Person
          shirt="#f2c14e"
          pants="#6f93ad"
          longHair
          arms={["M0 -62L16 -58L32 -66", "M0 -62L-8 -48L-6 -36"]}
          armClass={s.arm}
          held={<Envelope x={38} y={-70} scale={0.55} tilt={-6} />}
        />
      </At>
      {[[44, 232], [84, 242], [356, 234], [398, 244]].map(([x, y], i) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <path d="M0 0V12" stroke="#7fd08f" strokeWidth={3} strokeLinecap="round" />
          <circle r="5.5" fill={i % 2 ? "#ff9d8a" : "#f2c14e"} />
        </g>
      ))}
    </svg>
  );
}

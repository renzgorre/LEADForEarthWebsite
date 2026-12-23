// Pictures for the About section, in the same flat style as the hero scenes.
// Decorative only.
import { STAR } from "@/components/HeroBackdrop";
import { Pine } from "@/components/HeroPlaces";
import { At, Person } from "@/components/HeroScenes";
import s from "./HeroScenes.module.css";

const WHITE = "#f3f7f2";
const GROUND = 350;

// The first EcoCamp: students around a fire, under a star for each sector.
export function CampArt() {
  const reach: [string, string] = ["M0 -62L15 -50L30 -52", "M0 -62L13 -45L28 -45"];
  return (
    <svg viewBox="0 0 560 430" preserveAspectRatio="xMidYMax slice" className={`${s.scene} block w-full h-full`} aria-hidden="true">
      <rect width="560" height="430" fill="#0d2b3a" />
      <path d="M0 190Q140 130 280 180T560 150V430H0Z" fill="#123c46" />
      {[[70, 60, 1], [150, 104, 0.7], [226, 48, 0.8], [300, 92, 1.1], [382, 44, 0.8], [448, 100, 0.7], [510, 54, 1]].map(([x, y, k]) => (
        <path key={x} d={STAR} transform={`translate(${x} ${y}) scale(${k})`} fill="#f4e7b0" />
      ))}
      {[18, 66, 112, 160, 400, 446, 496, 544].map((x, i) => (
        <Pine key={x} x={x} y={330} h={[170, 130, 150, 104, 110, 156, 128, 176][i]} fill={i % 2 ? "#14463f" : "#0f3a36"} />
      ))}
      <path d="M0 326Q280 304 560 326V430H0Z" fill="#1c4a33" />
      <circle cx="280" cy="330" r="150" fill="#ffb84d" opacity="0.09" />
      <circle cx="280" cy="330" r="96" fill="#ffb84d" opacity="0.12" />

      {/* Tents */}
      <path d="M34 340L98 246L162 340Z" fill="#d9862f" />
      <path d="M98 246L162 340H186L112 246Z" fill="#a85f1c" />
      <path d="M98 270L78 340H118Z" fill="#4a2a10" />
      <path d="M404 340L462 256L520 340Z" fill="#4f8f7a" />
      <path d="M462 256L404 340H384L450 256Z" fill="#35695a" />
      <path d="M462 278L444 340H480Z" fill="#17332b" />

      <At x={178} y={GROUND + 6} scale={1.15}><Person shirt="#f2c14e" longHair arms={reach} /></At>
      <At x={224} y={GROUND - 8}><Person shirt={WHITE} skin="#a86f48" pants="#6f93ad" arms={reach} /></At>
      <At x={338} y={GROUND - 8} flip><Person shirt="#9fdcf5" skin="#e8b98f" longHair arms={reach} /></At>
      <At x={386} y={GROUND + 6} scale={1.15} flip><Person shirt="#4fb065" pants="#6f93ad" arms={reach} /></At>

      <g transform={`translate(281 ${GROUND + 14})`}>
        <ellipse cy="2" rx="44" ry="8" fill="#000" opacity="0.25" />
        <g className={s.flicker}>
          <path d="M0 -4C-30 -6 -26 -36 -12 -50C-12 -40 -6 -38 -4 -42C-6 -58 2 -72 12 -80C8 -62 28 -48 26 -26C25 -12 14 -4 0 -4Z" fill="#ef7b2e" />
          <path d="M1 -5C-14 -6 -13 -22 -4 -32C-3 -26 2 -26 4 -40C14 -32 18 -10 1 -5Z" fill="#ffd166" />
        </g>
        <path d="M-32 2L30 -9M32 2L-30 -9" stroke="#7a4d2b" strokeWidth={9} strokeLinecap="round" />
      </g>
    </svg>
  );
}

// Mission: one banner, carried together.
export function BannerArt() {
  return (
    <svg viewBox="0 0 200 130" className="h-[130px] w-auto" aria-hidden="true">
      <path d="M38 126V22M162 126V22" stroke="#cdb98c" strokeWidth={6} strokeLinecap="round" />
      <path d="M38 26Q100 44 162 26V80Q100 98 38 80Z" fill={WHITE} />
      <path d="M88 76C74 50 90 40 114 36C118 58 110 74 88 76ZM88 76C92 64 98 54 106 48" fill="#4fb065" stroke="#1a5c2a" strokeWidth={3} strokeLinejoin="round" />
      <circle cx="38" cy="18" r="6" fill="#f2c14e" />
      <circle cx="162" cy="18" r="6" fill="#f2c14e" />
    </svg>
  );
}

// Vision: the sun coming up over a green horizon.
export function HorizonArt() {
  return (
    <svg viewBox="0 0 200 130" className="h-[130px] w-auto" aria-hidden="true">
      {[-66, -44, -22, 0, 22, 44, 66].map((a) => (
        <path key={a} d="M100 26V11" transform={`rotate(${a} 100 82)`} stroke="#f2c14e" strokeWidth={6} strokeLinecap="round" />
      ))}
      <circle cx="100" cy="82" r="42" fill="#f6b95c" />
      <path d="M4 126C30 84 72 78 104 98C130 78 172 84 196 126Z" fill="#4fb065" />
      <path d="M4 126C50 104 90 106 116 118C146 106 176 112 196 126Z" fill="#2f8a45" />
    </svg>
  );
}

function Medallion({ fill, children }: { fill: string; children: React.ReactNode }) {
  return (
    <svg viewBox="-50 -50 100 100" width={96} height={96} aria-hidden="true">
      <circle r="50" fill={fill} />
      {children}
    </svg>
  );
}

// The Lasallian star, sign of faith.
export function FaithArt() {
  return (
    <Medallion fill="#1d4e89">
      {[0, 72, 144, 216, 288].map((a) => <path key={a} transform={`rotate(${a + 36})`} d="M0 -24V-36" stroke="#9fdcf5" strokeWidth={4} strokeLinecap="round" />)}
      <path d={STAR} transform="scale(2.9)" fill="#f2c14e" />
    </Medallion>
  );
}

// A hand giving a seedling.
export function ServiceArt() {
  return (
    <Medallion fill="#a34a12">
      <path d="M0 8V-14" stroke="#7fd08f" strokeWidth={4} strokeLinecap="round" />
      <path d="M0 -8C3 -24 14 -30 26 -29C25 -15 15 -7 0 -8ZM0 -3C-3 -17 -13 -22 -24 -21C-23 -9 -13 -2 0 -3Z" fill="#7fd08f" />
      <path d="M-14 12Q0 -2 14 12Z" fill="#5c2c0f" />
      <path d="M-34 14C-30 8 -24 10 -20 13H18C26 13 30 8 34 11C37 14 34 19 30 22L16 31H-14L-34 26Z" fill="#e8b98f" />
    </Medallion>
  );
}

// People side by side, arms linked.
export function CommunionArt() {
  return (
    <Medallion fill="#6a3a8a">
      {[[-24, "#d39a6d", "#f2c14e"], [24, "#e8b98f", "#9fdcf5"], [0, "#a86f48", WHITE]].map(([x, skin, shirt]) => (
        <g key={x} transform={`translate(${x} ${x === 0 ? 2 : -1})`}>
          <path d="M-13 28V8A13 13 0 0 1 13 8V28Z" fill={String(shirt)} stroke="#6a3a8a" strokeWidth={3} />
          <circle cy="-14" r="10" fill={String(skin)} />
          <path d="M-10 -13C-11 -28 11 -28 10 -13C5 -18 -4 -19 -10 -13Z" fill="#2a1b14" />
        </g>
      ))}
    </Medallion>
  );
}

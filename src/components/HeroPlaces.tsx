// The place behind each hero scene: a sky, a landscape and the ground people
// stand on. Decorative only. Colors stay dark wherever white text sits on top.
//
// Landscapes are drawn at a fixed scale on a 2640 x 460 canvas (x from -600 to
// 2040) centered on the page, so 0..1440 is a typical laptop and phones see
// roughly 525..915. The headline column covers x 176..651 down to y = 275 and
// the wheel covers x 826..1226, so landmarks go around x = 60, 750 and 1340.
import { useId } from "react";
import type { SceneName } from "@/data/wheelActions";
import s from "./HeroScenes.module.css";

const LEFT = -600;
const RIGHT = 2040;
const HORIZON = 300;

const every = (step: number, from = LEFT, to = RIGHT) =>
  Array.from({ length: Math.ceil((to - from) / step) }, (_, i) => from + i * step);
// Repeatable variety, so server and browser draw the same thing.
const vary = (i: number, amount: number) => ((i * 7 + ((i * i) % 5) * 3) % 11) * (amount / 10);

// A ridge that rolls across the whole canvas.
function Ridge({ y, height, step, fill, offset = 0 }: { y: number; height: number; step: number; fill: string; offset?: number }) {
  const points = every(step, LEFT - step + offset, RIGHT + step * 2);
  const d = points.map((x, i) => (i === 0 ? `M${x} ${y}` : `Q${x - step / 2} ${y - height - vary(i, height)} ${x} ${y}`)).join("");
  return <path d={`${d}V470H${LEFT - step + offset}Z`} fill={fill} />;
}

function Peaks({ y, height, step, fill, shadow }: { y: number; height: number; step: number; fill: string; shadow?: string }) {
  return (
    <g>
      {every(step).map((x, i) => {
        const h = height * 0.6 + vary(i, height * 0.4);
        const w = step * 0.95;
        return (
          <g key={x} transform={`translate(${x} ${y})`}>
            <path d={`M${-w} 0L0 ${-h}L${w} 0Z`} fill={fill} />
            {/* The side facing away from the light */}
            {shadow && <path d={`M0 ${-h}L${w} 0H${w * 0.25}L${-w * 0.04} ${-h * 0.5}Z`} fill={shadow} />}
          </g>
        );
      })}
    </g>
  );
}

export function Pine({ x, y, h, fill }: { x: number; y: number; h: number; fill: string }) {
  return (
    <path
      transform={`translate(${x} ${y}) scale(${h / 100})`}
      d="M-4 0V-14H-30L-10 -42H-22L-6 -68H-14L0 -100L14 -68H6L22 -42H10L30 -14H4V0Z"
      fill={fill}
    />
  );
}

function Palm({ x, y, scale = 1, flip, trunk, leaf }: { x: number; y: number; scale?: number; flip?: boolean; trunk: string; leaf: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})`}>
      <path d="M-6 0C-2 -50 6 -100 26 -138L32 -135C16 -98 10 -50 8 0Z" fill={trunk} />
      <g transform="translate(29 -137)">
        <g className={s.sway} fill={leaf}>
          <path d="M0 0C-18 -26 -48 -26 -66 -4C-44 -14 -22 -10 0 4Z" />
          <path d="M0 0C-24 -8 -46 10 -50 36C-36 14 -18 8 2 6Z" />
          <path d="M0 0C-6 -30 -26 -46 -46 -44C-26 -36 -12 -20 -2 4Z" />
          <path d="M0 0C16 -28 46 -30 66 -10C44 -18 22 -12 0 4Z" />
          <path d="M0 0C24 -8 48 8 54 32C38 14 18 8 -2 6Z" />
          <path d="M0 0C4 -30 22 -48 42 -48C24 -38 10 -20 2 4Z" />
        </g>
      </g>
    </g>
  );
}

function Cloud({ x, y, scale, opacity }: { x: number; y: number; scale: number; opacity: number }) {
  return (
    <path
      transform={`translate(${x} ${y}) scale(${scale})`}
      d="M-60 20C-86 18 -82 -14 -54 -12C-50 -44 -4 -50 8 -22C36 -34 64 -6 50 20Z"
      fill="#ffffff"
      opacity={opacity}
    />
  );
}

function Water({ fill, line }: { fill: string; line: string }) {
  return (
    <g>
      <path d={`M${LEFT} ${HORIZON}H${RIGHT}V470H${LEFT}Z`} fill={fill} />
      {every(110).map((x, i) => (
        <path key={x} d={`M${x + vary(i, 60)} ${HORIZON + 16 + vary(i, 80)}q12 -5 24 0t24 0`} fill="none" stroke={line} strokeWidth={2} strokeLinecap="round" opacity="0.45" />
      ))}
    </g>
  );
}

// Light from the sun or moon breaking up on the water below it.
function Glitter({ x, color }: { x: number; color: string }) {
  return (
    <g stroke={color} strokeWidth={4} strokeLinecap="round" opacity="0.55">
      {[34, 24, 38, 18, 28, 12].map((w, i) => (
        <path key={i} d={`M${x - w + (i % 2) * 8} ${HORIZON + 10 + i * 14}h${w * 2}`} />
      ))}
    </g>
  );
}

// Plant: a pine forest with garden rows at its edge.
function Forest() {
  return (
    <>
      <circle cx="752" cy="244" r="38" fill="#cfe8a8" opacity="0.75" />
      <Ridge y={300} height={90} step={420} fill="#1b4a31" />
      {every(46).map((x, i) => <Pine key={x} x={x} y={338} h={62 + vary(i, 34)} fill="#173f2a" />)}
      <Ridge y={345} height={22} step={330} offset={90} fill="#143824" />
      {every(74, -580).map((x, i) => <Pine key={x} x={x + vary(i, 30)} y={384} h={84 + vary(i, 46)} fill="#0f2e1d" />)}
      <path d={`M${LEFT} 376H${RIGHT}V470H${LEFT}Z`} fill="#0f2e1d" />
      {[384, 393, 402].map((y) => <path key={y} d={`M${LEFT} ${y}H${RIGHT}`} stroke="#4c8a4a" strokeWidth={3} strokeDasharray="3 13" strokeLinecap="round" opacity="0.6" />)}
    </>
  );
}

function Karst({ x, scale, fill, moss }: { x: number; scale: number; fill: string; moss: string }) {
  return (
    <g transform={`translate(${x} ${HORIZON + 4}) scale(${scale})`}>
      <path d="M-70 0C-66 -40 -62 -92 -40 -112C-26 -124 -14 -108 -10 -92C-4 -128 14 -160 34 -150C54 -140 58 -70 72 0Z" fill={fill} />
      <path d="M-63 -52C-58 -86 -50 -108 -36 -114C-24 -118 -14 -106 -10 -92C-20 -98 -28 -84 -36 -88C-46 -92 -52 -66 -63 -52ZM-10 -92C-4 -130 14 -160 34 -150C48 -142 54 -110 59 -76C50 -96 44 -112 34 -106C22 -98 14 -118 6 -106C0 -98 -4 -84 -10 -92Z" fill={moss} />
    </g>
  );
}

// Protect: a moonlit lagoon between limestone islands.
function Lagoon() {
  return (
    <>
      <path d="M752 214A24 24 0 1 0 776 238A19 19 0 0 1 752 214Z" fill="#eef4dc" />
      {[[-420, 1.2], [-190, 0.8], [560, 0.45], [850, 0.6], [1130, 0.7], [1620, 0.9], [1860, 1.2]].map(([x, k]) => (
        <Karst key={x} x={x} scale={k} fill="#164052" moss="#1d5650" />
      ))}
      <Water fill="#0f4a5c" line="#8fd3d6" />
      <Glitter x={752} color="#dcebc8" />
      <Karst x={50} scale={1.25} fill="#1f4d5a" moss="#2c7560" />
      <path d="M66 -146C64 -100 68 -60 62 6H76C79 -60 73 -100 75 -152Z" transform="translate(0 298)" fill="#c9ecef" opacity="0.75" />
      <Karst x={1350} scale={1.35} fill="#1f4d5a" moss="#2c7560" />
      {/* Reeds along the bank */}
      {every(17).map((x, i) => (
        <path key={x} d={`M${x} 416q${(i % 3) * 4 - 4} -20 ${(i % 3) * 7 - 7} ${-24 - vary(i, 20)}`} fill="none" stroke="#1c5a4a" strokeWidth={3.5} strokeLinecap="round" />
      ))}
    </>
  );
}

function Turbine({ x, y, scale }: { x: number; y: number; scale: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} fill="#b9d8ea">
      <path d="M-4 0L-2 -150H2L4 0Z" />
      <g transform="translate(0 -150)">
        <g className={s.spin}>
          {[0, 120, 240].map((a) => <path key={a} transform={`rotate(${a})`} d="M-3 0C-7 -20 -3 -50 0 -62C3 -50 4 -20 3 0Z" />)}
        </g>
      </g>
    </g>
  );
}

// Save: a wind farm below the mountains.
function Highlands() {
  return (
    <>
      {[[-440, 70, 1.1], [-60, 120, 0.9], [745, 215, 0.6], [1370, 90, 1.1], [1780, 130, 1.3]].map(([x, y, k]) => <Cloud key={x} x={x} y={y} scale={k} opacity={0.16} />)}
      <Peaks y={345} height={170} step={230} fill="#17496b" shadow="#113c5a" />
      <Peaks y={365} height={95} step={150} fill="#123b58" />
      <Ridge y={365} height={24} step={360} fill="#0f4a56" />
      {[[-430, 0.9], [-250, 0.7], [-60, 0.85], [60, 1.05], [752, 0.75], [1290, 0.75], [1385, 1.1], [1570, 0.8], [1800, 1]].map(([x, k]) => <Turbine key={x} x={x} y={366} scale={k} />)}
      <Ridge y={398} height={16} step={480} offset={120} fill="#0d3f48" />
    </>
  );
}

function Boat({ x, y, scale }: { x: number; y: number; scale: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d="M-34 -8H36L24 6H-24Z" fill="#3d2416" />
      <path d="M0 -12V-74L34 -14Z" fill="#f0c98a" />
      <path d="M-5 -12V-62L-28 -14Z" fill="#d98a52" />
    </g>
  );
}

// Clean: a beach at sunset.
function Beach() {
  return (
    <>
      <circle cx="752" cy={HORIZON - 14} r="70" fill="#f2a54a" opacity="0.18" />
      <circle cx="752" cy={HORIZON - 14} r="46" fill="#f6b95c" />
      <Ridge y={HORIZON + 2} height={34} step={520} fill="#4a3a35" />
      <Water fill="#1d4f58" line="#f0c98a" />
      <Glitter x={752} color="#f6b95c" />
      <Boat x={-330} y={330} scale={1} />
      <Boat x={1320} y={334} scale={0.9} />
      <Boat x={1700} y={326} scale={0.7} />
      {/* Surf, then sand */}
      <path d={`M${LEFT} 386${every(120).map(() => "q30 -12 60 0t60 0").join("")}V470H${LEFT}Z`} fill="#dbe9df" opacity="0.7" />
      <path d={`M${LEFT} 393${every(120).map(() => "q30 -12 60 0t60 0").join("")}V470H${LEFT}Z`} fill={PLACES.clean.ground} />
      {[[-470, 1.2, 0], [-120, 1.05, 1], [30, 1.35, 0], [110, 1, 1], [1395, 1.35, 1], [1600, 1.1, 0], [1880, 1.3, 1]].map(([x, k, flip]) => (
        <Palm key={x} x={x} y={424} scale={k} flip={!!flip} trunk="#3a2415" leaf="#23452c" />
      ))}
    </>
  );
}

// Reuse: a row of shophouses with awnings, strung with bunting.
function MarketStreet() {
  const walls = ["#4b2c23", "#5a3324", "#43302c", "#61391f"];
  const cloth = ["#c8643a", "#d9a441", "#4f8f7a"];
  return (
    <>
      {every(64).map((x, i) => <rect key={x} x={x} y={270 - vary(i, 44)} width="66" height="200" fill="#38211f" />)}
      {every(120).map((x, i) => {
        const top = 306 - vary(i, 26);
        return (
          <g key={x}>
            <rect x={x} y={top} width="120" height={470 - top} fill={walls[i % 4]} />
            <path d={i % 2 ? `M${x - 4} ${top}h128v-8h-128Z` : `M${x - 4} ${top}L${x + 60} ${top - 28}L${x + 124} ${top}Z`} fill="#2c1916" />
            {[22, 74].map((dx) => <rect key={dx} x={x + dx} y={top + 14} width="24" height="28" rx="2" fill={(i + dx) % 3 ? "#e8a951" : "#2c1916"} opacity="0.7" />)}
            <rect x={x + 14} y="372" width="92" height="50" fill="#2c1916" />
            {[0, 1, 2, 3, 4, 5].map((n) => <path key={n} d={`M${x + 6 + n * 18} 356h18v14a9 7 0 0 1 -18 0Z`} fill={n % 2 ? "#d8c3a0" : cloth[i % 3]} opacity="0.85" />)}
          </g>
        );
      })}
      {every(240).map((x) => (
        <g key={x}>
          <path d={`M${x} 292Q${x + 120} 336 ${x + 240} 292`} fill="none" stroke="#e6cfa8" strokeWidth={1.5} opacity="0.7" />
          {[1, 2, 3, 4, 5, 6, 7].map((n) => {
            const t = n / 8;
            return <path key={n} transform={`translate(${x + 240 * t} ${292 + 88 * t * (1 - t)})`} d="M-8 0H8L0 15Z" fill={cloth[n % 3]} />;
          })}
        </g>
      ))}
    </>
  );
}

function StiltHouse({ x, scale }: { x: number; scale: number }) {
  return (
    <g transform={`translate(${x} 414) scale(${scale})`}>
      <path d="M-44 0V-34M-16 0V-34M16 0V-34M44 0V-34" stroke="#2b1418" strokeWidth={6} />
      <rect x="-52" y="-84" width="104" height="52" fill="#6a3a2e" />
      <path d="M-52 -66H52M-52 -50H52" stroke="#54291f" strokeWidth={2} />
      <path d="M-72 -78L-34 -126H34L72 -78Z" fill="#8a5a35" />
      <path d="M-52 -90L-30 -122M-22 -80L-12 -124M22 -80L12 -124M52 -90L30 -122" stroke="#6a4227" strokeWidth={2} />
      <rect x="-36" y="-72" width="26" height="24" fill="#ffcf70" />
      <rect x="12" y="-72" width="22" height="40" fill="#ffcf70" opacity="0.85" />
    </g>
  );
}

// Share: a village at dusk, lit by lanterns.
function Village() {
  return (
    <>
      <Ridge y={330} height={80} step={460} fill="#43202f" />
      <Ridge y={362} height={34} step={300} offset={70} fill="#351a26" />
      {[[-500, 1, 0], [-20, 1.15, 0], [660, 0.7, 1], [830, 0.75, 0], [1430, 1.25, 1], [1660, 1, 0]].map(([x, k, flip]) => (
        <Palm key={x} x={x} y={414} scale={k} flip={!!flip} trunk="#2b1418" leaf="#2f3b2a" />
      ))}
      {[[-390, 1], [-170, 0.85], [84, 1.05], [752, 0.8], [1000, 0.7], [1330, 1.1], [1560, 0.9], [1800, 1.05]].map(([x, k]) => <StiltHouse key={x} x={x} scale={k} />)}
      {every(260, -560).map((x) => (
        <g key={x}>
          <path d={`M${x} 280Q${x + 130} 322 ${x + 260} 280`} fill="none" stroke="#f0c9a0" strokeWidth={1.5} opacity="0.5" />
          {[1, 2, 3, 4].map((n) => {
            const t = n / 5;
            return (
              <g key={n} transform={`translate(${x + 260 * t} ${280 + 84 * t * (1 - t)})`}>
                <circle cy="9" r="16" fill="#ffb84d" opacity="0.16" />
                <ellipse cy="9" rx="7" ry="8.5" fill={n % 2 ? "#ffb84d" : "#ff7f6b"} />
              </g>
            );
          })}
        </g>
      ))}
    </>
  );
}

// Empower: a city at night, with stage lights sweeping the sky.
function City() {
  const beam = useId();
  const windows = (x: number, top: number, w: number, i: number) =>
    [0, 1, 2, 3, 4].flatMap((row) =>
      [0, 1, 2].map((col) =>
        (i + row * 2 + col * 3) % 4 === 0 ? <rect key={`${row}-${col}`} x={x + 10 + (col * (w - 20)) / 3} y={top + 14 + row * 20} width="9" height="10" fill="#f2c96b" opacity="0.65" /> : null,
      ),
    );
  return (
    <>
      <linearGradient id={beam} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0.1" stopColor="#c9a8ff" stopOpacity="0" />
        <stop offset="1" stopColor="#c9a8ff" />
      </linearGradient>
      {[[60, -12], [752, 8], [1345, 14], [-420, 10], [1760, -10]].map(([x, tilt]) => (
        <g key={x} transform={`translate(${x} 400) rotate(${tilt})`}>
          <path className={s.beam} d="M-6 0L-50 -380H50L6 0Z" fill={`url(#${beam})`} />
        </g>
      ))}
      {every(58).map((x, i) => <rect key={x} x={x} y={284 - vary(i, 70)} width="50" height="200" fill="#2a2048" />)}
      {every(92, -590).map((x, i) => {
        // Lower behind the hero's own buttons, taller around them.
        const top = (x > 100 && x < 660 ? 322 : 268) - vary(i, 44);
        return (
          <g key={x}>
            <rect x={x} y={top} width="78" height={470 - top} fill="#1d1636" />
            {i % 3 === 0 && <path d={`M${x + 39} ${top}v-26`} stroke="#1d1636" strokeWidth={4} />}
            {windows(x, top, 78, i)}
          </g>
        );
      })}
      {/* A crowd in front of the stage */}
      {every(27).map((x, i) => <path key={x} d={`M${x - 13} 424V${404 - vary(i, 10)}a13 13 0 0 1 26 0V424Z`} fill="#130e26" />)}
    </>
  );
}

const PLACES: Record<SceneName, { sky: string; ground: string; stars?: boolean; Landscape: () => React.ReactNode }> = {
  plant: { sky: "#081a14, #113726 50%, #2b6a45", ground: "#1c3a20", stars: true, Landscape: Forest },
  protect: { sky: "#06121f, #0c2c42 50%, #1a5a6c", ground: "#123a36", stars: true, Landscape: Lagoon },
  save: { sky: "#081a34, #0c3054 50%, #2a6f94", ground: "#12454a", Landscape: Highlands },
  clean: { sky: "#1b1a38, #4b2a48 42%, #9a4a35 72%, #b8672f", ground: "#6b4f2c", Landscape: Beach },
  reuse: { sky: "#1f1420, #4a2424 50%, #97491f", ground: "#3b2822", Landscape: MarketStreet },
  share: { sky: "#170d22, #42193a 50%, #93344a", ground: "#3d2126", stars: true, Landscape: Village },
  empower: { sky: "#0b0a1f, #251a4c 50%, #583488", ground: "#241a40", stars: true, Landscape: City },
};

export const groundOf = (name: SceneName) => PLACES[name].ground;
export const hasStars = (name: SceneName) => !!PLACES[name].stars;

export function Sky({ name }: { name: SceneName }) {
  return <div className="absolute inset-0" style={{ background: `linear-gradient(${PLACES[name].sky})` }} />;
}

// Sits on the bottom edge of its positioned parent.
export function Landscape({ name }: { name: SceneName }) {
  const { Landscape: Drawing, ground } = PLACES[name];
  return (
    <svg
      viewBox="-600 0 2640 460"
      preserveAspectRatio="xMidYMax slice"
      className={`${s.place} absolute bottom-0 left-1/2 -translate-x-1/2 h-[460px] max-w-none`}
      style={{ width: "max(2640px, 100%)" }}
    >
      <Drawing />
      <path d={`M${LEFT} 414Q720 402 ${RIGHT} 414V470H${LEFT}Z`} fill={ground} />
    </svg>
  );
}

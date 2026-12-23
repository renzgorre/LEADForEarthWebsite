// One small animated illustration per wheel action. Decorative: the parent hides
// it from assistive tech. Drawn on a 640 x 260 canvas with the ground at y = 208;
// phones crop the sides, so the action stays between x = 110 and x = 530. On
// wide screens the hero buttons sit above the left half: keep anything left of
// x = 390 below y = 62.
import type { SceneName } from "@/data/wheelActions";
import { groundOf } from "@/components/HeroPlaces";
import s from "./HeroScenes.module.css";

const GROUND = 208;
const SKIN = ["#d39a6d", "#a86f48", "#e8b98f"];
const HAIR = "#2a1b14";
const WHITE = "#f3f7f2";
const GREEN = "#4fb065";
const KHAKI = "#cdb98c";
const NAVY = "#6f93ad";
const WOOD = "#9a6b43";
const YELLOW = "#f2c14e";
const WATER = "#9fdcf5";

const delay = (seconds: number) => ({ animationDelay: `${seconds}s` });

// A person about 92 units tall, feet at (0, 0), facing right. `arms` are paths
// from the shoulder at (0, -62); the first can move on its own.
export function Person({
  skin = SKIN[0],
  shirt = WHITE,
  pants = KHAKI,
  longHair,
  arms,
  armClass,
  held,
}: {
  skin?: string;
  shirt?: string;
  pants?: string;
  longHair?: boolean;
  arms: [string, string];
  armClass?: string;
  held?: React.ReactNode; // moves with the first arm
}) {
  const arm = (d: string) => <path d={d} fill="none" stroke={skin} strokeWidth={6.5} strokeLinecap="round" strokeLinejoin="round" />;
  return (
    <g>
      <ellipse cx="0" cy="1" rx="19" ry="3.5" fill="#000" opacity="0.25" />
      {arm(arms[1])}
      <path d="M-1 -38L-8 -2M1 -38L8 -2" stroke={pants} strokeWidth={9} strokeLinecap="round" />
      <path d="M-9 0h5M7 0h6" stroke={HAIR} strokeWidth={5} strokeLinecap="round" />
      {longHair && <path d="M-10 -84Q-14 -66 -8 -62H4V-84Z" fill={HAIR} />}
      <rect x="-10.5" y="-69" width="21" height="35" rx="8" fill={shirt} />
      <circle cx="0" cy="-81" r="10" fill={skin} />
      <path d="M-10.5 -79C-12 -94 9 -97 10.5 -84C3 -83 -3 -86 -5 -87C-6 -83 -8 -80 -10.5 -79Z" fill={HAIR} />
      <g className={armClass}>
        {held}
        {arm(arms[0])}
      </g>
    </g>
  );
}

export function At({ x, y = GROUND, scale = 1, flip, children }: { x: number; y?: number; scale?: number; flip?: boolean; children: React.ReactNode }) {
  return <g transform={`translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})`}>{children}</g>;
}

const LEAF = "M0 0C2 -10 10 -14 18 -13C17 -5 10 1 0 0Z";

function Plant() {
  const canopy = [
    [-34, -112, 30, "#2f8a45"],
    [36, -116, 31, "#2f8a45"],
    [0, -104, 32, "#38994f"],
    [-18, -142, 31, "#46ac5e"],
    [22, -146, 29, "#46ac5e"],
    [2, -164, 23, "#62c278"],
  ] as const;
  return (
    <>
      <At x={456}>
        <g className={s.sway}>
          <g className={s.growUp}>
            <path d="M-9 2C-5 -30 -6 -60 -5 -112H6C6 -60 6 -30 11 2Z" fill={WOOD} />
            <path d="M0 -66L-28 -100M1 -78L30 -106" stroke={WOOD} strokeWidth={6} strokeLinecap="round" />
          </g>
          {canopy.map(([cx, cy, r, fill], i) => (
            <circle key={i} className={s.pop} style={delay(0.7 + i * 0.13)} cx={cx} cy={cy} r={r} fill={fill} />
          ))}
          {[[-30, -118], [28, -128], [2, -150], [-8, -108]].map(([cx, cy], i) => (
            <circle key={i} className={s.pop} style={delay(1.6 + i * 0.12)} cx={cx} cy={cy} r={4.5} fill={YELLOW} />
          ))}
        </g>
      </At>
      <At x={362}>
        <g className={s.walkIn}>
          <Person
            shirt={WHITE}
            longHair
            arms={["M0 -62L14 -50L30 -54", "M0 -62L8 -48L26 -50"]}
            armClass={s.arm}
            held={
              <g>
                <path d="M28 -58h20l-2 20H30Z" fill={YELLOW} />
                <path d="M47 -44L62 -56" stroke={YELLOW} strokeWidth={4} strokeLinecap="round" />
                <path d="M30 -58C30 -70 46 -70 46 -58" fill="none" stroke={YELLOW} strokeWidth={3} />
              </g>
            }
          />
          {[0, 0.35, 0.7].map((t, i) => (
            <circle key={t} className={s.drop} style={delay(0.8 + t)} cx={64 + i * 3} cy={-50} r={2.4} fill={WATER} />
          ))}
        </g>
      </At>
      {[210, 254, 300].map((x, i) => (
        <At key={x} x={x}>
          <g className={s.growUp} style={delay(0.3 + i * 0.2)}>
            <path d="M0 0V-20" stroke={GREEN} strokeWidth={3} strokeLinecap="round" />
            <path d={LEAF} transform="translate(0 -12)" fill={GREEN} />
            <path d={LEAF} transform="translate(0 -16) scale(-1 1)" fill="#62c278" />
          </g>
        </At>
      ))}
    </>
  );
}

function Bird({ fill }: { fill: string }) {
  return (
    <g>
      <path d="M-14 0C-6 -7 8 -8 14 -2L20 -1L13 2C6 7 -6 6 -14 0Z" fill={fill} />
      <path d="M-14 0L-24 -5L-22 4Z" fill={fill} />
      <circle cx="10" cy="-2" r="1.3" fill={HAIR} />
      <path className={s.flap} d="M-5 -2C-8 -14 -14 -20 -20 -22C-6 -22 4 -14 6 -2Z" fill={WHITE} />
    </g>
  );
}

function Turtle() {
  return (
    <g>
      <path d="M-17 -3L-24 1M14 -3L20 1M-6 -3L-9 1M6 -3L9 1" stroke="#8fcf7f" strokeWidth={5} strokeLinecap="round" />
      <ellipse cx="25" cy="-9" rx="7.5" ry="5.5" fill="#8fcf7f" />
      <circle cx="27.5" cy="-10.5" r="1.2" fill={HAIR} />
      <path d="M-20 -3C-18 -23 16 -23 19 -3Z" fill="#c98f3d" />
      <path d="M-9 -4L-6 -17M4 -4L4 -18M-15 -10H16" stroke="#8f6126" strokeWidth={2} />
    </g>
  );
}

function Protect() {
  return (
    <>
      <At x={250}>
        <g className={s.walkIn}>
          <Person
            shirt={GREEN}
            skin={SKIN[1]}
            arms={["M0 -62L15 -62L13 -79", "M0 -62L18 -64L17 -78"]}
            held={<path d="M11 -86h12v8H11ZM24 -87h5v10h-5Z" fill={WHITE} />}
          />
          <path d="M-13 -87C-10 -97 9 -98 12 -88L18 -86H-12Z" fill={YELLOW} />
        </g>
      </At>
      <At x={474} y={66}>
        <g className={s.fly}><Bird fill={YELLOW} /></g>
      </At>
      <At x={420} y={112} scale={0.75}>
        <g className={s.fly} style={delay(-2.5)}><Bird fill={WATER} /></g>
      </At>
      <At x={350} scale={1.25}>
        <g className={s.crawl}><Turtle /></g>
      </At>
      {[410, 446, 478].map((x, i) => (
        <At key={x} x={x} scale={0.5}>
          <g className={s.crawl} style={delay(-i)}><Turtle /></g>
        </At>
      ))}
    </>
  );
}

function Save() {
  return (
    <>
      {/* Wind turbine */}
      <At x={176} scale={0.7}>
        <path d="M-4 0L-2 -146H2L4 0Z" fill={WHITE} />
        <g transform="translate(0 -148)">
          <g className={s.spin}>
            {[0, 120, 240].map((a) => (
              <path key={a} transform={`rotate(${a})`} d="M-3 0C-7 -20 -3 -46 0 -56C3 -46 4 -20 3 0Z" fill={WHITE} />
            ))}
          </g>
          <circle r="5" fill={YELLOW} />
        </g>
      </At>
      {/* Solar panel */}
      <At x={262}>
        <path d="M0 0V-26" stroke={WHITE} strokeWidth={4} />
        <path d="M-34 -16L-20 -52H40L26 -16Z" fill="#1d4e89" stroke={WHITE} strokeWidth={2.5} strokeLinejoin="round" />
        <path d="M-14 -16L0 -52M6 -16L20 -52M-27 -34H33" stroke={WHITE} strokeWidth={1.3} opacity="0.7" />
      </At>
      {/* Rain into a barrel */}
      <At x={446} y={72}>
        <g className={s.walkInRight}>
          <path d="M-38 14C-54 12 -50 -10 -33 -8C-30 -28 0 -32 8 -14C26 -22 44 -2 32 14Z" fill={WHITE} />
        </g>
        {[-20, -10, 0, 10, 20].map((x, i) => (
          <path key={x} className={s.rain} style={delay(0.7 + ((i * 7) % 5) * 0.2)} d={`M${x} 18v9`} stroke={WATER} strokeWidth={3} strokeLinecap="round" />
        ))}
      </At>
      <At x={446}>
        <rect x="-26" y="-48" width="52" height="48" rx="6" fill="#0a2430" />
        <rect className={s.fill} x="-22" y="-40" width="44" height="37" rx="3" fill={WATER} />
        <path d="M-27 -48H27M-27 -30H27M-27 -12H27" stroke={YELLOW} strokeWidth={4} strokeLinecap="round" />
      </At>
      <At x={376}>
        <g className={s.walkIn}>
          <Person shirt={YELLOW} pants={NAVY} longHair skin={SKIN[2]} arms={["M0 -62L20 -70L34 -86", "M0 -62L18 -52L40 -46"]} armClass={s.arm} />
        </g>
      </At>
    </>
  );
}

function Clean() {
  // Each piece of litter travels along its own arc into the bag at (352, 150).
  const litter = [
    { from: "M430 200Q400 110 354 152", art: <path d="M-4 -12h8v4l3 4v14h-14V-4l3 -4Z" fill={WATER} />, t: 0 },
    { from: "M470 202Q420 90 354 152", art: <path d="M-7 -8H7L5 8H-5Z" fill="#ef7b5a" />, t: 1.3 },
    { from: "M508 200Q440 80 354 152", art: <path d="M-9 -5L0 -9L9 -4L7 6L-6 7Z" fill={WHITE} />, t: 2.6 },
  ];
  return (
    <>
      <At x={300}>
        <g className={s.walkIn}>
          <Person
            shirt={GREEN}
            pants={NAVY}
            arms={["M0 -62L20 -58L38 -62", "M0 -62L16 -44L34 -52"]}
            armClass={s.arm}
            held={<path d="M38 -62L74 -20M74 -20l-7 7M74 -20l5 8" fill="none" stroke={WHITE} strokeWidth={3.5} strokeLinecap="round" />}
          />
        </g>
      </At>
      {litter.map((l) => (
        <g key={l.t} className={s.toBag} style={{ ...delay(1 + l.t * 0.5), offsetPath: `path("${l.from}")` }}>
          {l.art}
        </g>
      ))}
      <At x={352}>
        <path d="M-22 0C-30 -24 -18 -44 -12 -52H12C18 -44 30 -24 22 0Z" fill={YELLOW} />
        <path d="M-14 -53H14" stroke="#b98618" strokeWidth={5} strokeLinecap="round" />
        <path d="M-10 -14L0 -30L10 -14Z" fill="none" stroke="#8a5f00" strokeWidth={3} strokeLinejoin="round" />
      </At>
      <At x={206} flip>
        <g className={s.walkInRight}>
          <Person
            shirt={WHITE}
            skin={SKIN[1]}
            longHair
            arms={["M0 -62L14 -46L24 -50", "M0 -62L10 -54L22 -66"]}
            armClass={s.arm}
            held={
              <g>
                <path d="M20 -78L34 -10" stroke={WOOD} strokeWidth={4} strokeLinecap="round" />
                <path d="M27 -12L41 -14L48 0H24Z" fill={YELLOW} />
              </g>
            }
          />
        </g>
      </At>
    </>
  );
}

function Reuse() {
  return (
    <>
      <At x={250}>
        <g className={s.walkIn}>
          <Person shirt={WHITE} pants={NAVY} arms={["M0 -62L16 -50L32 -56", "M0 -62L14 -44L32 -48"]} />
        </g>
      </At>
      <At x={400} flip>
        <g className={s.walkIn}>
          <Person shirt={YELLOW} skin={SKIN[1]} longHair arms={["M0 -62L16 -50L32 -56", "M0 -62L14 -44L32 -48"]} />
        </g>
      </At>
      {/* A shirt goes one way, a book comes back. */}
      <At x={282} y={GROUND - 60}>
        <g className={s.swap}>
          <path d="M-7 -14L-18 -8L-14 2L-9 0V16H9V0L14 2L18 -8L7 -14C4 -10 -4 -10 -7 -14Z" fill={GREEN} />
        </g>
      </At>
      <At x={368} y={GROUND - 50}>
        <g className={s.swapBack}>
          <path d="M-13 -9H13V9H-13Z" fill="#ef7b5a" />
          <path d="M-9 -9V9M-3 -3H8" stroke={WHITE} strokeWidth={2} />
        </g>
      </At>
      <At x={325}>
        <path d="M-30 -24H30V0H-30Z" fill={WOOD} />
        <path d="M-30 -16H30M-30 -8H30" stroke="#6f4a2b" strokeWidth={2} />
        <path d="M-20 -24V-36H-10V-24M-4 -24V-40L4 -40V-24M12 -24V-33H24V-24" fill={WATER} stroke={WHITE} strokeWidth={1.5} />
      </At>
      {/* Bottles given a second life as planters */}
      {[464, 494].map((x, i) => (
        <At key={x} x={x}>
          <path d="M-11 -20H11L8 0H-8Z" fill={WATER} />
          <g transform="translate(0 -20)">
            <g className={s.growUp} style={delay(0.5 + i * 0.3)}>
              <path d="M0 0V-18" stroke={GREEN} strokeWidth={3} />
              <path d={LEAF} transform="translate(0 -8)" fill={GREEN} />
              <path d={LEAF} transform="translate(0 -14) scale(-1 1)" fill="#62c278" />
            </g>
          </g>
        </At>
      ))}
    </>
  );
}

const HEART = "M0 6C-14 -4 -9 -15 0 -8C9 -15 14 -4 0 6Z";

function Share() {
  return (
    <>
      <At x={262}>
        <g className={s.walkIn}>
          <Person
            shirt={WHITE}
            longHair
            arms={["M0 -62L18 -52L36 -58", "M0 -62L14 -46L32 -50"]}
          />
          <path d="M-8 -60H8V-36H-8Z" fill="#ef7b5a" />
        </g>
      </At>
      {/* Table with a steaming pot */}
      <At x={326}>
        <path d="M-34 -36H34M-26 -36V0M26 -36V0" stroke={WOOD} strokeWidth={6} strokeLinecap="round" />
        <path d="M-20 -62H12V-46C12 -40 -20 -40 -20 -46Z" fill="#b8c4c9" />
        <path d="M-24 -62H16" stroke={WHITE} strokeWidth={4} strokeLinecap="round" />
        {[-12, -2, 7].map((x, i) => (
          <path key={x} className={s.rise} style={delay(i * 0.9)} d={`M${x} -70q5 -6 0 -12t0 -12`} fill="none" stroke={WHITE} strokeWidth={2.5} strokeLinecap="round" />
        ))}
      </At>
      {[
        { x: 396, scale: 1, shirt: YELLOW, skin: SKIN[1] },
        { x: 446, scale: 0.72, shirt: GREEN, skin: SKIN[2] },
        { x: 490, scale: 0.85, shirt: WATER, skin: SKIN[0] },
      ].map((p, i) => (
        <At key={p.x} x={p.x} scale={p.scale} flip>
          <g className={s.walkIn} style={delay(i * 0.15)}>
            <Person
              shirt={p.shirt}
              skin={p.skin}
              pants={NAVY}
              longHair={i === 1}
              arms={["M0 -62L14 -48L26 -52", "M0 -62L12 -44L26 -48"]}
              held={<path d="M17 -58H39C38 -46 18 -46 17 -58Z" fill={WHITE} />}
            />
          </g>
        </At>
      ))}
      {[[372, 98], [430, 116], [474, 104]].map(([x, y], i) => (
        <At key={x} x={x} y={y}>
          <path className={s.rise} style={delay(0.8 + i * 0.8)} d={HEART} fill="#ff8fa6" />
        </At>
      ))}
    </>
  );
}

function Empower() {
  const crowd = [
    { x: 386, scale: 0.9, shirt: YELLOW, skin: SKIN[1] },
    { x: 436, scale: 0.8, shirt: GREEN, skin: SKIN[2] },
    { x: 484, scale: 0.9, shirt: WATER, skin: SKIN[0] },
  ];
  return (
    <>
      <At x={236}>
        <path d="M-34 0V-24H34V0Z" fill={WOOD} />
        <path d="M-38 -24H38" stroke={KHAKI} strokeWidth={5} strokeLinecap="round" />
      </At>
      <At x={236} y={GROUND - 26}>
        <g className={s.walkIn}>
          <Person
            shirt={WHITE}
            longHair
            arms={["M0 -62L16 -62L20 -74", "M0 -62L-14 -76L-10 -96"]}
            armClass={s.arm}
            held={<path d="M12 -82L20 -84L46 -98V-60L20 -73L12 -75Z" fill={YELLOW} />}
          />
        </g>
      </At>
      {[14, 26, 38].map((r, i) => (
        <path
          key={r}
          className={s.wave}
          style={delay(0.8 + i * 0.25)}
          d={`M${290 + r * 0.6} ${103 - r * 0.8}A${r} ${r} 0 0 1 ${290 + r * 0.6} ${103 + r * 0.8}`}
          fill="none"
          stroke={WHITE}
          strokeWidth={4}
          strokeLinecap="round"
        />
      ))}
      {crowd.map((p, i) => (
        <At key={p.x} x={p.x} scale={p.scale} flip>
          <g className={s.walkIn} style={delay(0.2 + i * 0.15)}>
            <g className={s.cheer} style={delay(i * 0.2)}>
              <Person
                shirt={p.shirt}
                skin={p.skin}
                pants={NAVY}
                longHair={i === 2}
                arms={["M0 -62L13 -78L10 -100", i === 1 ? "M0 -62L-13 -78L-10 -100" : "M0 -62L-12 -48L-8 -36"]}
                held={
                  i !== 1 && (
                    <g>
                      <path d="M10 -92V-122" stroke={WOOD} strokeWidth={4} />
                      <rect x="-14" y="-152" width="48" height="34" rx="4" fill={WHITE} />
                      <path d={LEAF} transform="translate(0 -126) scale(1.2)" fill={GREEN} />
                    </g>
                  )
                }
              />
            </g>
          </g>
        </At>
      ))}
    </>
  );
}

const SCENES: Record<SceneName, () => React.ReactNode> = {
  plant: Plant,
  protect: Protect,
  save: Save,
  clean: Clean,
  reuse: Reuse,
  share: Share,
  empower: Empower,
};

export default function HeroScene({ name }: { name: SceneName }) {
  const Scene = SCENES[name];
  return (
    <svg viewBox="0 0 640 260" preserveAspectRatio="xMidYMax slice" className="w-full h-[240px] overflow-visible">
      {/* Runs on below the canvas, so on phones the ideas panel stands on it. */}
      <path d="M-300 262C-60 222 90 205 320 205S700 222 940 262V900H-300Z" fill={groundOf(name)} />
      {/* The key restarts the animations whenever the scene changes. */}
      <g key={name} className={s.scene}>
        <Scene />
      </g>
    </svg>
  );
}

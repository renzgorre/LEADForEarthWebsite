// Two students reading a trail map by a signpost, for the top of the
// Guidelines page. Decorative only.
import { At, Person } from "@/components/HeroScenes";
import s from "./HeroScenes.module.css";

const WHITE = "#f3f7f2";

export default function TrailArt() {
  return (
    <svg viewBox="0 0 460 330" className={`${s.scene} block w-full h-full overflow-visible`} preserveAspectRatio="xMidYMax meet" aria-hidden="true">
      {/* Signpost */}
      <g transform="translate(330 316)">
        <ellipse cy="2" rx="34" ry="6" fill="#000" opacity="0.25" />
        <rect x="-7" y="-262" width="14" height="264" rx="4" fill="#9a6b43" />
        <path d="M-74 -246H62L84 -224L62 -202H-74Z" fill="#f2c14e" />
        <path d="M74 -188H-58L-80 -166L-58 -144H74Z" fill="#9fdcf5" />
        <path d="M-66 -130H54L76 -108L54 -86H-66Z" fill="#ff9d8a" />
        {/* Leaf, megaphone, tick: act, post, report */}
        <path d="M-16 -211C-24 -229 -10 -238 8 -240C10 -224 2 -211 -16 -211Z" fill="#1a5c2a" />
        <path d="M-14 -171L10 -180V-152L-14 -161ZM-10 -160L-7 -151" fill="#123c46" stroke="#123c46" strokeWidth={4} strokeLinejoin="round" strokeLinecap="round" />
        <path d="M-14 -108L-4 -98L14 -118" fill="none" stroke="#5c1f16" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
      </g>

      <At x={214} y={318} scale={1.45} flip>
        <Person shirt="#9fdcf5" skin="#a86f48" pants="#6f93ad" longHair arms={["M0 -62L14 -50L26 -58", "M0 -62L10 -46L22 -50"]} />
      </At>
      <At x={112} y={318} scale={1.45}>
        <Person
          shirt="#f2c14e"
          arms={["M0 -62L14 -46L28 -54", "M0 -62L10 -44L22 -50"]}
          held={
            <g transform="translate(35 -62) rotate(-4)">
              <path d="M-17 -14L-6 -18L6 -14L17 -18V10L6 14L-6 10L-17 14Z" fill={WHITE} stroke="#b9c6bd" strokeWidth={1} />
              <path d="M-12 6Q-4 -8 3 2T13 -10" fill="none" stroke="#c2413a" strokeWidth={2.2} strokeDasharray="3 3" strokeLinecap="round" />
            </g>
          }
        />
      </At>
    </svg>
  );
}

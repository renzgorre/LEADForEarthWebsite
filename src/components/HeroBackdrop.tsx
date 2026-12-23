// Hero scenery: the place that goes with the selected action, fading over the
// one before it. Seven Lasallian stars, one for each sector of the district,
// come out over the night scenes. Decorative only.

import { Landscape, Sky, hasStars } from "@/components/HeroPlaces";
import HeroScene from "@/components/HeroScenes";
import type { SceneName } from "@/data/wheelActions";
import s from "./HeroScenes.module.css";

export const STAR = "M0,-10 2.2,-3.1 9.5,-3.1 3.6,1.2 5.9,8.1 0,3.8 -5.9,8.1 -3.6,1.2 -9.5,-3.1 -2.2,-3.1Z";

// Position in percent of the hero, size in px. Placed around the
// two-column layout; smaller screens have no open sky, so they are hidden there.
const STARS = [
  { x: 7, y: 3, size: 12 },
  { x: 22, y: 2, size: 9 },
  { x: 41, y: 10, size: 14 },
  { x: 54, y: 5, size: 9 },
  { x: 50, y: 20, size: 11 },
  { x: 90, y: 8, size: 15 },
  { x: 95, y: 30, size: 10 },
];

// Oldest first: the last place is the current one and fades in on top. Layers
// without a sky of their own are see-through, so there the old one must fade out.
export function PlaceLayers({
  places,
  seeThrough,
  children,
}: {
  places: SceneName[];
  seeThrough?: boolean;
  children: (name: SceneName) => React.ReactNode;
}) {
  const last = places.length - 1;
  return places.map((name, i) => (
    <div key={name} className={`absolute inset-0 ${i < last ? (seeThrough ? s.placeOut : "") : i > 0 ? s.placeIn : ""}`}>
      {children(name)}
    </div>
  ));
}

export default function HeroBackdrop({ places }: { places: SceneName[] }) {
  const current = places[places.length - 1];
  return (
    <div aria-hidden="true" className="absolute inset-0 pointer-events-none">
      <PlaceLayers places={places}>
        {(name) => (
          <>
            <Sky name={name} />
            {hasStars(name) &&
              STARS.map((star) => (
                <svg
                  key={`${star.x}-${star.y}`}
                  viewBox="-10 -10 20 20"
                  width={star.size}
                  height={star.size}
                  className="absolute hidden lg:block"
                  style={{ left: `${star.x}%`, top: `${star.y}%` }}
                >
                  <path d={STAR} fill="#e6f1ea" opacity="0.75" />
                </svg>
              ))}
            <div className="hidden lg:block">
              <Landscape name={name} />
            </div>
          </>
        )}
      </PlaceLayers>

      {/* Wide screens: bottom left, beside the wheel. Smaller ones show the
          scene and its landscape right under the wheel instead; see Hero.tsx. */}
      <div className="hidden lg:block absolute bottom-0 inset-x-0 max-w-6xl mx-auto px-8">
        <div className="w-[56%]">
          <HeroScene name={current} />
        </div>
      </div>
    </div>
  );
}

"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import ActionWheel from "@/components/ActionWheel";
import HeroBackdrop, { PlaceLayers } from "@/components/HeroBackdrop";
import { Landscape } from "@/components/HeroPlaces";
import HeroScene from "@/components/HeroScenes";
import { WHEEL_ACTIONS } from "@/data/wheelActions";

const SECONDS_PER_SCENE = 7;

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
function watchReducedMotion(onChange: () => void) {
  const query = window.matchMedia(REDUCED_MOTION);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

// The hero is dark in both themes, so its colors are fixed rather than themed.
export default function Hero() {
  // Shared so the scenery can follow the action picked on the wheel. The one
  // before it stays underneath while the new place fades in.
  const [[previous, selected], setPicks] = useState<[number | null, number]>([null, 0]);
  const pick = (index: number) => setPicks(([before, now]) => (index === now ? [before, now] : [now, index]));

  // The scenes take turns until the visitor picks one or presses pause, and wait
  // while the wheel is in use. Off to begin with under reduced motion.
  const reducedMotion = useSyncExternalStore(watchReducedMotion, () => window.matchMedia(REDUCED_MOTION).matches, () => false);
  const [choice, setChoice] = useState<boolean | null>(null);
  const [inUse, setInUse] = useState(false);
  const playing = choice ?? !reducedMotion;
  const section = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!playing || inUse) return;
    const timer = window.setInterval(() => {
      // Skip turns nobody would see.
      if (document.hidden || (section.current?.getBoundingClientRect().bottom ?? 0) < 120) return;
      setPicks(([, now]) => [now, (now + 1) % WHEEL_ACTIONS.length]);
    }, SECONDS_PER_SCENE * 1000);
    return () => window.clearInterval(timer);
  }, [playing, inUse]);

  const { scene } = WHEEL_ACTIONS[selected];
  const places = previous === null ? [scene] : [WHEEL_ACTIONS[previous].scene, scene];

  return (
    <section ref={section} id="home" className="relative overflow-hidden" style={{ backgroundColor: "var(--hero-night)" }}>
      <HeroBackdrop places={places} />

      <div className="relative isolate max-w-6xl mx-auto px-6 lg:px-8 pt-10 pb-16 lg:pb-10 grid lg:grid-cols-[1.15fr_1fr] items-start gap-12 lg:gap-16">
        <div>
          <div className="mb-6 flex items-center gap-4">
            <span className="text-[13px]" style={{ color: "var(--hero-fog)" }}>
              Presented by
            </span>
            <Image src="/logos/La-Star-Salle_White.png" alt="Lasallian East Asia District" width={90} height={32} className="object-contain" />
            <Image src="/logos/LEAD%20%40%2015.png" alt="LEAD @ 15" width={36} height={36} className="object-contain" />
          </div>

          <h1 className="text-[44px] sm:text-6xl xl:text-7xl font-extrabold text-white leading-[1.05] mb-6 tracking-tight">
            <span className="sr-only">One District, One Mission for the Earth.</span>
            <span aria-hidden="true" className="block">
              <span className="flex items-start" style={{ gap: "0.17em" }}>
                {/* One numeral for both lines. Inter's digits are 0.727em tall, so
                    2.444em reaches from the top of "District" to the foot of "Mission". */}
                <span className="block" style={{ fontSize: "2.444em", lineHeight: 0.859, marginLeft: "-0.04em" }}>
                  1
                </span>
                <span className="block">
                  District,
                  <br />
                  Mission
                </span>
              </span>
              for the <span style={{ color: "#a8d5b0" }}>Earth</span>.
            </span>
          </h1>

          <p className="text-lg leading-relaxed mb-8 max-w-lg" style={{ color: "rgba(230,244,234,0.92)" }}>
            Lasallian schools across East Asia are caring for our common home. Choose an action that fits your
            campus, post it with <strong className="font-semibold text-white">#LEADforEarth</strong>, and tell us how it
            went.
          </p>

          <div className="flex flex-col sm:flex-row gap-3">
            <Link
              href="/report"
              className="inline-flex items-center justify-center px-7 py-3.5 rounded-full text-[15px] font-semibold transition-colors bg-[#a8d5b0] text-[#0a1e18] hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              Submit a report
            </Link>
            <a
              href="#what-we-do"
              className="inline-flex items-center justify-center px-7 py-3.5 rounded-full text-[15px] font-semibold text-white border border-white/50 transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              See how it works
            </a>
          </div>
        </div>

        <ActionWheel
          selected={selected}
          onSelect={(index) => {
            setChoice(false);
            pick(index);
          }}
          playing={playing}
          onTogglePlaying={() => setChoice(!playing)}
          onUseChange={setInUse}
        >
          <div aria-hidden="true" className="lg:hidden pointer-events-none relative">
            <div className="absolute inset-0 -z-10">
              <PlaceLayers places={places} seeThrough>{(name) => <Landscape name={name} />}</PlaceLayers>
            </div>
            <HeroScene name={scene} />
          </div>
        </ActionWheel>
      </div>
    </section>
  );
}

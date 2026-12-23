"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { WHEEL_ACTIONS } from "@/data/wheelActions";

const SIZE = 400;
const CENTER = SIZE / 2;
const OUTER = 188;
const INNER = 98;
const GAP = 1.6; // degrees between segments
const STEP = 360 / WHEEL_ACTIONS.length;

// Rounded so server and browser markup match exactly.
function point(radius: number, degrees: number): [number, number] {
  const rad = ((degrees - 90) * Math.PI) / 180;
  const round = (n: number) => Math.round(n * 100) / 100;
  return [round(CENTER + radius * Math.cos(rad)), round(CENTER + radius * Math.sin(rad))];
}

function segment(i: number): string {
  const from = i * STEP - STEP / 2 + GAP;
  const to = i * STEP + STEP / 2 - GAP;
  return [
    `M${point(OUTER, from)}`,
    `A${OUTER},${OUTER} 0 0 1 ${point(OUTER, to)}`,
    `L${point(INNER, to)}`,
    `A${INNER},${INNER} 0 0 0 ${point(INNER, from)}`,
    "Z",
  ].join(" ");
}

export default function ActionWheel({
  selected,
  onSelect,
  playing,
  onTogglePlaying,
  onUseChange,
  children,
}: {
  selected: number;
  onSelect: (index: number) => void;
  playing: boolean; // scenes are changing on their own
  onTogglePlaying: () => void;
  onUseChange: (inUse: boolean) => void; // pointer or keyboard is on the wheel or ideas
  children?: React.ReactNode; // shown between the wheel and the ideas
}) {
  // Keyboard focus is drawn on the whole segment, not as a box around the label.
  const [focused, setFocused] = useState<number | null>(null);
  const current = WHEEL_ACTIONS[selected];

  return (
    <div
      className="w-full max-w-[400px] mx-auto"
      onPointerEnter={(e) => e.pointerType === "mouse" && onUseChange(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && onUseChange(false)}
      onFocus={(e) => e.target.matches(":focus-visible") && onUseChange(true)}
      onBlur={() => onUseChange(false)}
    >
      <div className="relative mb-3">
        <p id="wheel-label" className="text-center text-[17px] font-semibold text-white">
          What could your campus do?
        </p>
        <button
          type="button"
          onClick={onTogglePlaying}
          aria-label={playing ? "Pause changing scenes" : "Play changing scenes"}
          title={playing ? "Pause changing scenes" : "Play changing scenes"}
          className="absolute right-0 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full flex items-center justify-center text-white border border-white/50 transition-colors hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor" aria-hidden="true">
            {playing ? <path d="M3 1.5h3v11H3ZM8 1.5h3v11H8Z" /> : <path d="M3 1L12.5 7L3 13Z" />}
          </svg>
        </button>
      </div>

      <div role="group" aria-labelledby="wheel-label" className="relative w-full max-w-[350px] mx-auto aspect-square">
        <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="absolute inset-0 w-full h-full" aria-hidden="true">
          {WHEEL_ACTIONS.map((c, i) => {
            const active = i === selected;
            const [x, y] = point(active ? 8 : 0, i * STEP);
            return (
              <path
                key={c.verb}
                d={segment(i)}
                fill={c.color}
                stroke={focused === i ? "#ffe08a" : active ? "#ffffff" : "transparent"}
                strokeWidth={focused === i ? 6 : 3}
                strokeLinejoin="round"
                onClick={() => onSelect(i)}
                className="cursor-pointer transition-[transform,filter] duration-200 ease-out hover:brightness-125 motion-reduce:transition-none"
                style={{ transform: `translate(${active ? x - CENTER : 0}px, ${active ? y - CENTER : 0}px)` }}
              />
            );
          })}
        </svg>

        {WHEEL_ACTIONS.map((c, i) => {
          const [x, y] = point((OUTER + INNER) / 2 + (i === selected ? 8 : 0), i * STEP);
          return (
            <button
              key={c.verb}
              type="button"
              onClick={() => onSelect(i)}
              aria-pressed={i === selected}
              onFocus={(e) => setFocused(e.currentTarget.matches(":focus-visible") ? i : null)}
              onBlur={() => setFocused(null)}
              className="absolute w-[19%] h-[19%] -translate-x-1/2 -translate-y-1/2 rounded-2xl flex flex-col items-center justify-center gap-1 text-white transition-[left,top] duration-200 ease-out motion-reduce:transition-none whitespace-nowrap"
              style={{ outline: "none", boxShadow: "none", left: `${(x / SIZE) * 100}%`, top: `${(y / SIZE) * 100}%` }}
            >
              <span aria-hidden="true">{c.icon}</span>
              <span className="text-[12px] sm:text-[13px] font-semibold leading-none">{c.verb}</span>
            </button>
          );
        })}

        <div className="absolute inset-[28%] rounded-full bg-white flex items-center justify-center pointer-events-none">
          <div className="relative w-[74%] h-[74%]">
            <Image src="/logos/leadforearth-logo.png" alt="LEADForEarth" fill sizes="140px" className="object-contain" priority />
          </div>
        </div>
      </div>

      {children}

      {/* Takes the selected segment's color. Rows have a fixed height, so the
          page never jumps between actions. */}
      <div
        aria-live={playing ? "off" : "polite"}
        className="relative lg:mt-6 rounded-2xl overflow-hidden text-white transition-colors duration-200 motion-reduce:transition-none"
        style={{ backgroundColor: current.color }}
      >
        <div className="flex items-center gap-3 px-5 h-14">
          <span aria-hidden="true">{current.icon}</span>
          <h2 className="text-[17px] font-semibold tracking-tight">{current.title}</h2>
        </div>
        {/* The 1px gaps let the lighter backing show through as dividers. */}
        <ul className="grid grid-cols-2 gap-px pt-px bg-white/25">
          {current.ideas.map((idea) => (
            <li
              key={idea}
              className="flex items-center px-4 sm:px-5 h-16 text-[14px] sm:text-[14.5px] font-medium leading-snug transition-colors duration-200 motion-reduce:transition-none"
              style={{ backgroundColor: current.color }}
            >
              {idea}
            </li>
          ))}
        </ul>
      </div>
      <p className="relative mt-4 text-center text-[14px]" style={{ color: "rgba(230,244,234,0.8)" }}>
        Adapt one, or design your own.{" "}
        <Link href="/guidelines" className="font-semibold text-white underline underline-offset-4 hover:no-underline">
          Read the guidelines
        </Link>
      </p>
    </div>
  );
}

"use client";

import { useState } from "react";
import GrowingTree from "./GrowingTree";
import { REVIEW, STEPS } from "./formState";
import { Tick } from "./fields";

export type StepState = "current" | "done" | "attention" | "todo";

const STATE_TEXT: Record<StepState, string> = { current: "", done: ", done", attention: ", needs an answer", todo: "" };

// Dark in both themes, like the other illustrated panels.
export default function ProgressPanel({ step, states, grown, saved, onGo }: {
  step: number;
  states: StepState[];
  grown: number;
  saved: string;
  onGo: (step: number) => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <aside className="rounded-3xl overflow-hidden text-white bg-[#143f2a] lg:sticky lg:top-[88px]">
      <div className="flex items-center gap-4 p-4 lg:block lg:p-6 lg:pb-3">
        <GrowingTree stage={grown} close className="w-[76px] shrink-0 lg:hidden" />
        <div className="flex-1 min-w-0">
          <p className="text-[16px] font-semibold">
            {step === REVIEW ? "Last step" : `Step ${step + 1} of ${REVIEW}`}
            <span className="lg:hidden font-normal text-white/85">: {STEPS[step].short}</span>
          </p>
          <div className="mt-2.5 flex gap-1.5" aria-hidden="true">
            {states.slice(0, REVIEW).map((state, i) => (
              <span
                key={i}
                className="h-2 flex-1 rounded-full transition-colors duration-500"
                style={{ backgroundColor: state === "done" ? "#8fd9a3" : state === "attention" ? "#f2c14e" : i === step ? "#fff" : "rgba(255,255,255,0.22)" }}
              />
            ))}
          </div>
          {/* Keeps its line while empty, so nothing jumps. */}
          <p className="mt-2 min-h-[1.4em] text-[15px] leading-snug text-white/85" aria-live="polite">{saved}</p>
        </div>
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className="lg:hidden self-start px-3 py-2 -mr-1 rounded-lg text-[15px] font-semibold underline underline-offset-4 cursor-pointer"
        >
          {open ? "Close" : "Steps"}
        </button>
      </div>
      <ol className={`${open ? "block" : "hidden"} lg:block px-3 pb-3 space-y-0.5`}>
        {STEPS.map((item, i) => {
          const state = states[i];
          const here = i === step;
          return (
            <li key={item.short}>
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  onGo(i);
                }}
                aria-current={here ? "step" : undefined}
                className={`w-full flex items-center gap-3 min-h-11 px-3 rounded-xl text-left text-[16px] cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-white ${
                  here ? "bg-white/15 font-bold" : "text-white/90 hover:bg-white/10"
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`w-7 h-7 shrink-0 rounded-full flex items-center justify-center text-[15px] font-bold transition-colors ${
                    state === "done"
                      ? "bg-[#8fd9a3] text-[#0c2418]"
                      : state === "attention"
                        ? "bg-[#f2c14e] text-[#231a02]"
                        : here
                          ? "bg-white text-[#143f2a]"
                          : "border-2 border-white/45"
                  }`}
                >
                  {state === "done" ? <Tick /> : state === "attention" ? "!" : i === REVIEW ? "" : i + 1}
                </span>
                {item.short}
                <span className="sr-only">{STATE_TEXT[state]}</span>
              </button>
            </li>
          );
        })}
      </ol>
      <GrowingTree stage={grown} className="hidden lg:block w-full max-h-[210px]" />
    </aside>
  );
}

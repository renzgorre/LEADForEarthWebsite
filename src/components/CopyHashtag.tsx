"use client";

import { useState } from "react";

const HASHTAG = "#LEADforEarth";

export default function CopyHashtag({ className, style }: { className?: string; style?: React.CSSProperties }) {
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");

  async function copy() {
    try {
      await navigator.clipboard.writeText(HASHTAG);
      setStatus("copied");
    } catch {
      setStatus("failed");
    }
    window.setTimeout(() => setStatus("idle"), 2500);
  }

  return (
    <button type="button" onClick={copy} className={className} style={style}>
      <span aria-live="polite">
        {status === "copied" ? "Hashtag copied" : status === "failed" ? `Type ${HASHTAG}` : "Copy the hashtag"}
      </span>
    </button>
  );
}

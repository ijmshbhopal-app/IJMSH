"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

function getInitials(name: string): string {
  const cleaned = name.replace(/^(Dr\.?|डॉ\.?)\s+/i, "").trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "IJ";
  if (parts.length === 1) return (parts[0] || "I").slice(0, 2).toUpperCase();
  const first = parts[0]?.[0] || "";
  const last = parts[parts.length - 1]?.[0] || "";
  return `${first}${last}`.toUpperCase();
}

export function BoardPortrait({
  src,
  name,
  size = "md",
  className,
}: {
  src?: string;
  name: string;
  size?: "lg" | "md";
  className?: string;
}) {
  const candidates = React.useMemo(() => {
    if (!src) return [];
    const base = src.replace(/\.(jpg|jpeg|png|webp)$/i, "");
    const list = [src, `${base}.jpg`, `${base}.jpeg`, `${base}.png`, `${base}.webp`];
    return Array.from(new Set(list));
  }, [src]);

  const [candidateIndex, setCandidateIndex] = React.useState(0);
  const currentSrc = candidates[candidateIndex];

  const sizeClass =
    size === "lg" ? "h-24 w-24 sm:h-28 sm:w-28 text-2xl" : "h-20 w-20 text-lg";

  if (!currentSrc) {
    return (
      <div
        aria-hidden="true"
        className={cn(
          "flex shrink-0 items-center justify-center rounded-2xl border-2 border-[var(--gold)]/60 bg-[var(--navy)] font-display font-bold text-[var(--gold-solid)] shadow-sm",
          sizeClass,
          className
        )}
      >
        {getInitials(name)}
      </div>
    );
  }

  return (
    <img
      src={currentSrc}
      alt={name}
      onError={() => setCandidateIndex((i) => i + 1)}
      className={cn(
        "shrink-0 rounded-2xl border-2 border-[var(--gold)]/60 bg-[var(--surface)] object-cover object-top shadow-sm",
        sizeClass,
        className
      )}
    />
  );
}

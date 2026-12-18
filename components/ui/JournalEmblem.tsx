import * as React from "react";

interface JournalEmblemProps {
  className?: string;
  showWordmark?: boolean;
  size?: "sm" | "md" | "lg";
  inverted?: boolean;
}

const SPOKE_COORDS = Array.from({ length: 24 }, (_, i) => {
  const angle = (i * 15 * Math.PI) / 180;
  return {
    x2: (50 + 38 * Math.cos(angle)).toFixed(1),
    y2: (50 + 38 * Math.sin(angle)).toFixed(1),
  };
});

export function JournalEmblem({
  className = "",
  showWordmark = true,
  size = "md",
  inverted = false,
}: JournalEmblemProps) {
  const wheelSize = size === "sm" ? "h-9 w-9" : size === "lg" ? "h-32 w-32" : "h-11 w-11";
  const primaryColor = inverted ? "text-white" : "text-[var(--navy)]";
  const subColor = inverted ? "text-[#E0B24A]" : "text-[var(--gold-text)]";

  return (
    <span className={`inline-flex items-center gap-2.5 ${primaryColor} ${className}`}>
      <svg
        viewBox="0 0 100 100"
        className={`${wheelSize} shrink-0`}
        aria-hidden="true"
        focusable="false"
      >
        <g stroke="currentColor" strokeWidth="1.4" fill="none">
          <circle cx="50" cy="50" r="40" strokeWidth="3.2" />
          <circle cx="50" cy="50" r="7" fill="currentColor" />
          {SPOKE_COORDS.map((pt, idx) => (
            <line key={idx} x1="50" y1="50" x2={pt.x2} y2={pt.y2} />
          ))}
        </g>
      </svg>
      {showWordmark && (
        <span className="flex flex-col leading-none">
          <span className="font-sans text-lg font-bold tracking-[0.06em]">IJMSH</span>
          <span className={`font-sans text-[11px] font-medium tracking-wide ${subColor}`}>
            Bhopal · Monthly Journal
          </span>
        </span>
      )}
    </span>
  );
}

export function WheelPatternWatermark({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 100 100"
      className={`pointer-events-none select-none text-[var(--navy)] ${className}`}
      aria-hidden="true"
      focusable="false"
    >
      <g stroke="currentColor" strokeWidth="0.9" fill="none">
        <circle cx="50" cy="50" r="44" strokeWidth="2" />
        <circle cx="50" cy="50" r="24" strokeDasharray="2 3" />
        <circle cx="50" cy="50" r="6" fill="currentColor" />
        {SPOKE_COORDS.map((pt, idx) => (
          <line key={idx} x1="50" y1="50" x2={pt.x2} y2={pt.y2} />
        ))}
      </g>
    </svg>
  );
}

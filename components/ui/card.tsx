import * as React from "react";
import { cn } from "@/lib/utils";

export function Card({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-xl border border-[var(--line)] bg-[var(--surface)] shadow-[0_2px_12px_-4px_rgba(27,42,107,0.06)] transition-all duration-200",
        className
      )}
      {...props}
    />
  );
}

export function Badge({
  className,
  variant = "default",
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & {
  variant?: "default" | "gold" | "navy" | "outline";
}) {
  const styles = {
    default: "bg-[var(--chip)] text-[var(--ink)] border-transparent",
    gold: "bg-[var(--gold)]/15 text-[var(--gold-text)] border-[var(--gold)]/30",
    navy: "bg-[var(--navy)] text-[var(--on-navy)] border-transparent",
    outline: "bg-transparent text-[var(--muted)] border-[var(--line)]",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-sans text-xs font-medium",
        styles[variant],
        className
      )}
      {...props}
    />
  );
}

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn("animate-pulse rounded-lg bg-[var(--chip)]", className)}
    />
  );
}

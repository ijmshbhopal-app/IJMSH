"use client";

import * as React from "react";
import { ThemeProvider as NextThemesProvider, useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      {children}
    </NextThemesProvider>
  );
}

export function ThemeToggle({
  inverted = false,
  className,
}: {
  inverted?: boolean;
  className?: string;
}) {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const isDark = mounted && resolvedTheme === "dark";

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
      title={isDark ? "Switch to light theme" : "Switch to dark theme"}
      className={cn(
        "inline-flex h-11 w-11 items-center justify-center rounded-lg border transition-colors cursor-pointer",
        inverted
          ? "border-white/20 bg-white/10 text-white hover:border-[#E0B24A] hover:bg-white/15"
          : "border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--navy)] hover:text-[var(--navy)]",
        className
      )}
    >
      {mounted ? (
        isDark ? (
          <Sun
            className={cn("h-5 w-5", inverted ? "text-[#F0C765]" : "text-[var(--gold)]")}
            aria-hidden="true"
          />
        ) : (
          <Moon
            className={cn("h-5 w-5", inverted ? "text-white" : "text-[var(--navy)]")}
            aria-hidden="true"
          />
        )
      ) : (
        <span className="h-5 w-5" aria-hidden="true" />
      )}
    </button>
  );
}

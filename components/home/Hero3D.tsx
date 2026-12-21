"use client";

import * as React from "react";
import Link from "next/link";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import { ArrowRight, BookOpen, FilePlus2, Mail, ShieldCheck, Sparkles } from "lucide-react";
import { SITE_CONFIG } from "@/lib/site";
import { JournalEmblem, WheelPatternWatermark } from "@/components/ui/JournalEmblem";
import { Button } from "@/components/ui/button";

export function Hero3D() {
  const prefersReduced = useReducedMotion();
  const stageRef = React.useRef<HTMLDivElement>(null);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const smoothX = useSpring(mouseX, { stiffness: 140, damping: 20 });
  const smoothY = useSpring(mouseY, { stiffness: 140, damping: 20 });

  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-12, 12]);
  const rotateX = useTransform(smoothY, [-0.5, 0.5], [10, -10]);
  const glareX = useTransform(smoothX, [-0.5, 0.5], ["20%", "80%"]);
  const glareY = useTransform(smoothY, [-0.5, 0.5], ["20%", "80%"]);
  const glareBackground = useMotionTemplate`radial-gradient(circle at ${glareX} ${glareY}, rgba(255,255,255,0.65), transparent 60%)`;

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReduced || e.pointerType !== "mouse" || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(x);
    mouseY.set(y);
  };

  const handlePointerLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <section className="relative overflow-hidden border-b-4 border-[var(--gold)] bg-gradient-to-br from-[var(--surface)] via-[var(--bg)] to-[var(--chip)]/60">
      {/* Ambient 3D background accents */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-[var(--gold)]/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 right-0 h-96 w-96 rounded-full bg-[var(--navy)]/10 blur-3xl"
      />

      <motion.div
        aria-hidden="true"
        animate={prefersReduced ? undefined : { rotate: 360 }}
        transition={
          prefersReduced ? undefined : { duration: 120, repeat: Infinity, ease: "linear" }
        }
        className="pointer-events-none absolute -right-28 -top-24 h-[420px] w-[420px] opacity-[0.045] dark:opacity-[0.07]"
      >
        <WheelPatternWatermark className="h-full w-full" />
      </motion.div>

      <div className="relative mx-auto max-w-6xl px-4 py-12 sm:px-6 md:py-16 lg:py-20">
        <div className="grid items-center gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-12">
          {/* Left Editorial Copy */}
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--gold)]/45 bg-[var(--gold)]/10 px-3.5 py-1 font-sans text-xs font-semibold text-[var(--gold-text)]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Volume 1, Issue 1 · November 2026 Now Open</span>
            </div>

            <h1 className="mt-4 font-display text-3xl font-bold tracking-tight text-[var(--navy)] sm:text-4xl lg:text-5xl">
              {SITE_CONFIG.name}
            </h1>

            <p className="mt-4 max-w-2xl text-base leading-relaxed text-[var(--muted)] sm:text-lg lg:text-xl">
              A monthly, online journal for original research and scholarship across the sciences,
              humanities and the spaces between them. Published by {SITE_CONFIG.publisher}, Bhopal,
              Madhya Pradesh.
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Button asChild variant="primary" size="lg" className="w-full sm:w-auto">
                <Link href="/issues/vol-1-issue-1/">
                  <BookOpen className="h-4 w-4" aria-hidden="true" />
                  <span>Read Volume 1, Issue 1</span>
                </Link>
              </Button>
              <Button asChild variant="gold" size="lg" className="w-full sm:w-auto">
                <Link href="/submit/">
                  <FilePlus2 className="h-4 w-4" aria-hidden="true" />
                  <span>Submit Article</span>
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="w-full sm:w-auto">
                <a href={`mailto:${SITE_CONFIG.email}?subject=Submission%20-%20`}>
                  <Mail className="h-4 w-4" aria-hidden="true" />
                  <span>Email Editorial Office</span>
                </a>
              </Button>
            </div>
          </div>

          {/* Right Interactive 3D Journal Stage */}
          <div
            ref={stageRef}
            onPointerMove={handlePointerMove}
            onPointerLeave={handlePointerLeave}
            className="relative mx-auto w-full max-w-md py-4 sm:py-6"
            style={{ perspective: "1200px" }}
          >
            <motion.div
              style={
                prefersReduced
                  ? undefined
                  : {
                      rotateX,
                      rotateY,
                      transformStyle: "preserve-3d",
                    }
              }
              animate={
                prefersReduced
                  ? undefined
                  : {
                      y: [0, -6, 0],
                    }
              }
              transition={
                prefersReduced
                  ? undefined
                  : {
                      duration: 5,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }
              }
              className="relative"
            >
              {/* Back 3D shadow plate */}
              <div
                aria-hidden="true"
                style={{ transform: "translateZ(-36px) translate(12px, 14px)" }}
                className="absolute inset-0 rounded-2xl border border-[#D4A024]/40 bg-gradient-to-br from-[#1B2A6B]/25 to-[#D4A024]/20 blur-[1px]"
              />

              {/* Main 3D Journal Cover Card */}
              <Link
                href="/issues/vol-1-issue-1/"
                className="group relative block overflow-hidden rounded-2xl border-2 border-[#D4A024]/70 bg-gradient-to-br from-[#141F52] via-[#1B2A6B] to-[#0E163A] p-6 text-white shadow-[0_24px_50px_-14px_rgba(17,25,61,0.55)] transition-shadow hover:shadow-[0_30px_60px_-12px_rgba(27,42,107,0.65)] sm:p-7"
                style={{ transformStyle: "preserve-3d" }}
              >
                {/* Dynamic specular highlight */}
                {!prefersReduced && (
                  <motion.div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 opacity-25 mix-blend-overlay"
                    style={{
                      background: glareBackground,
                    }}
                  />
                )}

                {/* Subtle wheel inside cover */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-10 -right-10 h-44 w-44 opacity-10"
                >
                  <JournalEmblem showWordmark={false} size="lg" inverted className="h-full w-full" />
                </div>

                <div
                  className="relative flex items-center justify-between gap-3 border-b border-white/15 pb-4"
                  style={{ transform: "translateZ(20px)" }}
                >
                  <div className="flex items-center gap-3">
                    <JournalEmblem showWordmark={false} size="sm" inverted />
                    <div>
                      <p className="font-sans text-xs font-bold uppercase tracking-[0.2em] text-[#E0B24A]">
                        IJMSH · Bhopal
                      </p>
                      <p className="font-sans text-[11px] text-white/75">
                        Volume 1 · Issue 1 · Nov 2026
                      </p>
                    </div>
                  </div>
                  <span className="rounded-full bg-[#D4A024] px-2.5 py-1 font-sans text-[10px] font-bold uppercase tracking-wider text-[#11193D]">
                    Current
                  </span>
                </div>

                <div className="relative mt-5 space-y-2" style={{ transform: "translateZ(28px)" }}>
                  <p className="font-display text-xl font-bold leading-snug text-white sm:text-2xl">
                    Inaugural Multidisciplinary Research Edition
                  </p>
                  <p className="font-sans text-xs leading-relaxed text-white/80">
                    15 peer-reviewed papers spanning Economics, History, Defence Studies, Sports
                    Science, and Education (pp. 1–102).
                  </p>
                </div>

                <div
                  className="relative mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-white/15 pt-4 font-sans text-xs"
                  style={{ transform: "translateZ(22px)" }}
                >
                  <span className="text-white/80">English &amp; हिन्दी · ISSN: ID 77828</span>
                  <span className="inline-flex items-center gap-1 font-semibold text-[#F0C765] group-hover:translate-x-0.5 transition-transform">
                    <span>Explore Issue</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </div>
              </Link>

              {/* Floating 3D foreground badge */}
              <div
                style={{ transform: "translateZ(42px)" }}
                className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--line)] bg-[var(--surface)]/95 px-4 py-2.5 font-sans text-xs shadow-lg backdrop-blur-md"
              >
                <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--navy)]">
                  <ShieldCheck className="h-4 w-4 text-[var(--gold-text)]" aria-hidden="true" />
                  <span>Double-Blind Peer Reviewed</span>
                </span>
                <span className="text-[var(--muted)]">Monthly · Online</span>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}

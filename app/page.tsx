import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  FilePlus2,
  Globe2,
  ShieldCheck,
} from "lucide-react";
import { getVol1Issue1 } from "@/lib/content";
import { SITE_CONFIG } from "@/lib/site";
import { Button } from "@/components/ui/button";
import { Card, Badge } from "@/components/ui/card";
import { Reveal } from "@/components/ui/MotionPrimitives";
import { ArticleCard } from "@/components/issue/ArticleCard";
import { Hero3D } from "@/components/home/Hero3D";

export const metadata: Metadata = {
  title: `${SITE_CONFIG.name} (${SITE_CONFIG.shortName})`,
  description: SITE_CONFIG.description,
  alternates: { canonical: "/" },
};

export default function HomePage() {
  const { meta, articles } = getVol1Issue1();
  const featured = [articles[0], articles[5], articles[9]].filter(
    (item): item is NonNullable<typeof item> => Boolean(item)
  );

  const periodicalJsonLd = {
    "@context": "https://schema.org",
    "@type": "Periodical",
    name: SITE_CONFIG.name,
    alternateName: SITE_CONFIG.shortName,
    url: SITE_CONFIG.url,
    description: SITE_CONFIG.description,
    publisher: {
      "@type": "Organization",
      name: SITE_CONFIG.publisher,
      email: SITE_CONFIG.email,
      address: {
        "@type": "PostalAddress",
        addressLocality: "Bhopal",
        addressRegion: "Madhya Pradesh",
        addressCountry: "IN",
      },
    },
    inLanguage: ["en", "hi"],
    isAccessibleForFree: true,
  };

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(periodicalJsonLd) }}
      />

      {/* 3D Hero Section */}
      <Hero3D />

      {/* Quick Facts Strip */}
      <section
        aria-label="Journal quick facts"
        className="border-b border-[var(--line)] bg-[var(--surface)]"
      >
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-4 px-4 py-5 font-sans text-sm sm:grid-cols-3 sm:px-6 lg:grid-cols-5">
          <div className="col-span-2 sm:col-span-1">
            <span className="block text-xs font-semibold uppercase tracking-wider text-[var(--gold-text)]">
              Publication
            </span>
            <span className="mt-0.5 block font-semibold text-[var(--ink)]">
              {SITE_CONFIG.publisher}
            </span>
          </div>
          <div>
            <span className="block text-xs font-semibold uppercase tracking-wider text-[var(--gold-text)]">
              Frequency
            </span>
            <span className="mt-0.5 block font-semibold text-[var(--ink)]">
              {SITE_CONFIG.frequency}
            </span>
          </div>
          <div>
            <span className="block text-xs font-semibold uppercase tracking-wider text-[var(--gold-text)]">
              Format
            </span>
            <span className="mt-0.5 block font-semibold text-[var(--ink)]">
              {SITE_CONFIG.format} (Open Access)
            </span>
          </div>
          <div>
            <span className="block text-xs font-semibold uppercase tracking-wider text-[var(--gold-text)]">
              Languages
            </span>
            <span className="mt-0.5 block font-semibold text-[var(--ink)]">
              {SITE_CONFIG.languages}
            </span>
          </div>
          <div>
            <span className="block text-xs font-semibold uppercase tracking-wider text-[var(--gold-text)]">
              ISSN Status
            </span>
            <span className="mt-0.5 block font-semibold text-[var(--ink)]">
              {SITE_CONFIG.issnNote}
            </span>
          </div>
        </div>
      </section>

      {/* Latest Issue Preview */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <Reveal>
          <div className="flex flex-col gap-3 border-b border-[var(--line)] pb-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <Badge variant="gold">Current Issue</Badge>
              <h2 className="mt-2 font-display text-2xl font-bold text-[var(--navy)] sm:text-3xl">
                {meta.title}
              </h2>
              <p className="mt-1 text-base text-[var(--muted)]">{meta.subtitle}</p>
            </div>
            <Link
              href="/issues/vol-1-issue-1/"
              className="inline-flex min-h-[44px] items-center gap-1.5 font-sans text-sm font-semibold text-[var(--navy)] hover:underline"
            >
              <span>View all {meta.articleCount} articles</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </Reveal>

        <div className="mt-6 grid gap-5 lg:grid-cols-3">
          {featured.map((article) => (
            <ArticleCard key={article.id} article={article} compact />
          ))}
        </div>
      </section>

      {/* Scope, Review Process, Open Access */}
      <section className="border-t border-[var(--line)] bg-[var(--surface)]/40">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <Reveal>
            <div className="max-w-2xl">
              <p className="font-sans text-xs font-semibold uppercase tracking-widest text-[var(--gold-text)]">
                Editorial Standards
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold text-[var(--navy)] sm:text-3xl">
                One wheel, many spokes
              </h2>
              <p className="mt-2 text-base text-[var(--muted)]">
                The journal’s 24-spoke emblem reflects our commitment to uniting rigorous science,
                humanities scholarship, and interdisciplinary dialogue.
              </p>
            </div>
          </Reveal>

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            <Reveal delay={0.05}>
              <Card className="h-full p-6">
                <Globe2 className="h-7 w-7 text-[var(--gold-text)]" aria-hidden="true" />
                <h3 className="mt-4 font-display text-xl font-bold text-[var(--navy)]">Scope</h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
                  Physical, chemical and life sciences, environmental studies, technology,
                  languages, literature, history, education, and social sciences. Interdisciplinary
                  work is especially welcome.
                </p>
              </Card>
            </Reveal>

            <Reveal delay={0.1}>
              <Card className="h-full p-6">
                <ShieldCheck className="h-7 w-7 text-[var(--gold-text)]" aria-hidden="true" />
                <h3 className="mt-4 font-display text-xl font-bold text-[var(--navy)]">
                  Review process
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
                  Every manuscript goes through an initial editorial check and double-blind peer
                  review by at least two reviewers before acceptance.
                </p>
              </Card>
            </Reveal>

            <Reveal delay={0.15}>
              <Card className="h-full p-6">
                <CheckCircle2 className="h-7 w-7 text-[var(--gold-text)]" aria-hidden="true" />
                <h3 className="mt-4 font-display text-xl font-bold text-[var(--navy)]">
                  Open access
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
                  Articles are free to read and download. Authors keep copyright and publish under
                  a Creative Commons licence.
                </p>
              </Card>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Author Call-to-action Band */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="rounded-2xl border border-[var(--navy)]/20 bg-[var(--navy)] p-8 text-[var(--on-navy)] sm:p-10">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <p className="font-sans text-xs font-semibold uppercase tracking-widest opacity-80">
                Call for Papers · Monthly Publication
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold text-[var(--on-navy)] sm:text-3xl">
                Ready to submit your research to IJMSH?
              </h2>
              <p className="mt-2 font-sans text-sm leading-relaxed opacity-90">
                Submit your manuscript directly to a Volume &amp; Issue online, or review our
                formatting guidelines for original research (4,000–8,000 words), review articles,
                short communications, and book reviews.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Button asChild variant="gold" size="lg">
                <Link href="/submit/">
                  <FilePlus2 className="h-4 w-4" aria-hidden="true" />
                  <span>Submit Article</span>
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                size="lg"
                className="border-[var(--on-navy)]/50 text-[var(--on-navy)] hover:bg-white/10"
              >
                <Link href="/for-authors/">
                  <span>Author Guidelines</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

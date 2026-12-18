import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, CheckCircle2, Globe2, ShieldCheck } from "lucide-react";
import { SITE_CONFIG } from "@/lib/site";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "About the Journal",
  description: `Scope, double-blind peer review process, open access policy, and publication details of ${SITE_CONFIG.name} (${SITE_CONFIG.shortName}).`,
  alternates: { canonical: "/about/" },
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 space-y-12">
      <header className="border-b-2 border-[var(--gold)] pb-6">
        <p className="font-sans text-xs font-semibold uppercase tracking-widest text-[var(--gold-text)]">
          About {SITE_CONFIG.shortName}
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold text-[var(--navy)] sm:text-4xl">
          One wheel, many spokes
        </h1>
        <p className="mt-3 max-w-2xl text-lg text-[var(--muted)]">
          The journal’s logo reflects its approach: bringing together diverse academic disciplines
          under shared standards of scholarly rigour, clarity, and open access.
        </p>
      </header>

      <section className="grid gap-6 md:grid-cols-3">
        <Card className="p-6">
          <Globe2 className="h-6 w-6 text-[var(--gold-text)]" aria-hidden="true" />
          <h2 className="mt-3 font-display text-xl font-bold text-[var(--navy)]">Scope</h2>
          <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
            Physical, chemical and life sciences, environmental studies, technology, languages,
            literature, history, education, and social sciences. Interdisciplinary work is
            especially welcome.
          </p>
        </Card>

        <Card className="p-6">
          <ShieldCheck className="h-6 w-6 text-[var(--gold-text)]" aria-hidden="true" />
          <h2 className="mt-3 font-display text-xl font-bold text-[var(--navy)]">
            Review process
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
            Every manuscript goes through an initial editorial check and double-blind peer review
            by at least two reviewers.
          </p>
        </Card>

        <Card className="p-6">
          <CheckCircle2 className="h-6 w-6 text-[var(--gold-text)]" aria-hidden="true" />
          <h2 className="mt-3 font-display text-xl font-bold text-[var(--navy)]">Open access</h2>
          <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
            Articles are free to read and download. Authors keep copyright and publish under a
            Creative Commons licence.
          </p>
        </Card>
      </section>

      <section id="policies" className="scroll-mt-24 space-y-6">
        <h2 className="font-display text-2xl font-bold text-[var(--navy)]">
          Publication Particulars &amp; Policies
        </h2>
        <Card className="p-6 sm:p-8">
          <dl className="grid gap-6 sm:grid-cols-2 font-sans text-sm">
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-[var(--gold-text)]">
                Journal Title
              </dt>
              <dd className="mt-1 font-medium text-[var(--ink)]">{SITE_CONFIG.name}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-[var(--gold-text)]">
                Abbreviation
              </dt>
              <dd className="mt-1 font-medium text-[var(--ink)]">{SITE_CONFIG.shortName}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-[var(--gold-text)]">
                Publication Frequency &amp; Format
              </dt>
              <dd className="mt-1 font-medium text-[var(--ink)]">
                {SITE_CONFIG.frequency} · {SITE_CONFIG.format}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-[var(--gold-text)]">
                Languages Accepted
              </dt>
              <dd className="mt-1 font-medium text-[var(--ink)]">{SITE_CONFIG.languages}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-[var(--gold-text)]">
                ISSN Status
              </dt>
              <dd className="mt-1 font-medium text-[var(--ink)]">{SITE_CONFIG.issnNote}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-[var(--gold-text)]">
                Place of Publication
              </dt>
              <dd className="mt-1 font-medium text-[var(--ink)]">{SITE_CONFIG.location}</dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-xs font-semibold uppercase tracking-wider text-[var(--gold-text)]">
                Copyright &amp; Licensing
              </dt>
              <dd className="mt-1 text-[var(--muted)] leading-relaxed">
                IJMSH is committed to immediate open access. Authors retain copyright to their
                published articles and grant readers broad rights to read, cite, and share under a
                Creative Commons licence with proper attribution.
              </dd>
            </div>
          </dl>
        </Card>

        <div className="flex flex-wrap gap-3">
          <Button asChild variant="primary">
            <Link href="/issues/vol-1-issue-1/">
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              <span>Read Current Issue</span>
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/for-authors/">
              <span>Author Guidelines</span>
            </Link>
          </Button>
          <Button asChild variant="ghost">
            <Link href="/editorial-board/">
              <span>Meet the Editorial Board</span>
            </Link>
          </Button>
        </div>
      </section>
    </div>
  );
}

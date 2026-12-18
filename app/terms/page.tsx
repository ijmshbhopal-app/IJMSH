import type { Metadata } from "next";
import { SITE_CONFIG } from "@/lib/site";
import { Card } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Terms of Use",
  description: `Terms of use and open access licensing for ${SITE_CONFIG.name} (${SITE_CONFIG.shortName}).`,
  alternates: { canonical: "/terms/" },
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 space-y-8">
      <header className="border-b-2 border-[var(--gold)] pb-6">
        <p className="font-sans text-xs font-semibold uppercase tracking-widest text-[var(--gold-text)]">
          Policies
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold text-[var(--navy)]">Terms of Use</h1>
        <p className="mt-2 font-sans text-sm text-[var(--muted)]">
          Effective August 2026 · {SITE_CONFIG.name}
        </p>
      </header>

      <Card className="p-6 sm:p-8 space-y-5 text-base leading-relaxed text-[var(--ink)]">
        <section className="space-y-2">
          <h2 className="font-display text-xl font-bold text-[var(--navy)]">
            1. Open Access Journal Content
          </h2>
          <p>
            Published articles in {SITE_CONFIG.shortName} are free to read, share, and cite under a
            Creative Commons licence, provided full attribution is given to the author(s) and the
            journal. Authors retain copyright to their work.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-xl font-bold text-[var(--navy)]">
            2. Article Submissions
          </h2>
          <p>
            By submitting an article PDF to IJMSH, you confirm that the manuscript is original work
            or shared with full permission from all co-authors and copyright holders. All
            submissions remain in a moderation queue until reviewed and approved by the editorial
            board, after which they appear under their assigned Volume and Issue.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-xl font-bold text-[var(--navy)]">
            3. Editorial Contact
          </h2>
          <p>
            For copyright notices or takedown requests, write to{" "}
            <a href={`mailto:${SITE_CONFIG.email}`} className="text-[var(--navy)] underline">
              {SITE_CONFIG.email}
            </a>
            .
          </p>
        </section>
      </Card>
    </div>
  );
}

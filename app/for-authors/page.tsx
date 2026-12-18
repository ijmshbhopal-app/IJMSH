import type { Metadata } from "next";
import Link from "next/link";
import { FileCheck2, FileText, Mail } from "lucide-react";
import { SITE_CONFIG } from "@/lib/site";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "For Authors",
  description: `Manuscript submission guidelines, accepted article types, formatting requirements, and email instructions for ${SITE_CONFIG.shortName}.`,
  alternates: { canonical: "/for-authors/" },
};

export default function ForAuthorsPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 space-y-10">
      <header className="border-b-2 border-[var(--gold)] pb-6">
        <p className="font-sans text-xs font-semibold uppercase tracking-widest text-[var(--gold-text)]">
          For Authors
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold text-[var(--navy)] sm:text-4xl">
          What to send and when
        </h1>
        <p className="mt-2 max-w-2xl text-base text-[var(--muted)]">
          IJMSH publishes monthly in English, Hindi, and allied languages. Please review the
          preparation checklist below before submitting your manuscript.
        </p>
      </header>

      <section id="guidelines" className="grid gap-6 md:grid-cols-3 scroll-mt-24">
        <Card className="p-6">
          <FileText className="h-6 w-6 text-[var(--gold-text)]" aria-hidden="true" />
          <h2 className="mt-3 font-display text-xl font-bold text-[var(--navy)]">Article types</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 font-sans text-sm text-[var(--ink)]">
            <li>Original research (4,000–8,000 words)</li>
            <li>Review articles</li>
            <li>Short communications</li>
            <li>Book reviews</li>
          </ul>
        </Card>

        <Card className="p-6">
          <FileCheck2 className="h-6 w-6 text-[var(--gold-text)]" aria-hidden="true" />
          <h2 className="mt-3 font-display text-xl font-bold text-[var(--navy)]">
            Preparing your manuscript
          </h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 font-sans text-sm text-[var(--ink)]">
            <li>Word (.docx) file, abstract of up to 250 words</li>
            <li>3–6 keywords</li>
            <li>References in APA 7th style</li>
            <li>Similarity report below 15%</li>
          </ul>
        </Card>

        <Card className="p-6 flex flex-col justify-between">
          <div>
            <Mail className="h-6 w-6 text-[var(--gold-text)]" aria-hidden="true" />
            <h2 className="mt-3 font-display text-xl font-bold text-[var(--navy)]">Submit</h2>
            <p className="mt-3 font-sans text-sm leading-relaxed text-[var(--ink)]">
              Email your manuscript to{" "}
              <a
                href={`mailto:${SITE_CONFIG.email}`}
                className="font-semibold text-[var(--navy)] underline underline-offset-2"
              >
                {SITE_CONFIG.email}
              </a>{" "}
              with the subject &ldquo;Submission – [short title]&rdquo;. You will get a reply
              within seven days.
            </p>
          </div>
          <div className="mt-5 space-y-2.5">
            <Button asChild variant="gold" className="w-full">
              <Link href="/submit/">
                <span>Submit Article Online</span>
              </Link>
            </Button>
            <Button asChild variant="primary" className="w-full">
              <a href={`mailto:${SITE_CONFIG.email}?subject=Submission%20%E2%80%93%20`}>
                <Mail className="h-4 w-4" aria-hidden="true" />
                <span>Send Manuscript Email</span>
              </a>
            </Button>
          </div>
        </Card>
      </section>

      <Card className="p-6 sm:p-8 bg-[var(--surface-elevated)]/60">
        <h2 className="font-display text-xl font-bold text-[var(--navy)]">
          Peer Review &amp; Bilingual Submissions
        </h2>
        <p className="mt-2 font-sans text-sm leading-relaxed text-[var(--muted)]">
          Manuscripts written in Hindi (Devanagari script) should also include an English title,
          abstract (up to 250 words), and 3–6 keywords alongside the Hindi सारांश and मुख्य शब्द
          for indexing. Every submission undergoes initial editorial screening followed by
          double-blind peer review by at least two independent reviewers.
        </p>
        <div className="mt-4">
          <Link
            href="/contact/"
            className="font-sans text-sm font-semibold text-[var(--navy)] hover:underline"
          >
            Questions for the editorial office? Contact us →
          </Link>
        </div>
      </Card>
    </div>
  );
}

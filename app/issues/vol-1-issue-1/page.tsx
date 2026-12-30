import type { Metadata } from "next";
import Link from "next/link";
import { FilePlus2, Users } from "lucide-react";
import { getVol1Issue1 } from "@/lib/content";
import { SITE_CONFIG } from "@/lib/site";
import { IssueBrowser } from "@/components/issue/IssueBrowser";
import { Badge } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Volume-1 | Issue - 1 | November - 2026",
  description: `Inaugural issue of ${SITE_CONFIG.shortName}: peer-reviewed articles across science, humanities, and multidisciplinary studies.`,
  alternates: { canonical: "/issues/vol-1-issue-1/" },
};

export default function Vol1Issue1Page() {
  const { meta, articles } = getVol1Issue1();

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <div className="flex flex-col gap-4 border-b-2 border-[var(--gold)] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="gold">Current Issue</Badge>
            <Badge variant="outline">
              Vol. {meta.volume}, Issue {meta.issue} · {meta.dateLabel}
            </Badge>
            <Badge variant="outline">pp. {meta.pageRange}</Badge>
          </div>
          <h1 className="mt-3 font-display text-3xl font-bold text-[var(--navy)] sm:text-4xl">
            {meta.title}
          </h1>
          <p className="mt-2 max-w-2xl text-base text-[var(--muted)]">{meta.subtitle}</p>
          <div className="mt-4 flex flex-wrap items-center gap-4 font-sans text-sm">
            <Link
              href="/authors-index/"
              className="inline-flex min-h-[40px] items-center gap-1.5 font-semibold text-[var(--navy)] hover:underline"
            >
              <Users className="h-4 w-4 text-[var(--gold-text)]" aria-hidden="true" />
              <span>View Authors Index →</span>
            </Link>
          </div>
        </div>

        <Button asChild variant="gold" className="shrink-0 self-start sm:self-auto">
          <Link href="/submit/">
            <FilePlus2 className="h-4 w-4" aria-hidden="true" />
            <span>Submit Article</span>
          </Link>
        </Button>
      </div>

      <div className="mt-8">
        <IssueBrowser articles={articles} issueSlug="vol-1-issue-1" />
      </div>
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { FilePlus2 } from "lucide-react";
import { getIssueCatalogEntry } from "@/lib/issues-catalog";
import { SITE_CONFIG } from "@/lib/site";
import { IssueBrowser } from "@/components/issue/IssueBrowser";
import { Badge } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const issue = getIssueCatalogEntry("vol-1-issue-2")!;

export const metadata: Metadata = {
  title: issue.title,
  description: `${issue.title} of ${SITE_CONFIG.name} (${SITE_CONFIG.shortName}).`,
  alternates: { canonical: "/issues/vol-1-issue-2/" },
};

export default function Vol1Issue2Page() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <div className="flex flex-col gap-4 border-b-2 border-[var(--gold)] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline">
              Vol. {issue.volume}, Issue {issue.issue} · {issue.dateLabel}
            </Badge>
          </div>
          <h1 className="mt-3 font-display text-3xl font-bold text-[var(--navy)] sm:text-4xl">
            {issue.title}
          </h1>
          <p className="mt-2 max-w-2xl text-base text-[var(--muted)]">{issue.subtitle}</p>
        </div>

        <Button asChild variant="gold" className="shrink-0 self-start sm:self-auto">
          <Link href="/submit/">
            <FilePlus2 className="h-4 w-4" aria-hidden="true" />
            <span>Submit Article</span>
          </Link>
        </Button>
      </div>

      <div className="mt-8">
        <IssueBrowser articles={[]} issueSlug="vol-1-issue-2" />
      </div>
    </div>
  );
}

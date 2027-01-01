"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, Calendar, Download, FilePlus2, FileText, Users } from "lucide-react";
import { ISSUE_CATALOG } from "@/lib/issues-catalog";
import type { PublicSubmittedArticle } from "@/lib/types";
import { fetchApprovedArticles } from "@/lib/api-client";
import { Card, Badge } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const ARCHIVE_HIDDEN_SLUGS = new Set(["vol-1-issue-2", "vol-1-issue-3"]);

export function ArchiveVolumeList({ staticCountVol1 }: { staticCountVol1: number }) {
  const [uploadedByIssue, setUploadedByIssue] = React.useState<
    Record<string, PublicSubmittedArticle[]>
  >({});

  React.useEffect(() => {
    let active = true;
    fetchApprovedArticles({ limit: 100 })
      .then((items) => {
        if (!active) return;
        const grouped: Record<string, PublicSubmittedArticle[]> = {};
        for (const item of items) {
          if (!grouped[item.issue_slug]) grouped[item.issue_slug] = [];
          grouped[item.issue_slug]!.push(item);
        }
        setUploadedByIssue(grouped);
      })
      .catch(() => {
        // Ignore in static-only mode
      });
    return () => {
      active = false;
    };
  }, []);

  const visibleIssues = ISSUE_CATALOG.filter((issue) => !ARCHIVE_HIDDEN_SLUGS.has(issue.slug));

  return (
    <div className="space-y-6">
      {visibleIssues.map((issue) => {
        const uploaded = uploadedByIssue[issue.slug] || [];
        const baseCount = issue.slug === "vol-1-issue-1" ? staticCountVol1 : 0;
        const totalCount = baseCount + uploaded.length;

        return (
          <Card key={issue.slug} className="p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                {issue.isCurrent ? (
                  <Badge variant="gold">Current Issue</Badge>
                ) : (
                  <Badge variant="outline">Open for Submissions</Badge>
                )}
                <Badge variant="outline">
                  Vol. {issue.volume}, Issue {issue.issue}
                </Badge>
                {uploaded.length > 0 && (
                  <Badge variant="navy">
                    +{uploaded.length} approved {uploaded.length === 1 ? "submission" : "submissions"}
                  </Badge>
                )}
              </div>
              <span className="inline-flex items-center gap-1.5 font-sans text-xs font-medium text-[var(--muted)]">
                <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                {issue.dateLabel}
              </span>
            </div>

            <h2 className="mt-4 font-display text-2xl font-bold text-[var(--navy)]">
              <Link href={`/issues/${issue.slug}/`} className="hover:underline">
                {issue.title}
              </Link>
            </h2>
            <p className="mt-2 text-base text-[var(--muted)]">{issue.subtitle}</p>

            <div className="mt-5 flex flex-wrap items-center gap-4 font-sans text-xs text-[var(--muted)]">
              <span className="inline-flex items-center gap-1.5">
                <FileText className="h-4 w-4 text-[var(--gold-text)]" aria-hidden="true" />
                {totalCount} Published {totalCount === 1 ? "Article" : "Articles"}
              </span>
              {issue.slug === "vol-1-issue-1" && (
                <span className="inline-flex items-center gap-1.5">
                  <BookOpen className="h-4 w-4 text-[var(--gold-text)]" aria-hidden="true" />
                  Pages 1–102
                </span>
              )}
            </div>

            {uploaded.length > 0 && (
              <div className="mt-5 rounded-lg border border-[var(--line)] bg-[var(--bg)] p-4">
                <p className="font-sans text-xs font-semibold uppercase tracking-wider text-[var(--gold-text)]">
                  Recently Approved Articles in This Volume
                </p>
                <ul className="mt-2 space-y-2 font-sans text-sm">
                  {uploaded.slice(0, 4).map((art) => (
                    <li
                      key={art.id}
                      className="flex flex-wrap items-center justify-between gap-2 text-[var(--ink)]"
                    >
                      <div className="min-w-0">
                        <Link
                          href={`/issues/${issue.slug}/`}
                          className="font-medium text-[var(--navy)] hover:underline"
                        >
                          {art.title}
                        </Link>{" "}
                        <span className="text-xs text-[var(--muted)]">
                          — {art.authors.join(", ")} ({art.category})
                        </span>
                      </div>
                      <a
                        href={`/api/articles/${encodeURIComponent(art.id)}/pdf?download=1`}
                        download={art.original_filename}
                        className="inline-flex shrink-0 items-center gap-1 rounded border border-[var(--line)] bg-[var(--surface)] px-2.5 py-1 text-xs font-semibold text-[var(--navy)] hover:border-[var(--navy)]"
                      >
                        <Download className="h-3 w-3" aria-hidden="true" />
                        <span>Download PDF</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="mt-6 flex flex-wrap gap-3">
              <Button asChild variant="primary">
                <Link href={`/issues/${issue.slug}/`}>
                  <span>
                    {totalCount > 0 ? `Browse ${totalCount} articles` : "Open Issue Page"}
                  </span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
              {issue.slug === "vol-1-issue-1" && (
                <Button asChild variant="outline">
                  <Link href="/authors-index/">
                    <Users className="h-4 w-4" aria-hidden="true" />
                    <span>Authors Index</span>
                  </Link>
                </Button>
              )}
              <Button asChild variant="gold">
                <Link href="/submit/">
                  <FilePlus2 className="h-4 w-4" aria-hidden="true" />
                  <span>Submit Article</span>
                </Link>
              </Button>
            </div>
          </Card>
        );
      })}
    </div>
  );
}

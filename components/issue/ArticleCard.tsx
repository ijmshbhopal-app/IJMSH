"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, ChevronDown, ChevronUp, Download, Languages } from "lucide-react";
import type { Article } from "@/lib/types";
import { Card, Badge } from "@/components/ui/card";

export function ArticleCard({
  article,
  compact = false,
}: {
  article: Article;
  compact?: boolean;
}) {
  const [abstractOpen, setAbstractOpen] = React.useState(false);
  const [hindiOpen, setHindiOpen] = React.useState(false);

  const href = `/issues/vol-1-issue-1/${article.slug}/`;

  return (
    <Card className="p-5 sm:p-6 hover:-translate-y-0.5 hover:border-[var(--navy)]/35 hover:shadow-md">
      <div className="flex flex-wrap items-center justify-between gap-2 font-sans text-xs">
        <span className="font-semibold text-[var(--gold-text)]">
          {article.category}
          {article.discipline && article.discipline !== article.category
            ? ` · ${article.discipline}`
            : ""}
        </span>
        <span className="font-medium text-[var(--muted)]">
          No. {article.number} · pp. {article.pages}
        </span>
      </div>

      <h3 className="mt-2 font-display text-lg font-bold leading-snug text-[var(--navy)] sm:text-xl">
        <Link href={href} className="hover:underline underline-offset-4">
          {article.title}
        </Link>
      </h3>

      {article.originalTitle && (
        <p lang="hi" className="mt-1.5 text-sm text-[var(--muted)]">
          {article.originalTitle}
        </p>
      )}

      <div className="mt-3 space-y-0.5">
        <p className="font-sans text-sm font-semibold text-[var(--ink)]">
          {article.authors.join(", ")}
        </p>
        <p className="font-sans text-xs leading-relaxed text-[var(--muted)]">
          {article.affiliation}
        </p>
        {article.supervisor && (
          <p className="font-sans text-xs leading-relaxed text-[var(--muted)]">
            <span className="font-medium text-[var(--ink)]/80">Supervisor:</span>{" "}
            {article.supervisor}
          </p>
        )}
      </div>

      {!compact && (
        <div className="mt-4 border-t border-[var(--line)] pt-3">
          <button
            type="button"
            onClick={() => setAbstractOpen((v) => !v)}
            aria-expanded={abstractOpen}
            className="inline-flex min-h-[38px] items-center gap-1.5 font-sans text-xs font-semibold text-[var(--navy)] hover:underline cursor-pointer"
          >
            {abstractOpen ? (
              <ChevronUp className="h-4 w-4" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-4 w-4" aria-hidden="true" />
            )}
            <span>{abstractOpen ? "Hide Abstract & Keywords" : "Abstract & Keywords"}</span>
          </button>

          {abstractOpen && (
            <div className="mt-2.5 space-y-3">
              <p className="text-sm leading-relaxed text-[var(--ink)] text-justify">
                {article.abstract}
              </p>
              {article.keywords.length > 0 && (
                <p className="font-sans text-xs text-[var(--muted)]">
                  <strong className="text-[var(--ink)]">Keywords:</strong>{" "}
                  {article.keywords.join("; ")}
                </p>
              )}

              {article.abstractHindi && (
                <div className="border-t border-dashed border-[var(--line)] pt-2.5">
                  <button
                    type="button"
                    onClick={() => setHindiOpen((v) => !v)}
                    aria-expanded={hindiOpen}
                    lang="hi"
                    className="inline-flex min-h-[36px] items-center gap-1.5 text-xs font-semibold text-[var(--navy)] hover:underline cursor-pointer"
                  >
                    <Languages className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>सारांश (मूल हिन्दी)</span>
                    {hindiOpen ? (
                      <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                  </button>

                  {hindiOpen && (
                    <div className="mt-2 space-y-2">
                      <p lang="hi" className="text-sm text-[var(--ink)] text-justify">
                        {article.abstractHindi}
                      </p>
                      {article.keywordsHindi && article.keywordsHindi.length > 0 && (
                        <p lang="hi" className="text-xs text-[var(--muted)]">
                          <strong className="text-[var(--ink)]">मुख्य शब्द:</strong>{" "}
                          {article.keywordsHindi.join(", ")}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--line)]/70 pt-3">
        <div className="flex items-center gap-2">
          <Badge variant="outline">{article.language}</Badge>
          <span className="font-sans text-xs text-[var(--muted)]">{article.type}</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={`${href}?pdf=1`}
            aria-label={`Download PDF of ${article.title}`}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[var(--navy)]/25 bg-[var(--bg)] px-3 font-sans text-xs font-semibold text-[var(--navy)] transition-colors hover:border-[var(--navy)] hover:bg-[var(--chip)]"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>PDF</span>
          </Link>

          <Link
            href={href}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-2.5 font-sans text-xs font-semibold text-[var(--navy)] hover:bg-[var(--chip)]"
          >
            <span>Read full article</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </Card>
  );
}

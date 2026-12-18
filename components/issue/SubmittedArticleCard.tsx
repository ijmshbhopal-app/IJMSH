"use client";

import * as React from "react";
import { ChevronDown, ChevronUp, Download, Eye } from "lucide-react";
import type { PublicSubmittedArticle } from "@/lib/types";
import { formatBytes, formatDate } from "@/lib/utils";
import { Card, Badge } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export function SubmittedArticleCard({
  article,
  onPreview,
}: {
  article: PublicSubmittedArticle;
  onPreview: (article: PublicSubmittedArticle) => void;
}) {
  const [abstractOpen, setAbstractOpen] = React.useState(false);
  const downloadUrl = `/api/articles/${encodeURIComponent(article.id)}/pdf?download=1`;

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
          Vol. {article.volume}, Issue {article.issue_number} · {formatDate(article.created_at)}
        </span>
      </div>

      <h3 className="mt-2 font-display text-lg font-bold leading-snug text-[var(--navy)] sm:text-xl">
        {article.title}
      </h3>

      {article.original_title && (
        <p lang="hi" className="mt-1.5 text-sm text-[var(--muted)]">
          {article.original_title}
        </p>
      )}

      <div className="mt-3 space-y-0.5">
        <p className="font-sans text-sm font-semibold text-[var(--ink)]">
          {article.authors.join(", ")}
        </p>
        <p className="font-sans text-xs leading-relaxed text-[var(--muted)]">
          {article.affiliation}
        </p>
      </div>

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
            <p
              lang={article.language === "Hindi" ? "hi" : undefined}
              className="text-sm leading-relaxed text-[var(--ink)] text-justify"
            >
              {article.abstract}
            </p>
            {article.keywords.length > 0 && (
              <p className="font-sans text-xs text-[var(--muted)]">
                <strong className="text-[var(--ink)]">Keywords:</strong>{" "}
                {article.keywords.join("; ")}
              </p>
            )}
          </div>
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--line)]/70 pt-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="outline">{article.language}</Badge>
          <Badge variant="gold">PDF Submission</Badge>
          <span className="font-sans text-xs text-[var(--muted)]">
            {formatBytes(article.size_bytes)} · {article.download_count}{" "}
            {article.download_count === 1 ? "download" : "downloads"}
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" size="sm" onClick={() => onPreview(article)}>
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Preview PDF</span>
          </Button>
          <Button asChild variant="primary" size="sm">
            <a href={downloadUrl} download={article.original_filename}>
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Download PDF</span>
            </a>
          </Button>
        </div>
      </div>
    </Card>
  );
}

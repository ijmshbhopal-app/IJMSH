"use client";

import * as React from "react";
import Link from "next/link";
import { FilePlus2, Search, X } from "lucide-react";
import type { Article, PublicSubmittedArticle } from "@/lib/types";
import { fetchApprovedArticles } from "@/lib/api-client";
import { formatBytes } from "@/lib/utils";
import { ArticleCard } from "@/components/issue/ArticleCard";
import { SubmittedArticleCard } from "@/components/issue/SubmittedArticleCard";
import { PdfPreviewModal } from "@/components/issue/PdfPreviewModal";
import { Button } from "@/components/ui/button";

const CATEGORIES = ["All", "Science", "Humanities", "Multidisciplinary"] as const;
const LANGUAGES = ["All", "English", "Hindi"] as const;

export function IssueBrowser({
  articles,
  issueSlug = "vol-1-issue-1",
}: {
  articles: Article[];
  issueSlug?: string;
}) {
  const [category, setCategory] = React.useState<(typeof CATEGORIES)[number]>("All");
  const [language, setLanguage] = React.useState<(typeof LANGUAGES)[number]>("All");
  const [keyword, setKeyword] = React.useState("");
  const [uploadedArticles, setUploadedArticles] = React.useState<PublicSubmittedArticle[]>([]);
  const [previewArticle, setPreviewArticle] = React.useState<PublicSubmittedArticle | null>(null);

  React.useEffect(() => {
    let active = true;
    fetchApprovedArticles({ issue: issueSlug, limit: 100 })
      .then((items) => {
        if (active) setUploadedArticles(items);
      })
      .catch(() => {
        // Static-only mode or DB not yet configured: show static articles cleanly
      });
    return () => {
      active = false;
    };
  }, [issueSlug]);

  const filteredStatic = React.useMemo(() => {
    const q = keyword.trim().toLowerCase();
    return articles.filter((art) => {
      if (category !== "All" && art.category !== category) return false;
      if (language !== "All" && art.language !== language) return false;
      if (!q) return true;
      const haystack = [
        art.title,
        art.originalTitle || "",
        art.authors.join(" "),
        art.discipline,
        art.affiliation,
        art.abstract,
        art.abstractHindi || "",
        art.keywords.join(" "),
        (art.keywordsHindi || []).join(" "),
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [articles, category, language, keyword]);

  const filteredUploaded = React.useMemo(() => {
    const q = keyword.trim().toLowerCase();
    return uploadedArticles.filter((art) => {
      if (category !== "All" && art.category !== category) return false;
      if (language !== "All" && art.language !== language) return false;
      if (!q) return true;
      const haystack = [
        art.title,
        art.original_title || "",
        art.authors.join(" "),
        art.discipline,
        art.affiliation,
        art.abstract,
        art.keywords.join(" "),
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [uploadedArticles, category, language, keyword]);

  const totalCount = articles.length + uploadedArticles.length;
  const shownCount = filteredStatic.length + filteredUploaded.length;

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-4 sm:p-5 space-y-4">
        {/* Category chips + live counter */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div
            role="group"
            aria-label="Filter articles by category"
            className="flex flex-wrap gap-2"
          >
            {CATEGORIES.map((cat) => {
              const pressed = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={pressed}
                  onClick={() => setCategory(cat)}
                  className={`min-h-[44px] rounded-full border px-4 py-1.5 font-sans text-sm font-medium transition-colors cursor-pointer ${
                    pressed
                      ? "border-[var(--navy)] bg-[var(--navy)] text-[var(--on-navy)]"
                      : "border-[var(--line)] bg-[var(--bg)] text-[var(--ink)] hover:border-[var(--navy)]/50"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <p aria-live="polite" className="font-sans text-sm font-medium text-[var(--muted)]">
            {shownCount} of {totalCount} {totalCount === 1 ? "article" : "articles"}
          </p>
        </div>

        {/* Language filter + Keyword search */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div
            className="flex items-center gap-2"
            role="group"
            aria-label="Filter articles by language"
          >
            <span className="font-sans text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
              Language:
            </span>
            {LANGUAGES.map((lang) => {
              const pressed = language === lang;
              return (
                <button
                  key={lang}
                  type="button"
                  aria-pressed={pressed}
                  onClick={() => setLanguage(lang)}
                  className={`min-h-[40px] rounded-lg border px-3 py-1 font-sans text-xs font-semibold transition-colors cursor-pointer ${
                    pressed
                      ? "border-[var(--gold)] bg-[var(--gold)]/15 text-[var(--gold-text)]"
                      : "border-[var(--line)] bg-[var(--bg)] text-[var(--muted)] hover:text-[var(--ink)]"
                  }`}
                >
                  {lang}
                </button>
              );
            })}
          </div>

          <div className="relative flex-1 sm:max-w-sm">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="Filter by title, author, or keyword..."
              aria-label="Filter articles by keyword"
              className="min-h-[44px] w-full rounded-lg border border-[var(--line)] bg-[var(--bg)] pl-9 pr-9 font-sans text-sm text-[var(--ink)] placeholder:text-[var(--muted)] focus:border-[var(--navy)] focus:outline-none"
            />
            {keyword && (
              <button
                type="button"
                onClick={() => setKeyword("")}
                aria-label="Clear search filter"
                className="absolute right-2 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </div>

      {shownCount === 0 ? (
        <div className="rounded-xl border border-dashed border-[var(--line)] bg-[var(--surface)] px-6 py-12 text-center">
          <p className="font-display text-lg font-semibold text-[var(--navy)]">
            {totalCount === 0 ? "No articles published in this issue yet" : "No matching articles"}
          </p>
          <p className="mt-1 font-sans text-sm text-[var(--muted)]">
            {totalCount === 0
              ? "Submit a manuscript for this volume — approved submissions appear here automatically."
              : "Try clearing your keyword search or selecting \"All\" categories."}
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-3">
            {totalCount > 0 && (
              <button
                type="button"
                onClick={() => {
                  setCategory("All");
                  setLanguage("All");
                  setKeyword("");
                }}
                className="inline-flex min-h-[44px] items-center rounded-lg border border-[var(--navy)] px-4 font-sans text-sm font-semibold text-[var(--navy)] hover:bg-[var(--chip)] cursor-pointer"
              >
                Reset filters
              </button>
            )}
            <Button asChild variant="gold">
              <Link href="/submit/">
                <FilePlus2 className="h-4 w-4" aria-hidden="true" />
                <span>Submit Article to this Issue</span>
              </Link>
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredUploaded.map((article) => (
            <SubmittedArticleCard
              key={article.id}
              article={article}
              onPreview={setPreviewArticle}
            />
          ))}

          {filteredStatic.map((article) => (
            <ArticleCard key={article.id} article={article} />
          ))}
        </div>
      )}

      <PdfPreviewModal
        open={Boolean(previewArticle)}
        onOpenChange={(open) => {
          if (!open) setPreviewArticle(null);
        }}
        title={previewArticle?.title || ""}
        subtitle={
          previewArticle
            ? `${previewArticle.authors.join(", ")} · Vol. ${previewArticle.volume}, Issue ${previewArticle.issue_number} · ${formatBytes(previewArticle.size_bytes)}`
            : undefined
        }
        previewUrl={
          previewArticle ? `/api/articles/${encodeURIComponent(previewArticle.id)}/pdf` : null
        }
        downloadUrl={
          previewArticle
            ? `/api/articles/${encodeURIComponent(previewArticle.id)}/pdf?download=1`
            : null
        }
      />
    </div>
  );
}

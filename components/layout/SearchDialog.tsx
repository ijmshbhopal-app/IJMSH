"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, FileText, BookOpen, ArrowRight, Loader2 } from "lucide-react";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/card";
import type { PublicSubmittedArticle } from "@/lib/types";

export interface SearchIndexItem {
  id: string;
  number: number;
  slug: string;
  title: string;
  originalTitle?: string;
  authors: string[];
  category: string;
  discipline: string;
  language: string;
  pages: string;
  keywords: string[];
  abstractExcerpt: string;
}

export function SearchDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const router = useRouter();
  const [query, setQuery] = React.useState("");
  const [articles, setArticles] = React.useState<SearchIndexItem[]>([]);
  const [uploadedArticles, setUploadedArticles] = React.useState<PublicSubmittedArticle[]>([]);
  const [loadingIndex, setLoadingIndex] = React.useState(false);
  const [loadingUploaded, setLoadingUploaded] = React.useState(false);

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        onOpenChange(!open);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onOpenChange]);

  React.useEffect(() => {
    if (!open || articles.length > 0) return;
    let active = true;
    setLoadingIndex(true);
    fetch("/search-index.json")
      .then((res) => (res.ok ? res.json() : []))
      .then((data: SearchIndexItem[]) => {
        if (active && Array.isArray(data)) setArticles(data);
      })
      .catch(() => {
        // Ignore if index unavailable
      })
      .finally(() => {
        if (active) setLoadingIndex(false);
      });
    return () => {
      active = false;
    };
  }, [open, articles.length]);

  React.useEffect(() => {
    if (!open) return;
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setUploadedArticles([]);
      return;
    }
    const controller = new AbortController();
    const timer = setTimeout(() => {
      setLoadingUploaded(true);
      fetch(`/api/articles?q=${encodeURIComponent(trimmed)}&limit=5`, {
        signal: controller.signal,
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((data: { items?: PublicSubmittedArticle[] } | null) => {
          if (data && Array.isArray(data.items)) {
            setUploadedArticles(data.items);
          } else {
            setUploadedArticles([]);
          }
        })
        .catch(() => {
          setUploadedArticles([]);
        })
        .finally(() => setLoadingUploaded(false));
    }, 220);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [open, query]);

  const filteredArticles = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return articles.slice(0, 6);
    return articles
      .filter((item) => {
        const haystack = [
          item.title,
          item.originalTitle || "",
          item.authors.join(" "),
          item.category,
          item.discipline,
          item.keywords.join(" "),
          item.abstractExcerpt,
        ]
          .join(" ")
          .toLowerCase();
        return haystack.includes(q);
      })
      .slice(0, 8);
  }, [articles, query]);

  const handleNavigate = (href: string) => {
    onOpenChange(false);
    router.push(href);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="p-0 overflow-hidden max-w-2xl">
        <div className="sr-only">
          <DialogTitle>Search IJMSH Articles</DialogTitle>
          <DialogDescription>
            Search published articles across volumes and issues.
          </DialogDescription>
        </div>

        <div className="flex items-center gap-3 border-b border-[var(--line)] px-4 py-3 pr-14">
          <Search className="h-5 w-5 shrink-0 text-[var(--muted)]" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search articles, authors, Hindi titles, or keywords..."
            aria-label="Search journal articles"
            autoFocus
            className="w-full bg-transparent font-sans text-sm text-[var(--ink)] placeholder:text-[var(--muted)] focus:outline-none"
          />
        </div>

        <div className="max-h-[65vh] overflow-y-auto p-4 space-y-5">
          <div>
            <div className="mb-2 flex items-center justify-between font-sans text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
              <span>Journal Articles (Vol. 1, Issue 1)</span>
              {loadingIndex && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            </div>

            {filteredArticles.length === 0 ? (
              <p className="py-4 text-center font-sans text-sm text-[var(--muted)]">
                No matching journal articles found.
              </p>
            ) : (
              <ul className="space-y-1.5">
                {filteredArticles.map((art) => (
                  <li key={art.id}>
                    <button
                      type="button"
                      onClick={() => handleNavigate(`/issues/vol-1-issue-1/${art.slug}/`)}
                      className="w-full rounded-lg border border-transparent px-3 py-2.5 text-left transition-colors hover:border-[var(--line)] hover:bg-[var(--chip)] cursor-pointer"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 font-sans text-xs font-medium text-[var(--gold-text)]">
                          <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                          No. {art.number} · {art.category} · {art.discipline}
                        </span>
                        <Badge variant="outline">{art.language}</Badge>
                      </div>
                      <p className="mt-1 font-display text-sm font-semibold text-[var(--navy)]">
                        {art.title}
                      </p>
                      {art.originalTitle && (
                        <p
                          lang="hi"
                          className="mt-0.5 text-xs text-[var(--muted)] line-clamp-1"
                        >
                          {art.originalTitle}
                        </p>
                      )}
                      <p className="mt-0.5 font-sans text-xs text-[var(--muted)]">
                        {art.authors.join(", ")} · pp. {art.pages}
                      </p>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {query.trim().length >= 2 && (
            <div className="border-t border-[var(--line)] pt-4">
              <div className="mb-2 flex items-center justify-between font-sans text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                <span>Approved Issue Submissions</span>
                {loadingUploaded && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              </div>
              {uploadedArticles.length === 0 ? (
                <p className="py-2 font-sans text-xs text-[var(--muted)]">
                  {loadingUploaded
                    ? "Searching approved submissions..."
                    : "No matching submitted articles in issues."}
                </p>
              ) : (
                <ul className="space-y-1.5">
                  {uploadedArticles.map((art) => (
                    <li key={art.id}>
                      <button
                        type="button"
                        onClick={() => handleNavigate(`/issues/${art.issue_slug}/`)}
                        className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left hover:bg-[var(--chip)] cursor-pointer"
                      >
                        <div className="min-w-0">
                          <p className="flex items-center gap-1.5 truncate font-sans text-sm font-medium text-[var(--navy)]">
                            <FileText className="h-4 w-4 shrink-0 text-[var(--gold-text)]" />
                            <span className="truncate">{art.title}</span>
                          </p>
                          <p className="font-sans text-xs text-[var(--muted)]">
                            Vol. {art.volume}, Issue {art.issue_number} · {art.category} ·{" "}
                            {art.authors.join(", ")}
                          </p>
                        </div>
                        <ArrowRight className="h-4 w-4 shrink-0 text-[var(--muted)]" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          <div className="flex items-center justify-between border-t border-[var(--line)] pt-3 font-sans text-xs text-[var(--muted)]">
            <span>Tip: Press Esc to close</span>
            <Link
              href="/issues/"
              onClick={() => onOpenChange(false)}
              className="font-medium text-[var(--navy)] hover:underline"
            >
              Browse all Issues &amp; Archive →
            </Link>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

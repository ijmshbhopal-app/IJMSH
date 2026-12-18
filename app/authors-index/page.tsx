import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen } from "lucide-react";
import { getAuthorsIndex } from "@/lib/content";
import { SITE_CONFIG } from "@/lib/site";
import { Card, Badge } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Authors Index",
  description: `Alphabetical index of authors published in ${SITE_CONFIG.name} (${SITE_CONFIG.shortName}).`,
  alternates: { canonical: "/authors-index/" },
};

export default function AuthorsIndexPage() {
  const entries = getAuthorsIndex();

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <div className="border-b border-[var(--line)] pb-6">
        <p className="font-sans text-xs font-semibold uppercase tracking-widest text-[var(--gold-text)]">
          Contributors
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold text-[var(--navy)] sm:text-4xl">
          Alphabetical Authors Index
        </h1>
        <p className="mt-2 max-w-2xl text-base text-[var(--muted)]">
          All {entries.length} authors featured in Volume 1, Issue 1 (November 2026) with links to
          their published articles.
        </p>
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {entries.map((entry) => (
          <Card key={entry.author} className="p-5 flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-xl font-bold text-[var(--navy)]">
                  {entry.author}
                </h2>
                <Badge variant="gold">
                  {entry.articles.length}{" "}
                  {entry.articles.length === 1 ? "article" : "articles"}
                </Badge>
              </div>
              <p className="mt-1 font-sans text-xs leading-relaxed text-[var(--muted)]">
                {entry.affiliation}
              </p>

              <ul className="mt-4 space-y-2 border-t border-[var(--line)] pt-3">
                {entry.articles.map((art) => (
                  <li key={art.id}>
                    <Link
                      href={`/issues/vol-1-issue-1/${art.slug}/`}
                      className="group flex items-start justify-between gap-2 rounded-lg p-1.5 -mx-1.5 hover:bg-[var(--chip)]"
                    >
                      <span className="font-sans text-sm text-[var(--ink)] group-hover:text-[var(--navy)]">
                        <span className="font-semibold text-[var(--gold-text)]">
                          No. {art.number}
                        </span>{" "}
                        · {art.title}{" "}
                        <span className="text-xs text-[var(--muted)]">(pp. {art.pages})</span>
                      </span>
                      <ArrowRight
                        className="mt-1 h-4 w-4 shrink-0 text-[var(--muted)] group-hover:text-[var(--navy)]"
                        aria-hidden="true"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </Card>
        ))}
      </div>

      <div className="mt-10 text-center">
        <Link
          href="/issues/vol-1-issue-1/"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[var(--navy)] px-5 py-2.5 font-sans text-sm font-semibold text-[var(--navy)] hover:bg-[var(--chip)]"
        >
          <BookOpen className="h-4 w-4" aria-hidden="true" />
          <span>Back to Volume 1, Issue 1</span>
        </Link>
      </div>
    </div>
  );
}

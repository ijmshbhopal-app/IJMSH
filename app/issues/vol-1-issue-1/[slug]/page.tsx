import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, BookOpen, List } from "lucide-react";
import { getArticleBySlug, getVol1Issue1 } from "@/lib/content";
import {
  buildArticlePdfFilename,
  formatApaCitation,
  processArticleHtml,
} from "@/lib/article-utils";
import { SITE_CONFIG } from "@/lib/site";
import { Badge } from "@/components/ui/card";
import { CiteCopyBox } from "@/components/issue/CiteCopyBox";
import { ArticlePdfButton } from "@/components/issue/ArticlePdfButton";

export function generateStaticParams() {
  const { articles } = getVol1Issue1();
  return articles.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticleBySlug(slug);
  if (!article) {
    return { title: "Article Not Found" };
  }

  const [firstPage = "", lastPage = ""] = article.pages.split(/[–-]/).map((s) => s.trim());
  const canonicalPath = `/issues/vol-1-issue-1/${article.slug}/`;
  const fullUrl = `${SITE_CONFIG.url}${canonicalPath}`;

  return {
    title: article.title,
    description: article.abstract.slice(0, 160),
    alternates: { canonical: canonicalPath },
    openGraph: {
      type: "article",
      title: article.title,
      description: article.abstract.slice(0, 200),
      url: fullUrl,
      publishedTime: "2026-11-01",
      authors: article.authors,
    },
    other: {
      citation_title: article.title,
      citation_author: article.authors,
      citation_publication_date: "2026/11/01",
      citation_journal_title: SITE_CONFIG.name,
      citation_journal_abbrev: SITE_CONFIG.shortName,
      citation_volume: "1",
      citation_issue: "1",
      citation_firstpage: firstPage,
      citation_lastpage: lastPage || firstPage,
      citation_language: article.language === "Hindi" ? "hi" : "en",
      citation_fulltext_html_url: fullUrl,
      citation_publisher: SITE_CONFIG.name,
    },
  };
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { meta, articles } = getVol1Issue1();
  const index = articles.findIndex((a) => a.slug === slug);
  if (index === -1) notFound();

  const article = articles[index]!;
  const prevArticle = index > 0 ? articles[index - 1] : undefined;
  const nextArticle = index < articles.length - 1 ? articles[index + 1] : undefined;

  const { html, toc } = processArticleHtml(article.bodyHtml);
  const citation = formatApaCitation(article);
  const canonicalUrl = `${SITE_CONFIG.url}/issues/vol-1-issue-1/${article.slug}/`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ScholarlyArticle",
    headline: article.title,
    ...(article.originalTitle ? { alternativeHeadline: article.originalTitle } : {}),
    author: article.authors.map((name) => ({
      "@type": "Person",
      name,
      affiliation: {
        "@type": "Organization",
        name: article.affiliation,
      },
    })),
    datePublished: "2026-11-01",
    inLanguage: article.language === "Hindi" ? "hi" : "en",
    isPartOf: {
      "@type": "PublicationIssue",
      issueNumber: "1",
      datePublished: "2026-11-01",
      isPartOf: {
        "@type": "PublicationVolume",
        volumeNumber: "1",
        isPartOf: {
          "@type": "Periodical",
          name: SITE_CONFIG.name,
        },
      },
    },
    pagination: article.pages,
    keywords: [...article.keywords, ...(article.keywordsHindi || [])].join(", "),
    url: canonicalUrl,
  };

  return (
    <article className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="no-print mb-6 font-sans text-xs text-[var(--muted)]">
        <ol className="flex flex-wrap items-center gap-1.5">
          <li>
            <Link href="/" className="hover:text-[var(--navy)]">
              Home
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link href="/issues/vol-1-issue-1/" className="hover:text-[var(--navy)]">
              {meta.title}
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li className="font-semibold text-[var(--navy)]">Article No. {article.number}</li>
        </ol>
      </nav>

      {/* Print-only Journal Masthead */}
      <div className="hidden print:block mb-5 border-b border-[var(--line)] pb-3 font-sans text-xs text-[var(--muted)]">
        <p className="font-bold uppercase tracking-wider text-[var(--navy)]">
          {SITE_CONFIG.name} ({SITE_CONFIG.shortName})
        </p>
        <p>
          {meta.title} · Article No. {article.number} · pp. {article.pages} · {canonicalUrl}
        </p>
      </div>

      {/* Article Header */}
      <header className="border-b-2 border-[var(--gold)] pb-7">
        <div className="flex flex-wrap items-center gap-2 font-sans text-xs">
          <Badge variant="gold">
            {article.category}
            {article.discipline && article.discipline !== article.category
              ? ` · ${article.discipline}`
              : ""}
          </Badge>
          <Badge variant="outline">
            No. {article.number} · pp. {article.pages}
          </Badge>
          <Badge variant="outline">
            {article.language} · {article.type}
          </Badge>
        </div>

        <h1 className="mt-4 font-display text-2xl font-bold leading-tight text-[var(--navy)] sm:text-4xl">
          {article.title}
        </h1>

        {article.originalTitle && (
          <p lang="hi" className="mt-2.5 text-lg font-semibold text-[var(--muted)]">
            {article.originalTitle}
          </p>
        )}

        <div className="mt-5 space-y-1 font-sans">
          <p className="text-base font-semibold text-[var(--ink)]">
            {article.authors.join(", ")}
          </p>
          <p className="text-sm text-[var(--muted)]">{article.affiliation}</p>
          {article.supervisor && (
            <p className="text-sm text-[var(--muted)]">
              <strong className="text-[var(--ink)]">Supervisor:</strong> {article.supervisor}
            </p>
          )}
        </div>

        <div className="no-print mt-5 flex flex-wrap items-center gap-3">
          <ArticlePdfButton
            articleNumber={article.number}
            slug={article.slug}
            autoPrint
            label="PDF"
            variant="primary"
          />
          <span className="font-sans text-xs text-[var(--muted)]">
            Save a formatted PDF copy for offline reading
          </span>
        </div>
      </header>

      {/* Main layout: TOC + Reading column */}
      <div className="mt-8 grid gap-10 lg:grid-cols-[260px_1fr]">
        {/* Table of contents sidebar */}
        <aside className="no-print lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-4">
            <h2 className="flex items-center gap-2 font-sans text-xs font-bold uppercase tracking-wider text-[var(--navy)]">
              <List className="h-4 w-4 text-[var(--gold-text)]" aria-hidden="true" />
              <span>Contents</span>
            </h2>
            <nav aria-label="Article table of contents" className="mt-3">
              <ul className="space-y-1.5 font-sans text-xs">
                <li>
                  <a
                    href="#abstract"
                    className="block rounded px-2 py-1 text-[var(--muted)] hover:bg-[var(--chip)] hover:text-[var(--navy)]"
                  >
                    Abstract &amp; Keywords
                  </a>
                </li>
                {toc.map((item) => (
                  <li key={item.id}>
                    <a
                      href={`#${item.id}`}
                      lang={article.language === "Hindi" ? "hi" : undefined}
                      className="block rounded px-2 py-1 text-[var(--muted)] hover:bg-[var(--chip)] hover:text-[var(--navy)] line-clamp-2"
                    >
                      {item.title}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
            <div className="mt-4 border-t border-[var(--line)] pt-3">
              <Link
                href="/issues/vol-1-issue-1/"
                className="inline-flex items-center gap-1.5 font-sans text-xs font-semibold text-[var(--navy)] hover:underline"
              >
                <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                <span>All {articles.length} articles</span>
              </Link>
            </div>
          </div>
        </aside>

        {/* Readable max ~70ch body column */}
        <div className="min-w-0 max-w-[70ch] space-y-8">
          {/* Abstract box */}
          <section
            id="abstract"
            className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-5 sm:p-6 space-y-4"
          >
            <div>
              <h2 className="font-sans text-xs font-bold uppercase tracking-wider text-[var(--gold-text)]">
                Abstract
              </h2>
              <p className="mt-2 text-base leading-relaxed text-[var(--ink)] text-justify">
                {article.abstract}
              </p>
              {article.keywords.length > 0 && (
                <p className="mt-3 font-sans text-xs text-[var(--muted)]">
                  <strong className="text-[var(--ink)]">Keywords:</strong>{" "}
                  {article.keywords.join("; ")}
                </p>
              )}
            </div>

            {article.abstractHindi && (
              <div className="border-t border-dashed border-[var(--line)] pt-4">
                <h2 lang="hi" className="text-sm font-bold text-[var(--navy)]">
                  सारांश (मूल हिन्दी)
                </h2>
                <p lang="hi" className="mt-2 text-sm text-[var(--ink)] text-justify">
                  {article.abstractHindi}
                </p>
                {article.keywordsHindi && article.keywordsHindi.length > 0 && (
                  <p lang="hi" className="mt-2.5 text-xs text-[var(--muted)]">
                    <strong className="text-[var(--ink)]">मुख्य शब्द:</strong>{" "}
                    {article.keywordsHindi.join(", ")}
                  </p>
                )}
              </div>
            )}
          </section>

          {/* How to cite */}
          <CiteCopyBox
            citation={citation}
            pdfFilename={buildArticlePdfFilename(article.number, article.slug)}
          />

          {/* Full Paper Body */}
          <section
            aria-label="Full paper text"
            lang={article.language === "Hindi" ? "hi" : undefined}
            className="article-prose"
            dangerouslySetInnerHTML={{ __html: html }}
          />

          {/* Prev / Next Navigation */}
          <nav
            aria-label="Article navigation"
            className="no-print grid gap-4 border-t border-[var(--line)] pt-8 sm:grid-cols-2"
          >
            {prevArticle ? (
              <Link
                href={`/issues/vol-1-issue-1/${prevArticle.slug}/`}
                className="group rounded-xl border border-[var(--line)] bg-[var(--surface)] p-4 transition-colors hover:border-[var(--navy)]"
              >
                <span className="inline-flex items-center gap-1 font-sans text-xs font-semibold text-[var(--muted)] group-hover:text-[var(--navy)]">
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  Previous Article (No. {prevArticle.number})
                </span>
                <p className="mt-1 font-display text-sm font-bold text-[var(--navy)] line-clamp-2">
                  {prevArticle.title}
                </p>
              </Link>
            ) : (
              <div />
            )}

            {nextArticle && (
              <Link
                href={`/issues/vol-1-issue-1/${nextArticle.slug}/`}
                className="group rounded-xl border border-[var(--line)] bg-[var(--surface)] p-4 text-right transition-colors hover:border-[var(--navy)]"
              >
                <span className="inline-flex items-center justify-end gap-1 font-sans text-xs font-semibold text-[var(--muted)] group-hover:text-[var(--navy)]">
                  Next Article (No. {nextArticle.number})
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <p className="mt-1 font-display text-sm font-bold text-[var(--navy)] line-clamp-2">
                  {nextArticle.title}
                </p>
              </Link>
            )}
          </nav>
        </div>
      </div>
    </article>
  );
}

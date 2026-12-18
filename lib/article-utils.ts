import type { Article } from "@/lib/types";

export interface TocItem {
  id: string;
  title: string;
}

export function processArticleHtml(bodyHtml: string): {
  html: string;
  toc: TocItem[];
} {
  const toc: TocItem[] = [];
  let headingCounter = 0;

  // Wrap tables for responsive horizontal scrolling
  let processed = bodyHtml.replace(/<table([\s\S]*?)<\/table>/gi, (match) => {
    return `<div class="table-scroll" role="region" aria-label="Data table" tabindex="0">${match}</div>`;
  });

  // Promote standalone bold-only paragraphs to semantic <h2> headings for TOC navigation
  processed = processed.replace(
    /<p><strong>([^<]{2,110})<\/strong><\/p>/gi,
    (_full, rawHeading: string) => {
      const clean = rawHeading.replace(/[:\-\s]+$/, "").trim();
      if (!clean || clean.length > 95) {
        return `<p><strong>${rawHeading}</strong></p>`;
      }
      headingCounter += 1;
      const id = `sec-${headingCounter}`;
      toc.push({ id, title: clean });
      return `<h2 id="${id}">${rawHeading}</h2>`;
    }
  );

  return { html: processed, toc };
}

export function formatApaCitation(article: Article): string {
  const authors = article.authors.join(", ");
  return `${authors} (2026). ${article.title}. Indian Journal of Multidisciplinary Science & Humanities, 1(1), ${article.pages}.`;
}

export function buildArticlePdfFilename(articleNumber: number, slug: string): string {
  const safeSlug = slug.replace(/[^a-zA-Z0-9-]+/g, "-").slice(0, 60);
  return `IJMSH-Vol1-Issue1-No-${articleNumber}-${safeSlug}`;
}

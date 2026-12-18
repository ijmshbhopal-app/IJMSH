import issue1Data from "@/content/issues/vol-1-issue-1.json";
import boardData from "@/content/editorial-board.json";
import type { Article, EditorialBoardData, IssueData } from "@/lib/types";

export function getVol1Issue1(): IssueData {
  return issue1Data as IssueData;
}

export function getAllIssues(): IssueData[] {
  return [getVol1Issue1()];
}

export function getArticleBySlug(slug: string): Article | undefined {
  return getVol1Issue1().articles.find((a) => a.slug === slug);
}

export function getEditorialBoard(): EditorialBoardData {
  return boardData as EditorialBoardData;
}

export interface AuthorIndexEntry {
  author: string;
  affiliation: string;
  articles: Article[];
}

export function getAuthorsIndex(): AuthorIndexEntry[] {
  const articles = getVol1Issue1().articles;
  const map = new Map<string, AuthorIndexEntry>();

  for (const article of articles) {
    for (const author of article.authors) {
      const existing = map.get(author);
      if (existing) {
        existing.articles.push(article);
      } else {
        map.set(author, {
          author,
          affiliation: article.affiliation,
          articles: [article],
        });
      }
    }
  }

  return Array.from(map.values()).sort((a, b) => a.author.localeCompare(b.author));
}

export type ArticleCategory = "Science" | "Humanities" | "Multidisciplinary";

export interface Article {
  id: string;
  number: number;
  slug: string;
  category: ArticleCategory;
  discipline: string;
  pages: string;
  title: string;
  originalTitle?: string;
  authors: string[];
  affiliation: string;
  supervisor?: string;
  language: "English" | "Hindi";
  type: string;
  abstract: string;
  abstractHindi?: string;
  keywords: string[];
  keywordsHindi?: string[];
  bodyHtml: string;
}

export interface IssueMeta {
  id: string;
  slug: string;
  title: string;
  volume: number;
  issue: number;
  dateLabel: string;
  publishedDate: string;
  subtitle: string;
  pageRange: string;
  articleCount: number;
}

export interface IssueData {
  meta: IssueMeta;
  articles: Article[];
}

export interface BoardMember {
  name: string;
  discipline: string;
  institution: string;
  phone?: string;
  email?: string;
  photo?: string;
  lang?: "hi";
}

export interface EditorialLeader {
  name: string;
  role: string;
  designation?: string;
  location: string;
  email?: string;
  phone?: string;
  orcid?: string;
  photo?: string;
}

export interface EditorialBoardData {
  editorInChief: EditorialLeader;
  coEditorInChief?: EditorialLeader;
  editors?: EditorialLeader[];
  members: BoardMember[];
}

export type ArticleLanguage = "English" | "Hindi" | "Other";

export type SubmissionStatus = "pending" | "approved" | "rejected";

export interface PublicSubmittedArticle {
  id: string;
  issue_slug: string;
  volume: number;
  issue_number: number;
  title: string;
  original_title: string | null;
  authors: string[];
  affiliation: string;
  category: ArticleCategory;
  discipline: string;
  language: ArticleLanguage;
  abstract: string;
  keywords: string[];
  original_filename: string;
  size_bytes: number;
  download_count: number;
  created_at: string;
}

export interface AdminSubmittedArticle extends PublicSubmittedArticle {
  uploader_email: string;
  status: SubmissionStatus;
  reviewed_at: string | null;
}

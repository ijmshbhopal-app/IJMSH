import { z } from "zod";
import { ISSUE_SLUGS } from "./issues-catalog";

export const ARTICLE_CATEGORIES = ["Science", "Humanities", "Multidisciplinary"] as const;

export const ARTICLE_LANGUAGES = ["English", "Hindi", "Other"] as const;

export const MAX_PDF_BYTES = 20 * 1024 * 1024; // 20 MB

export const articleSubmissionSchema = z.object({
  title: z
    .string()
    .trim()
    .min(5, "Article title must be at least 5 characters")
    .max(220, "Article title must be 220 characters or fewer"),
  originalTitle: z
    .string()
    .trim()
    .max(220, "Original-language title must be 220 characters or fewer")
    .optional()
    .default(""),
  authors: z
    .string()
    .trim()
    .min(2, "Author name(s) are required")
    .max(160, "Author field must be 160 characters or fewer"),
  affiliation: z
    .string()
    .trim()
    .min(3, "Institutional affiliation is required")
    .max(240, "Affiliation must be 240 characters or fewer"),
  uploaderEmail: z
    .string()
    .trim()
    .email("Please enter a valid email address")
    .max(160, "Email is too long"),
  issueSlug: z.enum(ISSUE_SLUGS, {
    message: "Please select a target volume and issue",
  }),
  category: z.enum(ARTICLE_CATEGORIES, {
    message: "Please select a category",
  }),
  discipline: z
    .string()
    .trim()
    .min(2, "Discipline is required (e.g., Economics, History, Physics)")
    .max(80, "Discipline must be 80 characters or fewer"),
  language: z.enum(ARTICLE_LANGUAGES, {
    message: "Please select a language",
  }),
  abstract: z
    .string()
    .trim()
    .min(20, "Please provide a brief abstract (at least 20 characters)")
    .max(2000, "Abstract must be 2000 characters or fewer"),
  keywords: z
    .array(z.string().trim().min(1).max(40))
    .max(6, "Maximum 6 keywords allowed")
    .optional()
    .default([]),
  copyrightConfirmed: z.literal(true, {
    message: "You must confirm originality and permission to publish this manuscript",
  }),
});

export type ArticleSubmissionMetadata = z.infer<typeof articleSubmissionSchema>;

export const contactFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Please enter your name")
    .max(100, "Name must be 100 characters or fewer"),
  email: z
    .string()
    .trim()
    .email("Please enter a valid email address")
    .max(160, "Email is too long"),
  subject: z
    .string()
    .trim()
    .min(3, "Subject must be at least 3 characters")
    .max(160, "Subject must be 160 characters or fewer"),
  message: z
    .string()
    .trim()
    .min(10, "Message must be at least 10 characters")
    .max(2000, "Message must be 2000 characters or fewer"),
});

export type ContactFormValues = z.infer<typeof contactFormSchema>;

export const adminLoginSchema = z.object({
  username: z.string().trim().min(1, "Username is required").max(80),
  password: z.string().min(1, "Password is required").max(160),
});

export type AdminLoginValues = z.infer<typeof adminLoginSchema>;

/**
 * Checks whether the provided bytes start with the `%PDF-` magic header (0x25 0x50 0x44 0x46 0x2D).
 */
export function hasPdfMagicBytes(bytes: Uint8Array): boolean {
  if (bytes.length < 5) return false;
  return (
    bytes[0] === 0x25 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x44 &&
    bytes[3] === 0x46 &&
    bytes[4] === 0x2d
  );
}

/**
 * Strips HTML-like angle brackets and control characters, collapses excessive whitespace, and trims to maxLen.
 */
export function sanitizePlainText(input: string, maxLen: number): string {
  return input
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/[<>]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLen);
}

/**
 * Produces a safe ASCII PDF filename suitable for Content-Disposition headers.
 */
export function sanitizePdfFilename(filename: string): string {
  const base =
    filename
      .split(/[/\\]/)
      .pop()
      ?.replace(/\.pdf$/i, "") || "article";
  const safe = base
    .replace(/[^a-zA-Z0-9._-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
  return `${safe || "article"}.pdf`;
}

/**
 * Parses comma-separated keyword input into at most 6 sanitized keywords.
 */
export function parseKeywordList(raw: string): string[] {
  return raw
    .split(",")
    .map((k) => sanitizePlainText(k, 40))
    .filter(Boolean)
    .slice(0, 6);
}

/**
 * Splits comma-separated author string into normalized author names.
 */
export function parseAuthorList(raw: string): string[] {
  return raw
    .split(/,\s*/)
    .map((a) => sanitizePlainText(a, 80))
    .filter(Boolean)
    .slice(0, 10);
}

import { describe, expect, it } from "vitest";
import {
  MAX_PDF_BYTES,
  adminLoginSchema,
  articleSubmissionSchema,
  contactFormSchema,
  hasPdfMagicBytes,
  parseAuthorList,
  parseKeywordList,
  sanitizePdfFilename,
  sanitizePlainText,
} from "../../lib/validation";
import { processArticleHtml } from "../../lib/article-utils";

describe("hasPdfMagicBytes", () => {
  it("accepts a valid %PDF- header", () => {
    const bytes = new TextEncoder().encode("%PDF-1.7\n...");
    expect(hasPdfMagicBytes(bytes)).toBe(true);
  });

  it("rejects spoofed text or PNG headers", () => {
    const htmlBytes = new TextEncoder().encode("<html>not a pdf</html>");
    const pngBytes = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a]);
    expect(hasPdfMagicBytes(htmlBytes)).toBe(false);
    expect(hasPdfMagicBytes(pngBytes)).toBe(false);
  });

  it("rejects empty or too-short buffers", () => {
    expect(hasPdfMagicBytes(new Uint8Array([]))).toBe(false);
    expect(hasPdfMagicBytes(new Uint8Array([0x25, 0x50, 0x44]))).toBe(false);
  });
});

describe("sanitization helpers", () => {
  it("strips angle brackets and control chars from plain text", () => {
    expect(sanitizePlainText("  <script>alert(1)</script>\n\tHello  ", 50)).toBe(
      "scriptalert(1)/script Hello"
    );
  });

  it("sanitizes PDF filenames safely", () => {
    expect(sanitizePdfFilename("../../evil path/My Manuscript (2026)!.pdf")).toBe(
      "My-Manuscript-2026.pdf"
    );
    expect(sanitizePdfFilename("   ")).toBe("article.pdf");
  });

  it("caps keyword list at 6 items and parses comma-separated authors", () => {
    expect(parseKeywordList("a, b, c, d, e, f, g")).toEqual(["a", "b", "c", "d", "e", "f"]);
    expect(parseAuthorList("Anjali Majhi, Dr. S. Verma")).toEqual([
      "Anjali Majhi",
      "Dr. S. Verma",
    ]);
  });
});

describe("articleSubmissionSchema", () => {
  it("accepts valid article submission metadata", () => {
    const parsed = articleSubmissionSchema.safeParse({
      title: "Sustainable Food Security Index for District Planning",
      authors: "Anjali Majhi",
      affiliation: "APS University, Rewa, Madhya Pradesh",
      uploaderEmail: "anjali@example.com",
      issueSlug: "vol-1-issue-1",
      category: "Humanities",
      discipline: "Economics",
      language: "English",
      abstract:
        "This paper proposes a district-level Sustainable Food Security Index across four dimensions.",
      keywords: ["food security", "economics"],
      copyrightConfirmed: true,
    });
    expect(parsed.success).toBe(true);
    expect(MAX_PDF_BYTES).toBe(20 * 1024 * 1024);
  });

  it("rejects invalid issueSlug, unconfirmed copyright, or invalid email", () => {
    const parsed = articleSubmissionSchema.safeParse({
      title: "Short Title",
      authors: "A. Author",
      affiliation: "University",
      uploaderEmail: "not-an-email",
      issueSlug: "vol-99-issue-9",
      category: "Science",
      discipline: "Physics",
      language: "English",
      abstract: "Sufficiently long abstract text for testing schema rules.",
      copyrightConfirmed: false,
    });
    expect(parsed.success).toBe(false);
  });
});

describe("contactFormSchema", () => {
  it("validates contact messages", () => {
    expect(
      contactFormSchema.safeParse({
        name: "Dr. Verma",
        email: "verma@university.edu",
        subject: "Manuscript inquiry",
        message: "I would like to submit a paper for the next monthly issue.",
      }).success
    ).toBe(true);
  });
});

describe("adminLoginSchema", () => {
  it("requires non-empty username and password", () => {
    expect(adminLoginSchema.safeParse({ username: "editor", password: "secret" }).success).toBe(
      true
    );
    expect(adminLoginSchema.safeParse({ username: "", password: "secret" }).success).toBe(false);
    expect(adminLoginSchema.safeParse({ username: "editor", password: "" }).success).toBe(false);
  });
});

describe("processArticleHtml", () => {
  it("wraps tables in horizontal scroll containers and extracts TOC headings", () => {
    const { html, toc } = processArticleHtml(
      "<p><strong>Introduction</strong></p><p>Body text.</p><table><tr><th>A</th></tr></table>"
    );
    expect(toc).toEqual([{ id: "sec-1", title: "Introduction" }]);
    expect(html).toContain('<h2 id="sec-1">Introduction</h2>');
    expect(html).toContain('<div class="table-scroll"');
  });
});

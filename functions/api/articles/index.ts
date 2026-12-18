import { getIssueCatalogEntry } from "../../../lib/issues-catalog";
import {
  MAX_PDF_BYTES,
  articleSubmissionSchema,
  hasPdfMagicBytes,
  parseAuthorList,
  parseKeywordList,
  sanitizePdfFilename,
  sanitizePlainText,
} from "../../../lib/validation";
import {
  checkRateLimit,
  enforceSameOrigin,
  errorResponse,
  hashClientIp,
  jsonResponse,
  verifyTurnstileToken,
  type Env,
} from "../../_lib/helpers";
import { deletePdfFromD1, savePdfToD1 } from "../../_lib/pdf-storage";

interface SubmittedArticleRow {
  id: string;
  issue_slug: string;
  volume: number;
  issue_number: number;
  title: string;
  original_title: string | null;
  authors: string;
  affiliation: string;
  category: string;
  discipline: string;
  language: string;
  abstract: string;
  keywords: string;
  original_filename: string;
  size_bytes: number;
  download_count: number;
  created_at: string;
}

const MAX_REQUEST_BYTES = 22 * 1024 * 1024;

function parseJsonArray(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.filter((v): v is string => typeof v === "string");
    }
  } catch {
    // Fallback below
  }
  return raw ? [raw] : [];
}

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  try {
    const url = new URL(request.url);
    const issue = (url.searchParams.get("issue") || "").trim();
    const volumeParam = url.searchParams.get("volume");
    const q = (url.searchParams.get("q") || "").trim().toLowerCase();
    const category = (url.searchParams.get("category") || "").trim();
    const language = (url.searchParams.get("language") || "").trim();
    const rawLimit = Number(url.searchParams.get("limit") || "50");
    const limit = Number.isFinite(rawLimit) ? Math.min(Math.max(1, Math.trunc(rawLimit)), 100) : 50;

    const conditions: string[] = ["status = 'approved'"];
    const bindings: (string | number)[] = [];

    if (issue) {
      conditions.push("issue_slug = ?");
      bindings.push(issue);
    }

    if (volumeParam) {
      const vol = Number(volumeParam);
      if (Number.isFinite(vol) && vol > 0) {
        conditions.push("volume = ?");
        bindings.push(Math.trunc(vol));
      }
    }

    if (category && category !== "All") {
      conditions.push("category = ?");
      bindings.push(category);
    }

    if (language && language !== "All") {
      conditions.push("language = ?");
      bindings.push(language);
    }

    if (q) {
      const like = `%${q}%`;
      conditions.push(
        "(LOWER(title) LIKE ? OR LOWER(COALESCE(original_title, '')) LIKE ? OR LOWER(authors) LIKE ? OR LOWER(discipline) LIKE ? OR LOWER(abstract) LIKE ? OR LOWER(keywords) LIKE ?)"
      );
      bindings.push(like, like, like, like, like, like);
    }

    const sql = `
      SELECT id, issue_slug, volume, issue_number, title, original_title, authors, affiliation,
             category, discipline, language, abstract, keywords, original_filename, size_bytes,
             download_count, created_at
      FROM submitted_articles
      WHERE ${conditions.join(" AND ")}
      ORDER BY created_at DESC
      LIMIT ?
    `;
    bindings.push(limit);

    const { results } = await env.DB.prepare(sql)
      .bind(...bindings)
      .all<SubmittedArticleRow>();

    const items = results.map((row) => ({
      ...row,
      authors: parseJsonArray(row.authors),
      keywords: parseJsonArray(row.keywords),
    }));

    return jsonResponse({ ok: true, items });
  } catch (err) {
    console.error("GET /api/articles error:", err);
    return errorResponse("DB_ERROR", "Unable to load submitted articles right now.", 500);
  }
};

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const originError = enforceSameOrigin(request, env);
  if (originError) return originError;

  const contentLength = Number(request.headers.get("Content-Length") || "0");
  if (Number.isFinite(contentLength) && contentLength > MAX_REQUEST_BYTES) {
    return errorResponse("PAYLOAD_TOO_LARGE", "Request exceeds the 20 MB upload limit.", 413);
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return errorResponse("INVALID_FORM", "Expected multipart/form-data upload.", 400);
  }

  const turnstileToken = String(formData.get("turnstileToken") || "");
  const clientIp = request.headers.get("CF-Connecting-IP");
  const turnstileCheck = await verifyTurnstileToken(
    turnstileToken,
    env.TURNSTILE_SECRET,
    clientIp,
    env.ENVIRONMENT
  );
  if (!turnstileCheck.ok) {
    return errorResponse("TURNSTILE_FAILED", turnstileCheck.error || "Verification failed.", 400);
  }

  const ipHash = await hashClientIp(request, env.IP_HASH_SALT);
  const rate = await checkRateLimit(env.DB, ipHash, 5, 3600);
  if (!rate.allowed) {
    return errorResponse(
      "RATE_LIMITED",
      `Too many submissions from your connection. Please try again in ${Math.ceil(
        (rate.retryAfterSeconds || 60) / 60
      )} minutes.`,
      429
    );
  }

  const rawKeywords = formData.get("keywords");
  let keywordList: string[] = [];
  if (typeof rawKeywords === "string" && rawKeywords.trim()) {
    try {
      const parsed = JSON.parse(rawKeywords);
      if (Array.isArray(parsed)) {
        keywordList = parsed
          .map((k) => sanitizePlainText(String(k), 40))
          .filter(Boolean)
          .slice(0, 6);
      } else {
        keywordList = parseKeywordList(rawKeywords);
      }
    } catch {
      keywordList = parseKeywordList(rawKeywords);
    }
  }

  const parsedMeta = articleSubmissionSchema.safeParse({
    title: sanitizePlainText(String(formData.get("title") || ""), 220),
    originalTitle: sanitizePlainText(String(formData.get("originalTitle") || ""), 220),
    authors: sanitizePlainText(String(formData.get("authors") || ""), 160),
    affiliation: sanitizePlainText(String(formData.get("affiliation") || ""), 240),
    uploaderEmail: String(formData.get("uploaderEmail") || "").trim(),
    issueSlug: String(formData.get("issueSlug") || ""),
    category: String(formData.get("category") || ""),
    discipline: sanitizePlainText(String(formData.get("discipline") || ""), 80),
    language: String(formData.get("language") || ""),
    abstract: sanitizePlainText(String(formData.get("abstract") || ""), 2000),
    keywords: keywordList,
    copyrightConfirmed:
      formData.get("copyrightConfirmed") === "true" ||
      formData.get("copyrightConfirmed") === "on",
  });

  if (!parsedMeta.success) {
    const firstIssue = parsedMeta.error.issues[0];
    return errorResponse(
      "VALIDATION_ERROR",
      firstIssue?.message || "Invalid article submission fields.",
      400,
      parsedMeta.error.flatten()
    );
  }

  const issueEntry = getIssueCatalogEntry(parsedMeta.data.issueSlug);
  if (!issueEntry) {
    return errorResponse("INVALID_ISSUE", "Selected issue volume does not exist.", 400);
  }

  const file: unknown = formData.get("file");
  if (!file || typeof file !== "object" || !(file instanceof File)) {
    return errorResponse("MISSING_FILE", "Please attach a PDF manuscript file.", 400);
  }

  if (file.size <= 0) {
    return errorResponse("EMPTY_FILE", "The uploaded file is empty.", 400);
  }

  if (file.size > MAX_PDF_BYTES) {
    return errorResponse("FILE_TOO_LARGE", "PDF file must be 20 MB or smaller.", 413);
  }

  if (file.type && file.type !== "application/pdf") {
    return errorResponse("INVALID_MIME", "Only application/pdf files are accepted.", 400);
  }

  const buffer = await file.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  if (!hasPdfMagicBytes(bytes.subarray(0, 5))) {
    return errorResponse(
      "INVALID_PDF_HEADER",
      "The uploaded file is not a valid PDF (missing %PDF- signature).",
      400
    );
  }

  const id = crypto.randomUUID();
  const storageKey = `d1:${id}`;
  const safeFilename = sanitizePdfFilename(file.name);
  const createdAt = new Date().toISOString();

  try {
    const data = parsedMeta.data;
    const authorArray = parseAuthorList(data.authors);

    await env.DB.prepare(
      `INSERT INTO submitted_articles (
        id, issue_slug, volume, issue_number, title, original_title, authors, affiliation,
        uploader_email, category, discipline, language, abstract, keywords,
        r2_key, original_filename, size_bytes, status, download_count, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', 0, ?)`
    )
      .bind(
        id,
        issueEntry.slug,
        issueEntry.volume,
        issueEntry.issue,
        data.title,
        data.originalTitle || null,
        JSON.stringify(authorArray),
        data.affiliation,
        data.uploaderEmail,
        data.category,
        data.discipline,
        data.language,
        data.abstract,
        JSON.stringify(data.keywords),
        storageKey,
        safeFilename,
        file.size,
        createdAt
      )
      .run();

    await savePdfToD1(env.DB, id, bytes);
  } catch (err) {
    console.error("D1 article storage error:", err);
    await deletePdfFromD1(env.DB, id).catch(() => {});
    await env.DB.prepare("DELETE FROM submitted_articles WHERE id = ?")
      .bind(id)
      .run()
      .catch(() => {});
    return errorResponse("STORAGE_ERROR", "Unable to store the uploaded manuscript PDF.", 500);
  }

  return jsonResponse({ ok: true, id, issueSlug: issueEntry.slug }, 201);
};

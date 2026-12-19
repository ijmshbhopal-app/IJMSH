import { errorResponse, jsonResponse, requireAdmin, type Env } from "../../../_lib/helpers";

interface AdminArticleRow {
  id: string;
  issue_slug: string;
  volume: number;
  issue_number: number;
  title: string;
  original_title: string | null;
  authors: string;
  affiliation: string;
  uploader_email: string;
  category: string;
  discipline: string;
  language: string;
  abstract: string;
  keywords: string;
  original_filename: string;
  size_bytes: number;
  status: string;
  download_count: number;
  created_at: string;
  reviewed_at: string | null;
}

function parseJsonArray(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.filter((v): v is string => typeof v === "string");
    }
  } catch {
    // Fallback
  }
  return raw ? [raw] : [];
}

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const authError = await requireAdmin(request, env);
  if (authError) return authError;

  const url = new URL(request.url);
  const status = (url.searchParams.get("status") || "pending").trim();

  let sql = `
    SELECT id, issue_slug, volume, issue_number, title, original_title, authors, affiliation,
           uploader_email, category, discipline, language, abstract, keywords, original_filename,
           size_bytes, status, download_count, created_at, reviewed_at
    FROM submitted_articles
  `;
  const bindings: string[] = [];

  if (status !== "all") {
    if (!["pending", "approved", "rejected"].includes(status)) {
      return errorResponse("INVALID_STATUS", "Invalid status filter.", 400);
    }
    sql += " WHERE status = ?";
    bindings.push(status);
  }

  sql += " ORDER BY created_at DESC LIMIT 100";

  try {
    const { results } = await env.DB.prepare(sql)
      .bind(...bindings)
      .all<AdminArticleRow>();

    const items = results.map((row) => ({
      ...row,
      authors: parseJsonArray(row.authors),
      keywords: parseJsonArray(row.keywords),
    }));

    return jsonResponse({ ok: true, items });
  } catch (err) {
    console.error("GET /api/admin/articles error:", err);
    return errorResponse(
      "DB_ERROR",
      "Unable to load submitted articles. Verify that D1 migrations (0001_init.sql and 0002_pdf_chunks.sql) have been applied.",
      500
    );
  }
};

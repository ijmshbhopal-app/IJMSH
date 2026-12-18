import { sanitizePdfFilename } from "../../../../lib/validation";
import { errorResponse, type Env } from "../../../_lib/helpers";
import { openPdfStreamFromD1 } from "../../../_lib/pdf-storage";

interface ArticleDownloadRow {
  id: string;
  original_filename: string;
  size_bytes: number;
  status: string;
}

export const onRequestGet: PagesFunction<Env> = async ({ params, request, env, waitUntil }) => {
  const id = String(params.id || "").trim();
  if (!id) {
    return errorResponse("INVALID_ID", "Missing article identifier.", 400);
  }

  const row = await env.DB.prepare(
    "SELECT id, original_filename, size_bytes, status FROM submitted_articles WHERE id = ? AND status = 'approved'"
  )
    .bind(id)
    .first<ArticleDownloadRow>();

  if (!row) {
    return errorResponse("NOT_FOUND", "Approved article PDF not found.", 404);
  }

  const stream = await openPdfStreamFromD1(env.DB, row.id);
  if (!stream) {
    return errorResponse("FILE_MISSING", "PDF data not found in database.", 404);
  }

  const url = new URL(request.url);
  const isAttachment = url.searchParams.get("download") === "1";
  const dispositionType = isAttachment ? "attachment" : "inline";
  const safeName = sanitizePdfFilename(row.original_filename);

  waitUntil(
    env.DB.prepare(
      "UPDATE submitted_articles SET download_count = download_count + 1 WHERE id = ?"
    )
      .bind(row.id)
      .run()
      .catch((err) => console.error("Failed to increment download_count:", err))
  );

  const headers = new Headers();
  headers.set("Content-Type", "application/pdf");
  headers.set("Content-Disposition", `${dispositionType}; filename="${safeName}"`);
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("Cache-Control", "public, max-age=3600");
  if (typeof row.size_bytes === "number") {
    headers.set("Content-Length", String(row.size_bytes));
  }

  return new Response(stream, {
    status: 200,
    headers,
  });
};

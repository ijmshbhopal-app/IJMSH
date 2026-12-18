import { sanitizePdfFilename } from "../../../../../lib/validation";
import { errorResponse, requireAdmin, type Env } from "../../../../_lib/helpers";
import { openPdfStreamFromD1 } from "../../../../_lib/pdf-storage";

export const onRequestGet: PagesFunction<Env> = async ({ params, request, env }) => {
  const authError = await requireAdmin(request, env);
  if (authError) return authError;

  const id = String(params.id || "").trim();
  if (!id) return errorResponse("INVALID_ID", "Missing article ID.", 400);

  const row = await env.DB.prepare(
    "SELECT id, original_filename, size_bytes FROM submitted_articles WHERE id = ?"
  )
    .bind(id)
    .first<{ id: string; original_filename: string; size_bytes: number }>();

  if (!row) {
    return errorResponse("NOT_FOUND", "Submitted article not found.", 404);
  }

  const stream = await openPdfStreamFromD1(env.DB, row.id);
  if (!stream) {
    return errorResponse("FILE_MISSING", "PDF data not found in database.", 404);
  }

  const safeName = sanitizePdfFilename(row.original_filename);
  const headers = new Headers();
  headers.set("Content-Type", "application/pdf");
  headers.set("Content-Disposition", `inline; filename="${safeName}"`);
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("Cache-Control", "no-store");
  if (typeof row.size_bytes === "number") {
    headers.set("Content-Length", String(row.size_bytes));
  }

  return new Response(stream, { status: 200, headers });
};

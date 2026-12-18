import { getIssueCatalogEntry } from "../../../../lib/issues-catalog";
import {
  enforceSameOrigin,
  errorResponse,
  jsonResponse,
  requireAdmin,
  type Env,
} from "../../../_lib/helpers";
import { deletePdfFromD1 } from "../../../_lib/pdf-storage";

interface AdminRowRef {
  id: string;
  status: string;
}

export const onRequestPatch: PagesFunction<Env> = async ({ params, request, env }) => {
  const originError = enforceSameOrigin(request, env);
  if (originError) return originError;

  const authError = await requireAdmin(request, env);
  if (authError) return authError;

  const id = String(params.id || "").trim();
  if (!id) return errorResponse("INVALID_ID", "Missing article ID.", 400);

  let body: { action?: string; issueSlug?: string };
  try {
    body = (await request.json()) as { action?: string; issueSlug?: string };
  } catch {
    return errorResponse("INVALID_JSON", "Expected JSON body.", 400);
  }

  if (body.action !== "approve" && body.action !== "reject") {
    return errorResponse("INVALID_ACTION", "Action must be 'approve' or 'reject'.", 400);
  }

  const nextStatus = body.action === "approve" ? "approved" : "rejected";
  const reviewedAt = new Date().toISOString();

  if (body.issueSlug) {
    const issueEntry = getIssueCatalogEntry(body.issueSlug);
    if (!issueEntry) {
      return errorResponse("INVALID_ISSUE", "Target volume/issue does not exist.", 400);
    }
    const result = await env.DB.prepare(
      "UPDATE submitted_articles SET status = ?, reviewed_at = ?, issue_slug = ?, volume = ?, issue_number = ? WHERE id = ?"
    )
      .bind(nextStatus, reviewedAt, issueEntry.slug, issueEntry.volume, issueEntry.issue, id)
      .run();

    if (!result.meta.changes) {
      return errorResponse("NOT_FOUND", "Submitted article not found.", 404);
    }

    return jsonResponse({
      ok: true,
      id,
      status: nextStatus,
      issue_slug: issueEntry.slug,
      reviewed_at: reviewedAt,
    });
  }

  const result = await env.DB.prepare(
    "UPDATE submitted_articles SET status = ?, reviewed_at = ? WHERE id = ?"
  )
    .bind(nextStatus, reviewedAt, id)
    .run();

  if (!result.meta.changes) {
    return errorResponse("NOT_FOUND", "Submitted article not found.", 404);
  }

  return jsonResponse({ ok: true, id, status: nextStatus, reviewed_at: reviewedAt });
};

export const onRequestDelete: PagesFunction<Env> = async ({ params, request, env }) => {
  const originError = enforceSameOrigin(request, env);
  if (originError) return originError;

  const authError = await requireAdmin(request, env);
  if (authError) return authError;

  const id = String(params.id || "").trim();
  if (!id) return errorResponse("INVALID_ID", "Missing article ID.", 400);

  const existing = await env.DB.prepare(
    "SELECT id, status FROM submitted_articles WHERE id = ?"
  )
    .bind(id)
    .first<AdminRowRef>();

  if (!existing) {
    return errorResponse("NOT_FOUND", "Submitted article not found.", 404);
  }

  await deletePdfFromD1(env.DB, id);
  await env.DB.prepare("DELETE FROM submitted_articles WHERE id = ?").bind(id).run();

  return jsonResponse({ ok: true, id, deleted: true });
};

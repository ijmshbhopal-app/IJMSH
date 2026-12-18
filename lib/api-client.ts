import type { AdminSubmittedArticle, PublicSubmittedArticle } from "@/lib/types";

export interface ListArticlesParams {
  issue?: string;
  volume?: number;
  q?: string;
  category?: string;
  language?: string;
  limit?: number;
}

export interface ListArticlesResponse {
  ok: true;
  items: PublicSubmittedArticle[];
}

interface ApiErrorPayload {
  ok: false;
  error?: {
    code?: string;
    message?: string;
  };
}

export async function fetchApprovedArticles(
  params: ListArticlesParams = {}
): Promise<PublicSubmittedArticle[]> {
  const qs = new URLSearchParams();
  if (params.issue) qs.set("issue", params.issue);
  if (params.volume) qs.set("volume", String(params.volume));
  if (params.q) qs.set("q", params.q);
  if (params.category && params.category !== "All") qs.set("category", params.category);
  if (params.language && params.language !== "All") qs.set("language", params.language);
  if (params.limit) qs.set("limit", String(params.limit));

  const res = await fetch(`/api/articles?${qs.toString()}`);
  const body = (await res.json().catch(() => null)) as ListArticlesResponse | ApiErrorPayload | null;

  if (!res.ok || !body || !body.ok) {
    const msg =
      body && !body.ok && body.error?.message
        ? body.error.message
        : "Unable to load uploaded articles right now.";
    throw new Error(msg);
  }

  return body.items;
}

export function submitArticleWithProgress(
  formData: FormData,
  onProgress: (percent: number) => void
): Promise<{ ok: true; id: string; issueSlug: string }> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/articles");

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && event.total > 0) {
        onProgress(Math.min(100, Math.round((event.loaded / event.total) * 100)));
      }
    };

    xhr.onload = () => {
      let data: {
        ok?: boolean;
        id?: string;
        issueSlug?: string;
        error?: { message?: string };
      } | null = null;
      try {
        data = JSON.parse(xhr.responseText);
      } catch {
        data = null;
      }

      if (xhr.status >= 200 && xhr.status < 300 && data?.ok && data.id) {
        onProgress(100);
        resolve({
          ok: true,
          id: data.id,
          issueSlug: data.issueSlug || "vol-1-issue-1",
        });
      } else {
        reject(new Error(data?.error?.message || `Submission failed (HTTP ${xhr.status}).`));
      }
    };

    xhr.onerror = () => {
      reject(new Error("Network error while submitting article. Please try again."));
    };

    xhr.send(formData);
  });
}

export interface AdminLoginResponse {
  ok: true;
  token: string;
  username: string;
  expiresAt: string;
}

export async function adminLogin(
  username: string,
  password: string
): Promise<AdminLoginResponse> {
  const res = await fetch("/api/admin/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });

  const body = (await res.json().catch(() => null)) as
    | AdminLoginResponse
    | ApiErrorPayload
    | null;

  if (!res.ok || !body || !body.ok) {
    const msg =
      body && !body.ok && body.error?.message
        ? body.error.message
        : `Sign-in failed (HTTP ${res.status}).`;
    throw new Error(msg);
  }

  return body;
}

export async function adminListArticles(
  token: string,
  status: "pending" | "approved" | "rejected" | "all" = "pending"
): Promise<AdminSubmittedArticle[]> {
  const res = await fetch(`/api/admin/articles?status=${encodeURIComponent(status)}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const body = (await res.json().catch(() => null)) as
    | { ok: true; items: AdminSubmittedArticle[] }
    | ApiErrorPayload
    | null;

  if (!res.ok || !body || !body.ok) {
    const msg =
      body && !body.ok && body.error?.message
        ? body.error.message
        : `Failed to fetch submissions (HTTP ${res.status}).`;
    throw new Error(msg);
  }

  return body.items;
}

export async function adminUpdateArticleStatus(
  token: string,
  id: string,
  action: "approve" | "reject",
  issueSlug?: string
): Promise<void> {
  const res = await fetch(`/api/admin/articles/${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ action, ...(issueSlug ? { issueSlug } : {}) }),
  });
  const body = (await res.json().catch(() => null)) as
    | { ok?: boolean; error?: { message?: string } }
    | null;

  if (!res.ok || !body?.ok) {
    throw new Error(body?.error?.message || `Unable to ${action} submission.`);
  }
}

export async function adminDeleteArticle(token: string, id: string): Promise<void> {
  const res = await fetch(`/api/admin/articles/${encodeURIComponent(id)}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  const body = (await res.json().catch(() => null)) as
    | { ok?: boolean; error?: { message?: string } }
    | null;

  if (!res.ok || !body?.ok) {
    throw new Error(body?.error?.message || "Unable to delete submission.");
  }
}

export async function adminFetchArticlePreviewBlobUrl(
  token: string,
  id: string
): Promise<string> {
  const res = await fetch(`/api/admin/articles/${encodeURIComponent(id)}/preview`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    throw new Error(`Unable to load PDF preview (HTTP ${res.status}).`);
  }
  const blob = await res.blob();
  return URL.createObjectURL(blob);
}

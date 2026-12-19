"use client";

import * as React from "react";
import {
  Check,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  LogOut,
  RefreshCw,
  Trash2,
  UserCheck,
  XCircle,
} from "lucide-react";
import { ISSUE_CATALOG } from "@/lib/issues-catalog";
import type { AdminSubmittedArticle, SubmissionStatus } from "@/lib/types";
import {
  adminDeleteArticle,
  adminFetchArticlePreviewBlobUrl,
  adminListArticles,
  adminLogin,
  adminUpdateArticleStatus,
} from "@/lib/api-client";
import { formatBytes, formatDate } from "@/lib/utils";
import { Card, Badge } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { PdfPreviewModal } from "@/components/issue/PdfPreviewModal";
import { useToast } from "@/components/ui/ToastProvider";

const SESSION_KEY = "ijmsh_admin_session";

interface StoredSession {
  token: string;
  username: string;
}

export function AdminDashboard() {
  const { toast } = useToast();
  const [usernameInput, setUsernameInput] = React.useState("");
  const [passwordInput, setPasswordInput] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);
  const [signingIn, setSigningIn] = React.useState(false);
  const [loginError, setLoginError] = React.useState<string | null>(null);

  const [session, setSession] = React.useState<StoredSession | null>(null);
  const [statusFilter, setStatusFilter] = React.useState<SubmissionStatus | "all">("pending");
  const [items, setItems] = React.useState<AdminSubmittedArticle[]>([]);
  const [issueEdits, setIssueEdits] = React.useState<Record<string, string>>({});
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const [previewItem, setPreviewItem] = React.useState<AdminSubmittedArticle | null>(null);
  const [previewBlobUrl, setPreviewBlobUrl] = React.useState<string | null>(null);

  const [confirmState, setConfirmState] = React.useState<{
    item: AdminSubmittedArticle;
    action: "approve" | "reject" | "delete";
  } | null>(null);
  const [mutating, setMutating] = React.useState(false);

  const clearSession = React.useCallback(() => {
    sessionStorage.removeItem(SESSION_KEY);
    setSession(null);
    setItems([]);
  }, []);

  const fetchItems = React.useCallback(
    async (tok: string, status: SubmissionStatus | "all") => {
      setLoading(true);
      setError(null);
      try {
        const list = await adminListArticles(tok, status);
        setItems(list);
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Failed to authenticate or load items.";
        if (message.toLowerCase().includes("expired") || message.includes("401")) {
          clearSession();
          setLoginError("Your admin session expired. Please sign in again.");
        } else {
          setError(message);
        }
        setItems([]);
      } finally {
        setLoading(false);
      }
    },
    [clearSession]
  );

  React.useEffect(() => {
    const saved = sessionStorage.getItem(SESSION_KEY);
    if (!saved) return;
    try {
      const parsed = JSON.parse(saved) as StoredSession;
      if (parsed?.token && parsed?.username) {
        setSession(parsed);
        void fetchItems(parsed.token, "pending");
      }
    } catch {
      sessionStorage.removeItem(SESSION_KEY);
    }
  }, [fetchItems]);

  React.useEffect(() => {
    return () => {
      if (previewBlobUrl) URL.revokeObjectURL(previewBlobUrl);
    };
  }, [previewBlobUrl]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const u = usernameInput.trim();
    const p = passwordInput;
    if (!u || !p) {
      setLoginError("Please enter both username and password.");
      return;
    }

    setSigningIn(true);
    setLoginError(null);
    try {
      const res = await adminLogin(u, p);
      const nextSession: StoredSession = { token: res.token, username: res.username };
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(nextSession));
      setSession(nextSession);
      setPasswordInput("");
      toast(`Signed in as ${res.username}.`, "success");
      await fetchItems(res.token, statusFilter);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Invalid username or password.";
      if (msg.includes("HTTP 404")) {
        setLoginError(
          "Admin API (/api/admin/login) is unreachable in static mode. Run 'npm run build' and 'npx wrangler dev' locally, or deploy to Cloudflare Workers."
        );
      } else {
        setLoginError(msg);
      }
    } finally {
      setSigningIn(false);
    }
  };

  const handleLogout = () => {
    clearSession();
    setError(null);
    setLoginError(null);
    toast("Signed out of admin panel.", "info");
  };

  const handlePreview = async (item: AdminSubmittedArticle) => {
    if (!session) return;
    setPreviewItem(item);
    if (previewBlobUrl) {
      URL.revokeObjectURL(previewBlobUrl);
      setPreviewBlobUrl(null);
    }
    try {
      const url = await adminFetchArticlePreviewBlobUrl(session.token, item.id);
      setPreviewBlobUrl(url);
    } catch (err) {
      toast(err instanceof Error ? err.message : "Failed to load preview.", "error");
      setPreviewItem(null);
    }
  };

  const executeConfirm = async () => {
    if (!confirmState || !session) return;
    setMutating(true);
    try {
      const { item, action } = confirmState;
      if (action === "delete") {
        await adminDeleteArticle(session.token, item.id);
        toast(`Deleted "${item.title}".`, "success");
      } else {
        const targetIssue = issueEdits[item.id] || item.issue_slug;
        await adminUpdateArticleStatus(session.token, item.id, action, targetIssue);
        toast(
          `${action === "approve" ? "Approved" : "Rejected"} "${item.title}".`,
          "success"
        );
      }
      setConfirmState(null);
      await fetchItems(session.token, statusFilter);
    } catch (err) {
      toast(err instanceof Error ? err.message : "Action failed.", "error");
    } finally {
      setMutating(false);
    }
  };

  if (!session) {
    return (
      <Card className="mx-auto max-w-md p-6 sm:p-8 shadow-md">
        <div className="flex items-center gap-2.5 text-[var(--navy)]">
          <Lock className="h-5 w-5 text-[var(--gold-text)]" aria-hidden="true" />
          <h2 className="font-display text-xl font-bold">Editor Sign In</h2>
        </div>
        <p className="mt-2 font-sans text-sm text-[var(--muted)]">
          Sign in with your administrator username and password to moderate submitted articles.
        </p>

        {loginError && (
          <div
            role="alert"
            className="mt-4 rounded-lg border border-red-500/40 bg-red-500/10 px-3.5 py-2.5 font-sans text-xs font-medium text-[var(--danger)]"
          >
            {loginError}
          </div>
        )}

        <form onSubmit={handleLogin} className="mt-5 space-y-4 font-sans">
          <div>
            <label htmlFor="admin-username" className="block text-sm font-medium text-[var(--ink)]">
              Username
            </label>
            <input
              id="admin-username"
              type="text"
              autoComplete="username"
              required
              value={usernameInput}
              onChange={(e) => setUsernameInput(e.target.value)}
              placeholder="Enter admin username"
              className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[var(--line)] bg-[var(--bg)] px-3.5 text-sm text-[var(--ink)] focus:border-[var(--navy)] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="admin-password" className="block text-sm font-medium text-[var(--ink)]">
              Password
            </label>
            <div className="relative mt-1.5">
              <input
                id="admin-password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                required
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder="Enter admin password"
                className="min-h-[44px] w-full rounded-lg border border-[var(--line)] bg-[var(--bg)] pl-3.5 pr-11 text-sm text-[var(--ink)] focus:border-[var(--navy)] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-1.5 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-md text-[var(--muted)] hover:text-[var(--navy)] cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          <Button type="submit" variant="primary" className="w-full" disabled={signingIn}>
            {signingIn ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Signing in...</span>
              </>
            ) : (
              <span>Sign In to Admin Panel</span>
            )}
          </Button>
        </form>
      </Card>
    );
  }

  return (
    <div className="space-y-6 font-sans">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="tablist" aria-label="Filter submissions by status" className="flex flex-wrap gap-2">
          {(["pending", "approved", "rejected", "all"] as const).map((status) => {
            const active = statusFilter === status;
            return (
              <button
                key={status}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setStatusFilter(status);
                  void fetchItems(session.token, status);
                }}
                className={`min-h-[40px] rounded-full border px-4 py-1.5 text-xs font-semibold capitalize transition-colors cursor-pointer ${
                  active
                    ? "border-[var(--navy)] bg-[var(--navy)] text-[var(--on-navy)]"
                    : "border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--navy)]/50"
                }`}
              >
                {status}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line)] bg-[var(--surface)] px-3 py-1.5 text-xs font-medium text-[var(--muted)]">
            <UserCheck className="h-3.5 w-3.5 text-[var(--gold-text)]" aria-hidden="true" />
            <span>{session.username}</span>
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void fetchItems(session.token, statusFilter)}
            disabled={loading}
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} aria-hidden="true" />
            <span>Refresh</span>
          </Button>
          <Button type="button" variant="ghost" size="sm" onClick={handleLogout}>
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>Sign out</span>
          </Button>
        </div>
      </div>

      {error && (
        <Card className="border-red-500/40 p-4 text-sm text-[var(--danger)]">{error}</Card>
      )}

      {loading ? (
        <Card className="p-10 text-center text-sm text-[var(--muted)]">
          <Loader2 className="mx-auto h-6 w-6 animate-spin text-[var(--navy)]" />
          <p className="mt-2">Loading article submissions...</p>
        </Card>
      ) : items.length === 0 ? (
        <Card className="border-dashed p-10 text-center text-sm text-[var(--muted)]">
          No article submissions found under &ldquo;{statusFilter}&rdquo;.
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[880px] text-left text-sm">
              <thead className="border-b border-[var(--line)] bg-[var(--chip)] text-xs uppercase tracking-wider text-[var(--navy)]">
                <tr>
                  <th className="px-4 py-3">Article</th>
                  <th className="px-4 py-3">Authors &amp; Email</th>
                  <th className="px-4 py-3">Target Volume / Issue</th>
                  <th className="px-4 py-3">Category / Size</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--line)]">
                {items.map((item) => {
                  const selectedIssue = issueEdits[item.id] || item.issue_slug;
                  return (
                    <tr key={item.id} className="hover:bg-[var(--bg)]/60">
                      <td className="px-4 py-3.5 align-top max-w-xs">
                        <p className="font-semibold text-[var(--navy)]">{item.title}</p>
                        {item.original_title && (
                          <p lang="hi" className="mt-0.5 text-xs text-[var(--muted)]">
                            {item.original_title}
                          </p>
                        )}
                        <p className="mt-1 text-[11px] text-[var(--muted)]">
                          {item.original_filename} · {formatDate(item.created_at)}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 align-top max-w-[210px]">
                        <p className="font-medium text-[var(--ink)]">{item.authors.join(", ")}</p>
                        <p className="text-xs text-[var(--muted)] line-clamp-1">
                          {item.affiliation}
                        </p>
                        <p className="mt-0.5 text-xs text-[var(--muted)]">{item.uploader_email}</p>
                      </td>
                      <td className="px-4 py-3.5 align-top">
                        <select
                          aria-label={`Target issue for ${item.title}`}
                          value={selectedIssue}
                          onChange={(e) =>
                            setIssueEdits((prev) => ({ ...prev, [item.id]: e.target.value }))
                          }
                          className="min-h-[38px] rounded-lg border border-[var(--line)] bg-[var(--bg)] px-2.5 text-xs text-[var(--ink)] focus:border-[var(--navy)] focus:outline-none"
                        >
                          {ISSUE_CATALOG.map((issue) => (
                            <option key={issue.slug} value={issue.slug}>
                              {issue.shortLabel}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-3.5 align-top">
                        <Badge variant="outline">
                          {item.category} · {item.discipline}
                        </Badge>
                        <p className="mt-1 text-xs text-[var(--muted)]">
                          {item.language} · {formatBytes(item.size_bytes)}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 align-top">
                        <Badge
                          variant={
                            item.status === "approved"
                              ? "gold"
                              : item.status === "pending"
                                ? "navy"
                                : "outline"
                          }
                        >
                          {item.status}
                        </Badge>
                      </td>
                      <td className="px-4 py-3.5 align-top">
                        <div className="flex justify-end gap-1.5">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => void handlePreview(item)}
                            title="Preview PDF"
                          >
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Preview</span>
                          </Button>
                          {item.status !== "approved" && (
                            <Button
                              type="button"
                              variant="primary"
                              size="sm"
                              onClick={() => setConfirmState({ item, action: "approve" })}
                            >
                              <Check className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Approve</span>
                            </Button>
                          )}
                          {item.status !== "rejected" && (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => setConfirmState({ item, action: "reject" })}
                            >
                              <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Reject</span>
                            </Button>
                          )}
                          <Button
                            type="button"
                            variant="destructive"
                            size="sm"
                            onClick={() => setConfirmState({ item, action: "delete" })}
                            aria-label={`Delete ${item.title}`}
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Preview Modal */}
      <PdfPreviewModal
        open={Boolean(previewItem)}
        onOpenChange={(open) => {
          if (!open) {
            setPreviewItem(null);
            if (previewBlobUrl) {
              URL.revokeObjectURL(previewBlobUrl);
              setPreviewBlobUrl(null);
            }
          }
        }}
        title={previewItem?.title || ""}
        subtitle={
          previewItem
            ? `${previewItem.authors.join(", ")} (${previewItem.uploader_email})`
            : undefined
        }
        previewUrl={previewBlobUrl}
      />

      {/* Confirmation Dialog */}
      <Dialog
        open={Boolean(confirmState)}
        onOpenChange={(open) => {
          if (!open && !mutating) setConfirmState(null);
        }}
      >
        <DialogContent className="max-w-md">
          <DialogTitle>
            {confirmState?.action === "approve"
              ? "Approve & Publish Article to Issue?"
              : confirmState?.action === "reject"
                ? "Reject Article Submission?"
                : "Permanently Delete Article?"}
          </DialogTitle>
          <DialogDescription>
            {confirmState?.action === "delete"
              ? `This will permanently delete "${confirmState.item.title}" from R2 storage and D1.`
              : confirmState?.action === "approve"
                ? `"${confirmState?.item.title}" will be published under ${
                    ISSUE_CATALOG.find(
                      (i) =>
                        i.slug ===
                        (issueEdits[confirmState.item.id] || confirmState.item.issue_slug)
                    )?.title || confirmState.item.issue_slug
                  }.`
                : `Confirm rejection for "${confirmState?.item.title}".`}
          </DialogDescription>

          <div className="mt-6 flex justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              disabled={mutating}
              onClick={() => setConfirmState(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant={confirmState?.action === "delete" ? "destructive" : "primary"}
              disabled={mutating}
              onClick={() => void executeConfirm()}
            >
              {mutating ? "Processing..." : "Confirm"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

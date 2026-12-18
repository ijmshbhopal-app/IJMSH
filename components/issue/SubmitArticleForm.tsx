"use client";

import * as React from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, FileText, Loader2, Trash2, UploadCloud } from "lucide-react";
import { z } from "zod";
import { ISSUE_CATALOG } from "@/lib/issues-catalog";
import {
  ARTICLE_CATEGORIES,
  ARTICLE_LANGUAGES,
  MAX_PDF_BYTES,
  articleSubmissionSchema,
  hasPdfMagicBytes,
  parseKeywordList,
} from "@/lib/validation";
import { submitArticleWithProgress } from "@/lib/api-client";
import { formatBytes } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { TurnstileWidget } from "@/components/ui/TurnstileWidget";
import { useToast } from "@/components/ui/ToastProvider";

const submitArticleFormSchema = articleSubmissionSchema
  .omit({ keywords: true, copyrightConfirmed: true, originalTitle: true })
  .extend({
    originalTitle: z
      .string()
      .trim()
      .max(220, "Original-language title must be 220 characters or fewer"),
    keywordsText: z.string().max(240),
    copyrightConfirmed: z.boolean().refine((v) => v === true, {
      message: "You must confirm originality and permission to publish this manuscript",
    }),
  });

type SubmitArticleFormValues = z.infer<typeof submitArticleFormSchema>;

export function SubmitArticleForm() {
  const { toast } = useToast();
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const [selectedFile, setSelectedFile] = React.useState<File | null>(null);
  const [fileError, setFileError] = React.useState<string | null>(null);
  const [isDragging, setIsDragging] = React.useState(false);
  const [progress, setProgress] = React.useState<number>(0);
  const [uploading, setUploading] = React.useState(false);
  const [turnstileToken, setTurnstileToken] = React.useState("");
  const [resetTurnstile, setResetTurnstile] = React.useState(0);
  const [submittedInfo, setSubmittedInfo] = React.useState<{
    id: string;
    issueSlug: string;
  } | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm<SubmitArticleFormValues>({
    resolver: zodResolver(submitArticleFormSchema),
    defaultValues: {
      title: "",
      originalTitle: "",
      authors: "",
      affiliation: "",
      uploaderEmail: "",
      issueSlug: "vol-1-issue-1",
      category: "Multidisciplinary",
      discipline: "",
      language: "English",
      abstract: "",
      keywordsText: "",
      copyrightConfirmed: false,
    },
  });

  const abstractValue = watch("abstract") || "";
  const keywordsValue = watch("keywordsText") || "";
  const parsedKeywordsPreview = React.useMemo(
    () => parseKeywordList(keywordsValue),
    [keywordsValue]
  );

  const validateAndSetFile = async (file: File | undefined | null) => {
    setFileError(null);
    if (!file) {
      setSelectedFile(null);
      return;
    }

    if (file.size <= 0) {
      setFileError("The selected file is empty.");
      setSelectedFile(null);
      return;
    }

    if (file.size > MAX_PDF_BYTES) {
      setFileError("File size must not exceed 20 MB.");
      setSelectedFile(null);
      return;
    }

    const looksLikePdfType =
      file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
    if (!looksLikePdfType) {
      setFileError("Only PDF files (.pdf / application/pdf) are allowed.");
      setSelectedFile(null);
      return;
    }

    try {
      const head = new Uint8Array(await file.slice(0, 5).arrayBuffer());
      if (!hasPdfMagicBytes(head)) {
        setFileError("Invalid PDF file: missing %PDF- header.");
        setSelectedFile(null);
        return;
      }
    } catch {
      setFileError("Unable to read the selected file.");
      setSelectedFile(null);
      return;
    }

    setSelectedFile(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    void validateAndSetFile(file);
  };

  const onSubmit = async (values: SubmitArticleFormValues) => {
    if (!selectedFile) {
      setFileError("Please attach your manuscript PDF file.");
      return;
    }
    if (!turnstileToken) {
      toast("Please complete the human verification challenge.", "error");
      return;
    }

    setUploading(true);
    setProgress(0);

    try {
      const formData = new FormData();
      formData.append("file", selectedFile);
      formData.append("title", values.title.trim());
      formData.append("originalTitle", (values.originalTitle || "").trim());
      formData.append("authors", values.authors.trim());
      formData.append("affiliation", values.affiliation.trim());
      formData.append("uploaderEmail", values.uploaderEmail.trim());
      formData.append("issueSlug", values.issueSlug);
      formData.append("category", values.category);
      formData.append("discipline", values.discipline.trim());
      formData.append("language", values.language);
      formData.append("abstract", values.abstract.trim());
      formData.append("keywords", JSON.stringify(parseKeywordList(values.keywordsText || "")));
      formData.append("copyrightConfirmed", String(values.copyrightConfirmed));
      formData.append("turnstileToken", turnstileToken);

      const res = await submitArticleWithProgress(formData, setProgress);
      setSubmittedInfo({ id: res.id, issueSlug: res.issueSlug });
      setSelectedFile(null);
      reset();
      setResetTurnstile((n) => n + 1);
      toast("Article submitted for editorial review.", "success");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Submission failed.", "error");
      setResetTurnstile((n) => n + 1);
    } finally {
      setUploading(false);
    }
  };

  if (submittedInfo) {
    return (
      <Card className="p-8 text-center space-y-4">
        <CheckCircle2
          className="mx-auto h-12 w-12 text-emerald-600 dark:text-emerald-400"
          aria-hidden="true"
        />
        <h2 className="font-display text-2xl font-bold text-[var(--navy)]">
          Article Submission Received
        </h2>
        <p className="mx-auto max-w-md font-sans text-base text-[var(--ink)]">
          Thanks! Your article is pending editorial review and will appear in the selected issue
          volume once approved.
        </p>
        <p className="font-sans text-xs text-[var(--muted)]">
          Submission Reference ID: <code className="font-mono">{submittedInfo.id}</code>
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setSubmittedInfo(null);
              setProgress(0);
            }}
          >
            Submit another article
          </Button>
          <Button asChild variant="primary">
            <Link href={`/issues/${submittedInfo.issueSlug}/`}>View Target Issue</Link>
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-6 sm:p-8">
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6 font-sans">
        {/* Dropzone */}
        <div>
          <label className="block text-sm font-semibold text-[var(--ink)]">
            Manuscript PDF <span className="text-[var(--danger)]">*</span>{" "}
            <span className="font-normal text-xs text-[var(--muted)]">(PDF only, max 20 MB)</span>
          </label>

          {!selectedFile ? (
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  fileInputRef.current?.click();
                }
              }}
              role="button"
              tabIndex={0}
              aria-label="Choose a PDF manuscript file or drag and drop it here"
              className={`mt-2 flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-10 text-center transition-colors ${
                isDragging
                  ? "border-[var(--navy)] bg-[var(--chip)]"
                  : "border-[var(--line)] bg-[var(--bg)] hover:border-[var(--navy)]/60"
              }`}
            >
              <UploadCloud className="h-10 w-10 text-[var(--gold-text)]" aria-hidden="true" />
              <p className="mt-3 text-sm font-semibold text-[var(--navy)]">
                Drag and drop your article PDF here, or click to browse
              </p>
              <p className="mt-1 text-xs text-[var(--muted)]">
                One PDF at a time · Max 20 MB · Validated for %PDF- format
              </p>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/pdf,.pdf"
                className="sr-only"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  void validateAndSetFile(file);
                }}
              />
            </div>
          ) : (
            <div className="mt-2 flex items-center justify-between gap-3 rounded-xl border border-[var(--line)] bg-[var(--chip)]/60 px-4 py-3">
              <div className="flex min-w-0 items-center gap-3">
                <FileText className="h-6 w-6 shrink-0 text-[var(--navy)]" aria-hidden="true" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[var(--navy)]">
                    {selectedFile.name}
                  </p>
                  <p className="text-xs text-[var(--muted)]">{formatBytes(selectedFile.size)}</p>
                </div>
              </div>
              <button
                type="button"
                disabled={uploading}
                onClick={() => {
                  setSelectedFile(null);
                  setFileError(null);
                  if (fileInputRef.current) fileInputRef.current.value = "";
                }}
                aria-label="Remove selected file"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-[var(--muted)] hover:bg-[var(--surface)] hover:text-[var(--danger)] cursor-pointer"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )}

          {fileError && <p className="mt-1.5 text-xs text-[var(--danger)]">{fileError}</p>}
        </div>

        {/* Target Volume & Issue */}
        <div>
          <label htmlFor="article-issue" className="block text-sm font-medium text-[var(--ink)]">
            Target Volume &amp; Issue <span className="text-[var(--danger)]">*</span>
          </label>
          <select
            id="article-issue"
            {...register("issueSlug")}
            className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[var(--line)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)] focus:border-[var(--navy)] focus:outline-none"
          >
            {ISSUE_CATALOG.map((issue) => (
              <option key={issue.slug} value={issue.slug}>
                {issue.title}
              </option>
            ))}
          </select>
          {errors.issueSlug && (
            <p className="mt-1 text-xs text-[var(--danger)]">{errors.issueSlug.message}</p>
          )}
        </div>

        {/* Titles */}
        <div>
          <label htmlFor="article-title" className="block text-sm font-medium text-[var(--ink)]">
            Article Title (English) <span className="text-[var(--danger)]">*</span>
          </label>
          <input
            id="article-title"
            type="text"
            placeholder="e.g., Sustainable Agricultural Development in Madhya Pradesh"
            {...register("title")}
            className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[var(--line)] bg-[var(--bg)] px-3.5 text-sm text-[var(--ink)] focus:border-[var(--navy)] focus:outline-none"
          />
          {errors.title && (
            <p className="mt-1 text-xs text-[var(--danger)]">{errors.title.message}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="article-original-title"
            className="block text-sm font-medium text-[var(--ink)]"
          >
            Original-Language Title{" "}
            <span className="text-xs font-normal text-[var(--muted)]">
              (Optional — e.g., Hindi Devanagari title)
            </span>
          </label>
          <input
            id="article-original-title"
            type="text"
            lang="hi"
            placeholder="यदि लेख हिन्दी में है तो शीर्षक लिखें..."
            {...register("originalTitle")}
            className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[var(--line)] bg-[var(--bg)] px-3.5 text-sm text-[var(--ink)] focus:border-[var(--navy)] focus:outline-none"
          />
        </div>

        {/* Author + Email */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="article-authors" className="block text-sm font-medium text-[var(--ink)]">
              Author Name(s) <span className="text-[var(--danger)]">*</span>
            </label>
            <input
              id="article-authors"
              type="text"
              placeholder="e.g., Dr. Ananya Verma, Rahul Tiwari"
              {...register("authors")}
              className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[var(--line)] bg-[var(--bg)] px-3.5 text-sm text-[var(--ink)] focus:border-[var(--navy)] focus:outline-none"
            />
            {errors.authors && (
              <p className="mt-1 text-xs text-[var(--danger)]">{errors.authors.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="article-email" className="block text-sm font-medium text-[var(--ink)]">
              Corresponding Email <span className="text-[var(--danger)]">*</span>{" "}
              <span className="text-xs font-normal text-[var(--muted)]">(kept private)</span>
            </label>
            <input
              id="article-email"
              type="email"
              autoComplete="email"
              {...register("uploaderEmail")}
              className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[var(--line)] bg-[var(--bg)] px-3.5 text-sm text-[var(--ink)] focus:border-[var(--navy)] focus:outline-none"
            />
            {errors.uploaderEmail && (
              <p className="mt-1 text-xs text-[var(--danger)]">{errors.uploaderEmail.message}</p>
            )}
          </div>
        </div>

        {/* Affiliation */}
        <div>
          <label
            htmlFor="article-affiliation"
            className="block text-sm font-medium text-[var(--ink)]"
          >
            Institutional Affiliation <span className="text-[var(--danger)]">*</span>
          </label>
          <input
            id="article-affiliation"
            type="text"
            placeholder="e.g., Research Scholar, Department of History, Barkatullah University, Bhopal"
            {...register("affiliation")}
            className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[var(--line)] bg-[var(--bg)] px-3.5 text-sm text-[var(--ink)] focus:border-[var(--navy)] focus:outline-none"
          />
          {errors.affiliation && (
            <p className="mt-1 text-xs text-[var(--danger)]">{errors.affiliation.message}</p>
          )}
        </div>

        {/* Category / Discipline / Language */}
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label
              htmlFor="article-category"
              className="block text-sm font-medium text-[var(--ink)]"
            >
              Category <span className="text-[var(--danger)]">*</span>
            </label>
            <select
              id="article-category"
              {...register("category")}
              className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[var(--line)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)] focus:border-[var(--navy)] focus:outline-none"
            >
              {ARTICLE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="article-discipline"
              className="block text-sm font-medium text-[var(--ink)]"
            >
              Discipline <span className="text-[var(--danger)]">*</span>
            </label>
            <input
              id="article-discipline"
              type="text"
              placeholder="e.g., Economics, History, Biology"
              {...register("discipline")}
              className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[var(--line)] bg-[var(--bg)] px-3.5 text-sm text-[var(--ink)] focus:border-[var(--navy)] focus:outline-none"
            />
            {errors.discipline && (
              <p className="mt-1 text-xs text-[var(--danger)]">{errors.discipline.message}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="article-language"
              className="block text-sm font-medium text-[var(--ink)]"
            >
              Language <span className="text-[var(--danger)]">*</span>
            </label>
            <select
              id="article-language"
              {...register("language")}
              className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[var(--line)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)] focus:border-[var(--navy)] focus:outline-none"
            >
              {ARTICLE_LANGUAGES.map((lang) => (
                <option key={lang} value={lang}>
                  {lang}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Abstract */}
        <div>
          <div className="flex items-center justify-between">
            <label
              htmlFor="article-abstract"
              className="block text-sm font-medium text-[var(--ink)]"
            >
              Abstract <span className="text-[var(--danger)]">*</span>
            </label>
            <span className="text-xs text-[var(--muted)]">{abstractValue.length}/2000</span>
          </div>
          <textarea
            id="article-abstract"
            rows={4}
            maxLength={2000}
            placeholder="Provide a concise abstract (up to 250 words)..."
            {...register("abstract")}
            className="mt-1.5 w-full rounded-lg border border-[var(--line)] bg-[var(--bg)] p-3 text-sm text-[var(--ink)] focus:border-[var(--navy)] focus:outline-none"
          />
          {errors.abstract && (
            <p className="mt-1 text-xs text-[var(--danger)]">{errors.abstract.message}</p>
          )}
        </div>

        {/* Keywords */}
        <div>
          <label htmlFor="article-keywords" className="block text-sm font-medium text-[var(--ink)]">
            Keywords{" "}
            <span className="text-xs font-normal text-[var(--muted)]">
              (up to 6, comma-separated)
            </span>
          </label>
          <input
            id="article-keywords"
            type="text"
            placeholder="e.g., food security, madhya pradesh, sustainable agriculture"
            {...register("keywordsText")}
            className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[var(--line)] bg-[var(--bg)] px-3.5 text-sm text-[var(--ink)] focus:border-[var(--navy)] focus:outline-none"
          />
          {parsedKeywordsPreview.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {parsedKeywordsPreview.map((kw) => (
                <span
                  key={kw}
                  className="rounded-full bg-[var(--chip)] px-2.5 py-0.5 text-xs text-[var(--navy)]"
                >
                  {kw}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-lg border border-[var(--line)] bg-[var(--bg)] p-3.5">
          <label className="flex cursor-pointer items-start gap-3">
            <input
              type="checkbox"
              {...register("copyrightConfirmed")}
              className="mt-1 h-4 w-4 accent-[var(--navy)]"
            />
            <span className="text-sm text-[var(--ink)]">
              I confirm this manuscript is original work and I grant IJMSH permission to review
              and publish it under an open-access Creative Commons licence.{" "}
              <span className="text-[var(--danger)]">*</span>
            </span>
          </label>
          {errors.copyrightConfirmed && (
            <p className="mt-1.5 text-xs text-[var(--danger)]">
              {errors.copyrightConfirmed.message}
            </p>
          )}
        </div>

        <TurnstileWidget
          onVerify={(token) => setTurnstileToken(token)}
          onExpire={() => setTurnstileToken("")}
          resetTrigger={resetTurnstile}
        />

        {uploading && (
          <div className="space-y-1.5" aria-live="polite">
            <div className="flex justify-between text-xs font-medium text-[var(--navy)]">
              <span>Uploading manuscript PDF...</span>
              <span>{progress}%</span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--chip)]">
              <div
                className="h-full bg-[var(--gold-solid)] transition-all duration-150"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" variant="gold" size="lg" disabled={uploading}>
            {uploading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Submitting ({progress}%)</span>
              </>
            ) : (
              <>
                <UploadCloud className="h-4 w-4" aria-hidden="true" />
                <span>Submit Article for Review</span>
              </>
            )}
          </Button>
          <Button asChild variant="ghost" size="lg">
            <Link href="/issues/vol-1-issue-1/">Cancel</Link>
          </Button>
        </div>
      </form>
    </Card>
  );
}

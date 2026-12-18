import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { SITE_CONFIG } from "@/lib/site";
import { SubmitArticleForm } from "@/components/issue/SubmitArticleForm";

export const metadata: Metadata = {
  title: "Submit Article",
  description: `Submit your research article PDF to a specific Volume and Issue of the ${SITE_CONFIG.name} (${SITE_CONFIG.shortName}).`,
  alternates: { canonical: "/submit/" },
};

export default function SubmitArticlePage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 space-y-8">
      <div>
        <Link
          href="/issues/"
          className="inline-flex min-h-[40px] items-center gap-1.5 font-sans text-sm font-semibold text-[var(--navy)] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Issues &amp; Archive</span>
        </Link>
        <h1 className="mt-3 font-display text-3xl font-bold text-[var(--navy)] sm:text-4xl">
          Submit an Article
        </h1>
        <p className="mt-2 text-base text-[var(--muted)]">
          Upload your manuscript PDF and select the target Volume &amp; Issue. All submissions
          undergo editorial review before appearing in the selected issue.
        </p>
      </div>

      <SubmitArticleForm />
    </div>
  );
}

"use client";

import * as React from "react";
import { Download } from "lucide-react";
import { buildArticlePdfFilename } from "@/lib/article-utils";
import { Button } from "@/components/ui/button";

export function triggerArticlePdfPrint(suggestedFilename?: string): void {
  const previousTitle = document.title;
  if (suggestedFilename) {
    document.title = suggestedFilename;
  }

  const restore = () => {
    document.title = previousTitle;
    window.removeEventListener("afterprint", restore);
  };

  window.addEventListener("afterprint", restore);
  window.print();
  window.setTimeout(restore, 1500);
}

export function ArticlePdfButton({
  articleNumber,
  slug,
  autoPrint = false,
  label = "PDF",
  variant = "outline",
}: {
  articleNumber: number;
  slug: string;
  autoPrint?: boolean;
  label?: string;
  variant?: "primary" | "gold" | "outline" | "ghost";
}) {
  const suggestedName = React.useMemo(
    () => buildArticlePdfFilename(articleNumber, slug),
    [articleNumber, slug]
  );

  React.useEffect(() => {
    if (!autoPrint) return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("pdf") !== "1") return;

    let cancelled = false;
    const run = async () => {
      try {
        await document.fonts?.ready;
      } catch {
        // Ignore font readiness failures
      }
      if (cancelled) return;
      params.delete("pdf");
      const nextSearch = params.toString();
      const nextUrl = `${window.location.pathname}${nextSearch ? `?${nextSearch}` : ""}${window.location.hash}`;
      window.history.replaceState(null, "", nextUrl);
      triggerArticlePdfPrint(suggestedName);
    };
    void run();

    return () => {
      cancelled = true;
    };
  }, [autoPrint, suggestedName]);

  return (
    <Button
      type="button"
      variant={variant}
      size="sm"
      onClick={() => triggerArticlePdfPrint(suggestedName)}
      aria-label={`Download PDF of Article No. ${articleNumber}`}
      title="Download or save this article as PDF"
    >
      <Download className="h-3.5 w-3.5" aria-hidden="true" />
      <span>{label}</span>
    </Button>
  );
}

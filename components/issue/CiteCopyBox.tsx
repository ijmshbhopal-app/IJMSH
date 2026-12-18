"use client";

import * as React from "react";
import { Check, Copy, Download } from "lucide-react";
import { useToast } from "@/components/ui/ToastProvider";
import { triggerArticlePdfPrint } from "@/components/issue/ArticlePdfButton";

export function CiteCopyBox({
  citation,
  pdfFilename,
}: {
  citation: string;
  pdfFilename?: string;
}) {
  const [copied, setCopied] = React.useState(false);
  const { toast } = useToast();

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(citation);
      setCopied(true);
      toast("Citation copied to clipboard", "success");
      setTimeout(() => setCopied(false), 2500);
    } catch {
      toast("Unable to copy automatically — please select and copy the text.", "error");
    }
  };

  return (
    <div className="no-print rounded-xl border border-[var(--line)] bg-[var(--surface)] p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-sans text-xs font-bold uppercase tracking-wider text-[var(--gold-text)]">
          How to Cite (APA 7th)
        </h2>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[var(--line)] bg-[var(--bg)] px-3 py-1.5 font-sans text-xs font-semibold text-[var(--navy)] hover:border-[var(--navy)] cursor-pointer"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
            ) : (
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{copied ? "Copied" : "Copy citation"}</span>
          </button>
          <button
            type="button"
            onClick={() => triggerArticlePdfPrint(pdfFilename)}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[var(--line)] bg-[var(--bg)] px-3 py-1.5 font-sans text-xs font-semibold text-[var(--navy)] hover:border-[var(--navy)] cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>PDF</span>
          </button>
        </div>
      </div>
      <p className="mt-2.5 font-sans text-sm leading-relaxed text-[var(--ink)]">{citation}</p>
    </div>
  );
}

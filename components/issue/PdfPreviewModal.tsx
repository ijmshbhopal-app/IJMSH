"use client";

import * as React from "react";
import { Download, ExternalLink } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface PdfPreviewModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  previewUrl: string | null;
  downloadUrl?: string | null;
  subtitle?: string;
}

export function PdfPreviewModal({
  open,
  onOpenChange,
  title,
  previewUrl,
  downloadUrl,
  subtitle,
}: PdfPreviewModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl p-4 sm:p-6">
        <div className="pr-10">
          <DialogTitle>{title}</DialogTitle>
          {subtitle && <DialogDescription>{subtitle}</DialogDescription>}
        </div>

        <div className="mt-4 overflow-hidden rounded-lg border border-[var(--line)] bg-[var(--bg)]">
          {previewUrl ? (
            <object
              data={previewUrl}
              type="application/pdf"
              className="h-[65vh] w-full"
              aria-label={`PDF preview of ${title}`}
            >
              <iframe
                src={previewUrl}
                title={`PDF preview of ${title}`}
                className="h-[65vh] w-full border-0"
              />
            </object>
          ) : (
            <div className="flex h-[50vh] items-center justify-center font-sans text-sm text-[var(--muted)]">
              Loading PDF preview...
            </div>
          )}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="font-sans text-xs text-[var(--muted)]">
            If your browser does not display embedded PDFs inline, use the download button.
          </p>
          <div className="flex flex-wrap gap-2">
            {previewUrl && (
              <Button asChild variant="outline" size="sm">
                <a href={previewUrl} target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  <span>Open in new tab</span>
                </a>
              </Button>
            )}
            {downloadUrl && (
              <Button asChild variant="primary" size="sm">
                <a href={downloadUrl} download>
                  <Download className="h-4 w-4" aria-hidden="true" />
                  <span>Download PDF</span>
                </a>
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

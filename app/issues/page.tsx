import type { Metadata } from "next";
import Link from "next/link";
import { FilePlus2 } from "lucide-react";
import { getVol1Issue1 } from "@/lib/content";
import { SITE_CONFIG } from "@/lib/site";
import { ArchiveVolumeList } from "@/components/issue/ArchiveVolumeList";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Archive",
  description: `Archive of published volumes and issues of the ${SITE_CONFIG.name} (${SITE_CONFIG.shortName}).`,
  alternates: { canonical: "/issues/" },
};

export default function ArchivePage() {
  const vol1 = getVol1Issue1();

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <div className="flex flex-col gap-4 border-b border-[var(--line)] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-sans text-xs font-semibold uppercase tracking-widest text-[var(--gold-text)]">
            Journal Archive
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold text-[var(--navy)] sm:text-4xl">
            Published Volumes &amp; Issues
          </h1>
          <p className="mt-2 max-w-2xl text-base text-[var(--muted)]">
            All published volumes of the {SITE_CONFIG.name} are permanently open access. Approved
            submitted articles appear automatically under their assigned volume and issue.
          </p>
        </div>

        <Button asChild variant="gold" className="shrink-0 self-start sm:self-auto">
          <Link href="/submit/">
            <FilePlus2 className="h-4 w-4" aria-hidden="true" />
            <span>Submit Article</span>
          </Link>
        </Button>
      </div>

      <div className="mt-8">
        <ArchiveVolumeList staticCountVol1={vol1.meta.articleCount} />
      </div>
    </div>
  );
}

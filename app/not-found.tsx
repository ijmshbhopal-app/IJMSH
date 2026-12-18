import Link from "next/link";
import { ArrowLeft, BookOpen, FilePlus2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { JournalEmblem } from "@/components/ui/JournalEmblem";

export default function NotFound() {
  return (
    <section className="mx-auto flex max-w-2xl flex-col items-center px-4 py-24 text-center sm:px-6">
      <JournalEmblem showWordmark={false} size="lg" className="opacity-25" />
      <p className="mt-6 font-sans text-xs font-semibold uppercase tracking-widest text-[var(--gold-text)]">
        Error 404
      </p>
      <h1 className="mt-2 font-display text-3xl font-bold text-[var(--navy)] sm:text-4xl">
        Page not found
      </h1>
      <p className="mt-3 max-w-md text-base text-[var(--muted)]">
        The article, issue, or page you requested could not be found. It may have moved or the URL
        may contain a typo.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Button asChild variant="primary">
          <Link href="/">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Home</span>
          </Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/issues/vol-1-issue-1/">
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            <span>Read Vol. 1, Issue 1</span>
          </Link>
        </Button>
        <Button asChild variant="gold">
          <Link href="/submit/">
            <FilePlus2 className="h-4 w-4" aria-hidden="true" />
            <span>Submit Article</span>
          </Link>
        </Button>
      </div>
    </section>
  );
}

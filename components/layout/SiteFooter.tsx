"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowUp, Mail, MapPin, BookOpen, Globe, GraduationCap, Share2 } from "lucide-react";
import { SITE_CONFIG } from "@/lib/site";
import { JournalEmblem } from "@/components/ui/JournalEmblem";

export function SiteFooter() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="no-print border-t-4 border-[#D4A024] bg-[#11193D] text-[#EAEEF9] dark:bg-[#080C1C]">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-12">
          {/* Col 1: Brand */}
          <div className="space-y-4">
            <Link href="/" className="inline-block">
              <JournalEmblem size="sm" inverted />
            </Link>
            <p className="font-sans text-sm leading-relaxed text-[#C2CAE0]">
              Indian Journal of Multidisciplinary Science &amp; Humanities — a scholarly platform
              for original research across science, humanities, and interdisciplinary inquiry.
            </p>
            <p className="inline-block rounded-full border border-[#E0B24A]/50 bg-[#E0B24A]/15 px-3 py-1 font-sans text-xs font-semibold text-[#F0C765]">
              Open access · Monthly · Online
            </p>
          </div>

          {/* Col 2: Journal */}
          <div>
            <h3 className="font-sans text-sm font-semibold uppercase tracking-wider text-[#FCE8B2] dark:text-[#E0B24A]">
              Journal
            </h3>
            <ul className="mt-4 space-y-3 font-sans text-sm">
              <li>
                <Link
                  href="/issues/vol-1-issue-1/"
                  className="inline-flex min-h-[32px] items-center py-0.5 leading-snug text-[#D0D7EC] transition-colors hover:text-[#F0C765]"
                >
                  Current Issue (Vol. 1, Issue 1)
                </Link>
              </li>
              <li>
                <Link
                  href="/issues/"
                  className="inline-flex min-h-[32px] items-center py-0.5 leading-snug text-[#D0D7EC] transition-colors hover:text-[#F0C765]"
                >
                  Archive
                </Link>
              </li>
              <li>
                <Link
                  href="/authors-index/"
                  className="inline-flex min-h-[32px] items-center py-0.5 leading-snug text-[#D0D7EC] transition-colors hover:text-[#F0C765]"
                >
                  Authors Index
                </Link>
              </li>
              <li>
                <Link
                  href="/about/"
                  className="inline-flex min-h-[32px] items-center py-0.5 leading-snug text-[#D0D7EC] transition-colors hover:text-[#F0C765]"
                >
                  About the Journal
                </Link>
              </li>
              <li>
                <Link
                  href="/editorial-board/"
                  className="inline-flex min-h-[32px] items-center py-0.5 leading-snug text-[#D0D7EC] transition-colors hover:text-[#F0C765]"
                >
                  Editorial Board
                </Link>
              </li>
              <li>
                <Link
                  href="/charges/"
                  className="inline-flex min-h-[32px] items-center py-0.5 leading-snug text-[#D0D7EC] transition-colors hover:text-[#F0C765]"
                >
                  APC Charges
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Authors & Resources */}
          <div>
            <h3 className="font-sans text-sm font-semibold uppercase tracking-wider text-[#FCE8B2] dark:text-[#E0B24A]">
              Authors &amp; Resources
            </h3>
            <ul className="mt-4 space-y-3 font-sans text-sm">
              <li>
                <Link
                  href="/submit/"
                  className="inline-flex min-h-[32px] items-center py-0.5 leading-snug text-[#D0D7EC] transition-colors hover:text-[#F0C765]"
                >
                  Submit Article
                </Link>
              </li>
              <li>
                <Link
                  href="/for-authors/"
                  className="inline-flex min-h-[32px] items-center py-0.5 leading-snug text-[#D0D7EC] transition-colors hover:text-[#F0C765]"
                >
                  For Authors
                </Link>
              </li>
              <li>
                <Link
                  href="/for-authors/#guidelines"
                  className="inline-flex min-h-[32px] items-center py-0.5 leading-snug text-[#D0D7EC] transition-colors hover:text-[#F0C765]"
                >
                  Submission Guidelines
                </Link>
              </li>
              <li>
                <Link
                  href="/about/#policies"
                  className="inline-flex min-h-[32px] items-center py-0.5 leading-snug text-[#D0D7EC] transition-colors hover:text-[#F0C765]"
                >
                  Editorial &amp; Open Access Policies
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 4: Contact */}
          <div>
            <h3 className="font-sans text-sm font-semibold uppercase tracking-wider text-[#FCE8B2] dark:text-[#E0B24A]">
              Contact
            </h3>
            <ul className="mt-4 space-y-3 font-sans text-sm text-[#D0D7EC]">
              <li className="flex items-start gap-2.5 py-0.5 leading-snug">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#E0B24A]" aria-hidden="true" />
                <span>{SITE_CONFIG.location}</span>
              </li>
              <li className="flex items-start gap-2.5 py-0.5 leading-snug">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#E0B24A]" aria-hidden="true" />
                <a
                  href={`mailto:${SITE_CONFIG.email}`}
                  className="break-all text-white underline-offset-2 hover:text-[#F0C765] hover:underline"
                >
                  {SITE_CONFIG.email}
                </a>
              </li>
            </ul>
            <div className="mt-5 flex flex-wrap items-center gap-2.5" aria-label="Scholarly profiles">
              <Link
                href="/issues/vol-1-issue-1/"
                aria-label="Journal Issue Feed"
                title="Current Issue"
                className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-[#D0D7EC] transition-colors hover:border-[#E0B24A] hover:text-[#F0C765]"
              >
                <BookOpen className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/authors-index/"
                aria-label="Google Scholar Indexing Metadata"
                title="Authors & Indexing"
                className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-[#D0D7EC] transition-colors hover:border-[#E0B24A] hover:text-[#F0C765]"
              >
                <GraduationCap className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/about/"
                aria-label="Open Access Portal"
                title="About IJMSH"
                className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-[#D0D7EC] transition-colors hover:border-[#E0B24A] hover:text-[#F0C765]"
              >
                <Globe className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/contact/"
                aria-label="Contact Editorial Office"
                title="Contact"
                className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-[#D0D7EC] transition-colors hover:border-[#E0B24A] hover:text-[#F0C765]"
              >
                <Share2 className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-10 flex flex-col gap-4 border-t border-white/15 pt-6 font-sans text-xs text-[#B8C0D9] sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <p>
              © {SITE_CONFIG.foundedYear} {SITE_CONFIG.shortName} · ISSN: {SITE_CONFIG.issnNote} ·
              Vol. 1, Issue 1, November 2026
            </p>
            <p>
              Authors retain copyright and publish under a{" "}
              <Link href="/about/#policies" className="text-[#F0C765] hover:underline">
                Creative Commons licence
              </Link>
              .{" "}
              <span className="mx-1.5" aria-hidden="true">
                ·
              </span>
              <Link href="/privacy/" className="text-[#F0C765] hover:underline">
                Privacy Policy
              </Link>
              <span className="mx-1.5" aria-hidden="true">
                ·
              </span>
              <Link href="/terms/" className="text-[#F0C765] hover:underline">
                Terms of Use
              </Link>
            </p>
          </div>

          <button
            type="button"
            onClick={scrollToTop}
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 self-start rounded-lg bg-[#D4A024] px-4 py-2 font-sans text-xs font-bold text-[#11193D] shadow-sm transition-all hover:bg-[#E0B24A] sm:self-auto cursor-pointer"
          >
            <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to top</span>
          </button>
        </div>
      </div>
    </footer>
  );
}

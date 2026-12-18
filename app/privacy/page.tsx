import type { Metadata } from "next";
import { SITE_CONFIG } from "@/lib/site";
import { Card } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `Privacy policy for ${SITE_CONFIG.name} (${SITE_CONFIG.shortName}).`,
  alternates: { canonical: "/privacy/" },
};

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 space-y-8">
      <header className="border-b-2 border-[var(--gold)] pb-6">
        <p className="font-sans text-xs font-semibold uppercase tracking-widest text-[var(--gold-text)]">
          Policies
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold text-[var(--navy)]">Privacy Policy</h1>
        <p className="mt-2 font-sans text-sm text-[var(--muted)]">
          Effective August 2026 · {SITE_CONFIG.name}
        </p>
      </header>

      <Card className="p-6 sm:p-8 space-y-5 text-base leading-relaxed text-[var(--ink)]">
        <section className="space-y-2">
          <h2 className="font-display text-xl font-bold text-[var(--navy)]">
            1. Information We Collect
          </h2>
          <p>
            When you submit an article manuscript to IJMSH or send a message through the contact
            form, we collect the author name(s), affiliation, email address, and manuscript metadata
            you voluntarily provide. Corresponding email addresses are stored exclusively for
            editorial communication and peer-review moderation and are never displayed publicly or
            returned in public API responses.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-xl font-bold text-[var(--navy)]">
            2. Spam &amp; Abuse Protection
          </h2>
          <p>
            Article submissions and contact enquiries are protected using Cloudflare Turnstile and a
            hashed one-way rate-limit identifier to prevent automated spam. We do not sell, rent,
            or trade personal information with third parties.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-xl font-bold text-[var(--navy)]">
            3. Removal Requests
          </h2>
          <p>
            To request removal or correction of a submitted manuscript or contact record, please
            email{" "}
            <a href={`mailto:${SITE_CONFIG.email}`} className="text-[var(--navy)] underline">
              {SITE_CONFIG.email}
            </a>
            .
          </p>
        </section>
      </Card>
    </div>
  );
}

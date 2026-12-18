import type { Metadata } from "next";
import { Mail, MapPin, Clock } from "lucide-react";
import { SITE_CONFIG } from "@/lib/site";
import { Card } from "@/components/ui/card";
import { ContactForm } from "@/components/contact/ContactForm";

export const metadata: Metadata = {
  title: "Contact",
  description: `Contact the editorial office of ${SITE_CONFIG.name} (${SITE_CONFIG.shortName}) in ${SITE_CONFIG.location}.`,
  alternates: { canonical: "/contact/" },
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 space-y-10">
      <header className="border-b-2 border-[var(--gold)] pb-6">
        <p className="font-sans text-xs font-semibold uppercase tracking-widest text-[var(--gold-text)]">
          Editorial Office
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold text-[var(--navy)] sm:text-4xl">
          Contact IJMSH
        </h1>
        <p className="mt-2 max-w-2xl text-base text-[var(--muted)]">
          Reach our editorial desk for manuscript enquiries, peer-review correspondence, or PDF
          library questions.
        </p>
      </header>

      <div className="grid gap-8 lg:grid-cols-[320px_1fr]">
        <div className="space-y-4">
          <Card className="p-5 font-sans text-sm space-y-4">
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[var(--gold-text)]" aria-hidden="true" />
              <div>
                <h2 className="font-semibold text-[var(--navy)]">Editorial Address</h2>
                <p className="mt-1 text-[var(--muted)]">
                  {SITE_CONFIG.name}
                  <br />
                  {SITE_CONFIG.location}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 border-t border-[var(--line)] pt-4">
              <Mail className="mt-0.5 h-5 w-5 shrink-0 text-[var(--gold-text)]" aria-hidden="true" />
              <div>
                <h2 className="font-semibold text-[var(--navy)]">Email</h2>
                <a
                  href={`mailto:${SITE_CONFIG.email}`}
                  className="mt-1 block break-all font-medium text-[var(--navy)] hover:underline"
                >
                  {SITE_CONFIG.email}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3 border-t border-[var(--line)] pt-4">
              <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[var(--gold-text)]" aria-hidden="true" />
              <div>
                <h2 className="font-semibold text-[var(--navy)]">Response Time</h2>
                <p className="mt-1 text-[var(--muted)]">
                  Manuscript acknowledgements and editorial replies within 7 days.
                </p>
              </div>
            </div>
          </Card>
        </div>

        <Card className="p-6 sm:p-8">
          <h2 className="font-display text-2xl font-bold text-[var(--navy)]">Send a Message</h2>
          <p className="mt-1 mb-6 font-sans text-sm text-[var(--muted)]">
            Send your enquiry directly to our editorial office at{" "}
            <a
              href={`mailto:${SITE_CONFIG.email}`}
              className="font-medium text-[var(--navy)] hover:underline"
            >
              {SITE_CONFIG.email}
            </a>
            .
          </p>
          <ContactForm />
        </Card>
      </div>
    </div>
  );
}

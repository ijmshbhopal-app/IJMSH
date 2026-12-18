import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, FilePlus2, Mail } from "lucide-react";
import { SITE_CONFIG } from "@/lib/site";
import { ApcPaymentDetails } from "@/components/charges/ApcPaymentDetails";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "APC Charges",
  description: `Article Processing Charges (APC), bank details, and UPI QR code payment information for ${SITE_CONFIG.name} (${SITE_CONFIG.shortName}).`,
  alternates: { canonical: "/charges/" },
};

export default function ChargesPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 space-y-10">
      <header className="border-b-2 border-[var(--gold)] pb-6">
        <p className="font-sans text-xs font-semibold uppercase tracking-widest text-[var(--gold-text)]">
          Publication Charges &amp; Payment
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold text-[var(--navy)] sm:text-4xl">
          APC Charges
        </h1>
        <p className="mt-2 max-w-2xl text-base text-[var(--muted)]">
          Article Processing Charges (APC) support editorial coordination, peer review, digital
          hosting, and permanent open-access publication for {SITE_CONFIG.shortName}.
        </p>
      </header>

      <ApcPaymentDetails />

      <Card className="p-6 sm:p-8">
        <h2 className="font-display text-xl font-bold text-[var(--navy)]">
          After Completing Your Payment
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
          After completing your bank transfer or UPI payment, please send your transaction ID /
          receipt screenshot along with your manuscript title and corresponding author name to{" "}
          <a
            href={`mailto:${SITE_CONFIG.email}`}
            className="font-semibold text-[var(--navy)] underline-offset-2 hover:underline"
          >
            {SITE_CONFIG.email}
          </a>
          .
        </p>

        <div className="mt-5 flex flex-wrap gap-3">
          <Button asChild variant="gold">
            <Link href="/submit/">
              <FilePlus2 className="h-4 w-4" aria-hidden="true" />
              <span>Submit Article</span>
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/contact/">
              <Mail className="h-4 w-4" aria-hidden="true" />
              <span>Contact Editorial Office</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </Card>
    </div>
  );
}

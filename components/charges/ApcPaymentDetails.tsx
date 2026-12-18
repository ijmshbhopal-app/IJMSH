"use client";

import * as React from "react";
import { Building2, Check, Copy, QrCode, ShieldCheck } from "lucide-react";
import { Card, Badge } from "@/components/ui/card";
import { useToast } from "@/components/ui/ToastProvider";

const BANK_DETAILS = [
  { label: "Bank Name", value: "IDBI Bank", copyable: false },
  { label: "Account Holder", value: "Dr. Dinesh Kumar Suryawanshi", copyable: false },
  { label: "Account Number", value: "0711104000173162", copyable: true },
  { label: "IFSC Code", value: "IBKL0000711", copyable: true },
  { label: "UPI ID", value: "dsurya786-1@okicici", copyable: true },
] as const;

const QR_IMAGE_CANDIDATES = [
  "/images/apc-qr.jpeg",
  "/images/apc-qr.jpg",
  "/images/apc-qr.png",
  "/images/apc-qr.webp",
] as const;

export function ApcPaymentDetails() {
  const { toast } = useToast();
  const [copiedKey, setCopiedKey] = React.useState<string | null>(null);
  const [qrIndex, setQrIndex] = React.useState(0);
  const currentQrSrc = QR_IMAGE_CANDIDATES[qrIndex];

  const handleCopy = async (label: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(label);
      toast(`${label} copied to clipboard`, "success");
      window.setTimeout(() => setCopiedKey(null), 2200);
    } catch {
      toast("Unable to copy automatically — please select and copy the text.", "error");
    }
  };

  return (
    <div className="grid gap-6 md:grid-cols-2">
      {/* Bank Details Card */}
      <Card className="p-6 sm:p-8 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Badge variant="gold">
              <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Bank Transfer</span>
            </Badge>
          </div>
          <h2 className="mt-4 font-display text-2xl font-bold text-[var(--navy)]">
            Official Bank Account Details
          </h2>
          <p className="mt-1.5 font-sans text-sm text-[var(--muted)]">
            Pay Article Processing Charges (APC) via NEFT, IMPS, or RTGS using the details below.
          </p>

          <dl className="mt-6 divide-y divide-[var(--line)] border-y border-[var(--line)] font-sans text-sm">
            {BANK_DETAILS.map((item) => {
              const isCopied = copiedKey === item.label;
              return (
                <div
                  key={item.label}
                  className="flex flex-wrap items-center justify-between gap-2 py-3.5"
                >
                  <dt className="text-xs font-semibold uppercase tracking-wider text-[var(--gold-text)]">
                    {item.label}
                  </dt>
                  <dd className="flex items-center gap-2 font-semibold text-[var(--ink)]">
                    <span className={item.copyable ? "font-mono tracking-wide" : ""}>
                      {item.value}
                    </span>
                    {item.copyable && (
                      <button
                        type="button"
                        onClick={() => handleCopy(item.label, item.value)}
                        aria-label={`Copy ${item.label}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[var(--line)] bg-[var(--bg)] text-[var(--navy)] transition-colors hover:border-[var(--navy)] cursor-pointer"
                      >
                        {isCopied ? (
                          <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                      </button>
                    )}
                  </dd>
                </div>
              );
            })}
          </dl>
        </div>

        <p className="mt-5 inline-flex items-start gap-2 rounded-lg bg-[var(--chip)] px-3.5 py-2.5 font-sans text-xs leading-relaxed text-[var(--ink)]">
          <ShieldCheck
            className="mt-0.5 h-4 w-4 shrink-0 text-[var(--gold-text)]"
            aria-hidden="true"
          />
          <span>
            Please mention your manuscript title or submission reference ID in the payment remarks
            and share the transaction receipt with the editorial office.
          </span>
        </p>
      </Card>

      {/* UPI QR Code Card */}
      <Card className="p-6 sm:p-8 flex flex-col items-center justify-between text-center">
        <div className="w-full">
          <div className="flex justify-center">
            <Badge variant="outline">
              <QrCode className="h-3.5 w-3.5 text-[var(--gold-text)]" aria-hidden="true" />
              <span>UPI QR Payment</span>
            </Badge>
          </div>
          <h2 className="mt-4 font-display text-2xl font-bold text-[var(--navy)]">
            Scan &amp; Pay via UPI
          </h2>
          <p className="mt-1 font-sans text-sm text-[var(--muted)]">
            Dr. Dinesh Kumar Suryawanshi · Google Pay / PhonePe / Paytm / BHIM
          </p>
        </div>

        <div className="my-6 w-full max-w-[280px] rounded-2xl border border-[var(--line)] bg-white p-4 shadow-sm">
          {currentQrSrc ? (
            <img
              src={currentQrSrc}
              alt="UPI QR Code for Dr. Dinesh Suryawanshi (dsurya786-1@okicici)"
              className="mx-auto h-auto w-full rounded-xl object-contain"
              onError={() => setQrIndex((i) => i + 1)}
            />
          ) : (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#cbd5e1] bg-[#f8fafc] px-4 py-10 text-[#1c2233]">
              <QrCode className="h-14 w-14 text-[#1b2a6b]" aria-hidden="true" />
              <p className="mt-3 font-sans text-xs font-semibold uppercase tracking-wider text-[#555d70]">
                Pay via UPI ID
              </p>
              <p className="mt-1 font-mono text-sm font-bold text-[#1b2a6b]">
                dsurya786-1@okicici
              </p>
              <button
                type="button"
                onClick={() => handleCopy("UPI ID", "dsurya786-1@okicici")}
                className="mt-3 inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#1b2a6b]/25 bg-white px-3 py-1.5 font-sans text-xs font-semibold text-[#1b2a6b] hover:border-[#1b2a6b] cursor-pointer"
              >
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copy UPI ID</span>
              </button>
            </div>
          )}
        </div>

        <p className="font-sans text-xs text-[var(--muted)]">
          UPI ID: <code className="font-mono font-semibold text-[var(--ink)]">dsurya786-1@okicici</code>{" "}
          · Scan to pay with any UPI app
        </p>
      </Card>
    </div>
  );
}

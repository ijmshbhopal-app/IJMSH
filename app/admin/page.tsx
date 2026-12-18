import type { Metadata } from "next";
import { AdminDashboard } from "@/components/admin/AdminDashboard";

export const metadata: Metadata = {
  title: "Editorial Moderation",
  description: "Moderation queue for submitted IJMSH research articles.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 space-y-8">
      <header className="border-b-2 border-[var(--gold)] pb-5">
        <p className="font-sans text-xs font-semibold uppercase tracking-widest text-[var(--gold-text)]">
          Editorial Desk Only
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold text-[var(--navy)]">
          Article Submission Moderation
        </h1>
        <p className="mt-1 font-sans text-sm text-[var(--muted)]">
          Review pending article submissions, assign or confirm their target Volume &amp; Issue, and
          approve them to appear publicly under Issues.
        </p>
      </header>

      <AdminDashboard />
    </div>
  );
}

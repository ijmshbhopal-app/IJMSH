import * as React from "react";
import { Building2, GraduationCap, User } from "lucide-react";
import { Card, Badge } from "@/components/ui/card";

interface ArticleCardShellProps {
  category: string;
  discipline?: string;
  metaRight: React.ReactNode;
  titleContent: React.ReactNode;
  authors: string[];
  affiliation: string;
  supervisor?: string;
  extraBody?: React.ReactNode;
  footerMeta: React.ReactNode;
  footerActions: React.ReactNode;
}

/**
 * Shared scholarly card layout with distinct header (subject & issue metadata),
 * title, author/member details panel, optional abstract, and aligned footer.
 */
export function ArticleCardShell({
  category,
  discipline,
  metaRight,
  titleContent,
  authors,
  affiliation,
  supervisor,
  extraBody,
  footerMeta,
  footerActions,
}: ArticleCardShellProps) {
  const subjectLabel =
    discipline && discipline !== category ? `${category} · ${discipline}` : category;

  return (
    <Card className="flex h-full flex-col overflow-hidden hover:-translate-y-0.5 hover:border-[var(--navy)]/35 hover:shadow-md">
      {/* Section 1: Subject & Issue Metadata */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line)]/80 bg-[var(--bg)]/70 px-5 py-3 font-sans text-xs">
        <Badge variant="gold" className="font-semibold">
          {subjectLabel}
        </Badge>
        <span className="font-medium text-[var(--muted)]">{metaRight}</span>
      </div>

      {/* Main Content */}
      <div className="flex flex-1 flex-col justify-between gap-4 p-5">
        {/* Section 2: Title */}
        <div className="space-y-1.5">{titleContent}</div>

        {/* Section 3 & 4: Member Details + Optional Abstract */}
        <div className="space-y-3">
          <div className="space-y-1.5 rounded-lg border border-[var(--line)]/75 bg-[var(--bg)]/60 px-3.5 py-2.5 font-sans">
            <div className="flex items-start gap-2">
              <User
                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--gold-text)]"
                aria-hidden="true"
              />
              <p className="text-sm font-semibold leading-snug text-[var(--ink)]">
                {authors.join(", ")}
              </p>
            </div>
            <div className="flex items-start gap-2">
              <Building2
                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--muted)]"
                aria-hidden="true"
              />
              <p className="text-xs leading-relaxed text-[var(--muted)]">{affiliation}</p>
            </div>
            {supervisor && (
              <div className="flex items-start gap-2 border-t border-dashed border-[var(--line)]/70 pt-1.5">
                <GraduationCap
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--muted)]"
                  aria-hidden="true"
                />
                <p className="text-xs leading-relaxed text-[var(--muted)]">
                  <span className="font-medium text-[var(--ink)]/85">Supervisor:</span>{" "}
                  {supervisor}
                </p>
              </div>
            )}
          </div>

          {extraBody}
        </div>
      </div>

      {/* Section 5: Language, Type & Actions */}
      <div className="mt-auto flex flex-wrap items-center justify-between gap-2.5 border-t border-[var(--line)]/80 bg-[var(--bg)]/50 px-5 py-3">
        <div className="flex flex-wrap items-center gap-2">{footerMeta}</div>
        <div className="flex flex-wrap items-center gap-2">{footerActions}</div>
      </div>
    </Card>
  );
}

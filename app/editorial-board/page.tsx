import type { Metadata } from "next";
import { Award, Building2, Mail, MapPin, Phone } from "lucide-react";
import { getEditorialBoard } from "@/lib/content";
import { SITE_CONFIG } from "@/lib/site";
import { Card, Badge } from "@/components/ui/card";
import { BoardPortrait } from "@/components/editorial/BoardPortrait";

export const metadata: Metadata = {
  title: "Editorial Board",
  description: `Publication details, Editor-in-Chief, Co-Editor-in-Chief, Editors, and Editorial Board members of the ${SITE_CONFIG.name} (${SITE_CONFIG.shortName}).`,
  alternates: { canonical: "/editorial-board/" },
};

export default function EditorialBoardPage() {
  const board = getEditorialBoard();
  const editors = board.editors || [];
  const chiefLeaders = [
    board.editorInChief,
    ...(board.coEditorInChief ? [board.coEditorInChief] : []),
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 space-y-10">
      <header className="border-b-2 border-[var(--gold)] pb-6">
        <p className="font-sans text-xs font-semibold uppercase tracking-widest text-[var(--gold-text)]">
          Governance &amp; Peer Review
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold text-[var(--navy)] sm:text-4xl">
          Editorial Board
        </h1>
        <p className="mt-2 max-w-2xl text-base text-[var(--muted)]">
          Editor-in-Chief, editors, and editorial board members guiding scholarly standards across
          science, humanities, and multidisciplinary research.
        </p>
      </header>

      {/* Publication Card */}
      <Card className="border-[var(--line)] bg-[var(--surface)] p-5 sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--chip)] text-[var(--gold-text)]">
              <Building2 className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <p className="font-sans text-xs font-semibold uppercase tracking-wider text-[var(--gold-text)]">
                Publication
              </p>
              <h2 className="mt-0.5 font-display text-xl font-bold text-[var(--navy)]">
                {SITE_CONFIG.publisher}
              </h2>
            </div>
          </div>
          <p className="inline-flex items-center gap-1.5 font-sans text-sm font-medium text-[var(--muted)]">
            <MapPin className="h-4 w-4 shrink-0 text-[var(--gold-text)]" aria-hidden="true" />
            <span>{SITE_CONFIG.location}</span>
          </p>
        </div>
      </Card>

      {/* Featured Editor-in-Chief & Co-Editor-in-Chief Cards */}
      <div className="space-y-5">
        {chiefLeaders.map((leader, idx) => (
          <Card
            key={leader.name}
            className={
              idx === 0
                ? "border-[var(--gold)]/50 bg-[var(--chip)] p-6 sm:p-8"
                : "border-[var(--gold)]/40 bg-[var(--surface)] p-6 sm:p-7"
            }
          >
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <BoardPortrait src={leader.photo} name={leader.name} size="lg" />
                <div>
                  <Badge variant="gold">
                    <Award className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{leader.role}</span>
                  </Badge>
                  <h2 className="mt-3 font-display text-2xl font-bold text-[var(--navy)] sm:text-3xl">
                    {leader.name}
                  </h2>
                  {leader.designation && (
                    <p className="mt-1 font-sans text-sm font-semibold text-[var(--ink)]">
                      {leader.designation}
                    </p>
                  )}
                </div>
              </div>

              <div className="space-y-1.5 font-sans text-sm text-[var(--muted)] sm:text-right">
                <p className="inline-flex items-center gap-1.5 font-medium sm:justify-end">
                  <MapPin className="h-4 w-4 shrink-0 text-[var(--gold-text)]" aria-hidden="true" />
                  <span>{leader.location}</span>
                </p>
                {leader.email && (
                  <p className="flex items-center gap-1.5 text-xs break-all sm:justify-end">
                    <Mail
                      className="h-3.5 w-3.5 shrink-0 text-[var(--gold-text)]"
                      aria-hidden="true"
                    />
                    <a
                      href={`mailto:${leader.email}`}
                      className="font-medium text-[var(--navy)] hover:underline"
                    >
                      {leader.email}
                    </a>
                  </p>
                )}
                {leader.phone && (
                  <p className="flex items-center gap-1.5 text-xs sm:justify-end">
                    <Phone
                      className="h-3.5 w-3.5 shrink-0 text-[var(--gold-text)]"
                      aria-hidden="true"
                    />
                    <span>{leader.phone}</span>
                  </p>
                )}
                {leader.orcid && (
                  <p className="text-xs sm:justify-end">
                    <span className="font-semibold text-[var(--ink)]">ORCID:</span>{" "}
                    <a
                      href={`https://orcid.org/${leader.orcid}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-[var(--navy)] hover:underline"
                    >
                      {leader.orcid}
                    </a>
                  </p>
                )}
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Editors Section */}
      {editors.length > 0 && (
        <section aria-label="Editors">
          <h2 className="font-display text-2xl font-bold text-[var(--navy)]">Editors</h2>
          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {editors.map((editor) => (
              <Card key={editor.name} className="p-5 hover:-translate-y-0.5 hover:shadow-md">
                <div>
                  <Badge variant="gold">{editor.role}</Badge>
                  <h3 className="mt-2 font-display text-lg font-bold leading-snug text-[var(--navy)]">
                    {editor.name}
                  </h3>
                </div>
                {editor.designation && (
                  <p className="mt-3 font-sans text-xs font-semibold text-[var(--ink)]">
                    {editor.designation}
                  </p>
                )}
                <p className="mt-1 font-sans text-sm leading-relaxed text-[var(--muted)]">
                  {editor.location}
                </p>
                {(editor.email || editor.phone) && (
                  <div className="mt-3 space-y-1 border-t border-[var(--line)]/70 pt-2.5 font-sans text-xs text-[var(--muted)]">
                    {editor.email && (
                      <p className="flex items-center gap-1.5 break-all">
                        <Mail
                          className="h-3.5 w-3.5 shrink-0 text-[var(--gold-text)]"
                          aria-hidden="true"
                        />
                        <a
                          href={`mailto:${editor.email}`}
                          className="text-[var(--navy)] hover:underline"
                        >
                          {editor.email}
                        </a>
                      </p>
                    )}
                    {editor.phone && (
                      <p className="flex items-center gap-1.5">
                        <Phone
                          className="h-3.5 w-3.5 shrink-0 text-[var(--gold-text)]"
                          aria-hidden="true"
                        />
                        <span>{editor.phone}</span>
                      </p>
                    )}
                  </div>
                )}
              </Card>
            ))}
          </div>
        </section>
      )}

      {/* Board Members Grid */}
      <section aria-label="Editorial board members">
        <h2 className="font-display text-2xl font-bold text-[var(--navy)]">Board Members</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {board.members.map((member) => (
            <Card key={member.name} className="p-5 hover:-translate-y-0.5 hover:shadow-md">
              <Badge variant="outline" lang={member.lang}>
                {member.discipline}
              </Badge>
              <h3
                lang={member.lang}
                className="mt-3 font-display text-lg font-bold text-[var(--navy)]"
              >
                {member.name}
              </h3>
              <p
                lang={member.lang}
                className="mt-1.5 font-sans text-sm leading-relaxed text-[var(--muted)]"
              >
                {member.institution}
              </p>
              {(member.email || member.phone) && (
                <div className="mt-3 space-y-1 border-t border-[var(--line)]/70 pt-2.5 font-sans text-xs text-[var(--muted)]">
                  {member.email && (
                    <p className="flex items-center gap-1.5 break-all">
                      <Mail
                        className="h-3.5 w-3.5 shrink-0 text-[var(--gold-text)]"
                        aria-hidden="true"
                      />
                      <a
                        href={`mailto:${member.email}`}
                        className="text-[var(--navy)] hover:underline"
                      >
                        {member.email}
                      </a>
                    </p>
                  )}
                  {member.phone && (
                    <p className="flex items-center gap-1.5">
                      <Phone
                        className="h-3.5 w-3.5 shrink-0 text-[var(--gold-text)]"
                        aria-hidden="true"
                      />
                      <span>{member.phone}</span>
                    </p>
                  )}
                </div>
              )}
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}

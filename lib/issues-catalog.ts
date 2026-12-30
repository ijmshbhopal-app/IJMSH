export interface IssueCatalogEntry {
  slug: string;
  volume: number;
  issue: number;
  title: string;
  shortLabel: string;
  dateLabel: string;
  subtitle: string;
  isCurrent: boolean;
}

export const ISSUE_CATALOG: readonly IssueCatalogEntry[] = [
  {
    slug: "vol-1-issue-1",
    volume: 1,
    issue: 1,
    title: "Volume-1 | Issue - 1 | November - 2026",
    shortLabel: "Vol. 1, Issue 1 (November 2026)",
    dateLabel: "November 2026",
    subtitle: "Inaugural issue. Fifteen articles across science and humanities, pp. 1–102.",
    isCurrent: true,
  },
  {
    slug: "vol-1-issue-2",
    volume: 1,
    issue: 2,
    title: "Volume-1 | Issue - 2 | November - 2026",
    shortLabel: "Vol. 1, Issue 2 (November 2026)",
    dateLabel: "November 2026",
    subtitle: "Monthly issue featuring peer-reviewed submissions across sciences and humanities.",
    isCurrent: false,
  },
  {
    slug: "vol-1-issue-3",
    volume: 1,
    issue: 3,
    title: "Volume-1 | Issue - 3 | November - 2026",
    shortLabel: "Vol. 1, Issue 3 (November 2026)",
    dateLabel: "November 2026",
    subtitle: "Monthly issue open for approved article submissions.",
    isCurrent: false,
  },
] as const;

export const ISSUE_SLUGS = ["vol-1-issue-1", "vol-1-issue-2", "vol-1-issue-3"] as const;

export function getIssueCatalogEntry(slug: string): IssueCatalogEntry | undefined {
  return ISSUE_CATALOG.find((entry) => entry.slug === slug);
}

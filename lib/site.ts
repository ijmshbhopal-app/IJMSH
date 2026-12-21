export const SITE_CONFIG = {
  name: "Indian Journal of Multidisciplinary Science & Humanities",
  shortName: "IJMSH",
  publisher: "Dinesh Suryawanshi Publication House",
  tagline: "Monthly · Online · Open Access",
  description:
    "A monthly, online, open-access scholarly journal for original research across the sciences, humanities, and multidisciplinary studies. Published from Bhopal, Madhya Pradesh.",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://ijmsh.in",
  email: "ijmsbhopal2026@gmail.com",
  location: "Bhopal, Madhya Pradesh, India",
  issnNote: "Application filed (ID 77828)",
  frequency: "Monthly",
  format: "Online",
  languages: "English, Hindi and others",
  license: "Creative Commons Attribution 4.0 International (CC BY 4.0)",
  foundedYear: 2026,
} as const;

export const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about/", label: "About" },
  { href: "/issues/", label: "Archive" },
  { href: "/issues/vol-1-issue-1/", label: "Current Issue" },
  { href: "/contact/", label: "Contact" },
] as const;

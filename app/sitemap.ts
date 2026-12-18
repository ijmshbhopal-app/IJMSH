import type { MetadataRoute } from "next";
import { getVol1Issue1 } from "@/lib/content";
import { ISSUE_CATALOG } from "@/lib/issues-catalog";
import { SITE_CONFIG } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = SITE_CONFIG.url.replace(/\/$/, "");
  const lastModified = new Date("2026-11-01");
  const { articles } = getVol1Issue1();

  const staticRoutes = [
    "/",
    "/about/",
    "/charges/",
    "/issues/",
    ...ISSUE_CATALOG.map((issue) => `/issues/${issue.slug}/`),
    "/authors-index/",
    "/submit/",
    "/for-authors/",
    "/editorial-board/",
    "/contact/",
    "/privacy/",
    "/terms/",
  ];

  const entries: MetadataRoute.Sitemap = staticRoutes.map((route) => ({
    url: `${base}${route}`,
    lastModified,
    changeFrequency: route.startsWith("/issues/") ? "weekly" : "monthly",
    priority: route === "/" ? 1.0 : route.startsWith("/issues/") ? 0.9 : 0.7,
  }));

  for (const article of articles) {
    entries.push({
      url: `${base}/issues/vol-1-issue-1/${article.slug}/`,
      lastModified,
      changeFrequency: "yearly",
      priority: 0.85,
    });
  }

  return entries;
}

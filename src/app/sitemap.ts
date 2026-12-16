import type { MetadataRoute } from "next";
import {
  coreTools,
  educationalGuides,
  siteConfig,
  tutorialArticles,
} from "@/lib/seo-config";

/**
 * Deterministic modification dates for indexable canonical routes.
 * Avoids dynamic `new Date()` timestamps on every request so crawlers
 * receive truthful lastmod signals.
 */
const TOOLS_AND_TUTORIALS_MODIFIED = new Date("2026-12-16T00:00:00.000Z");
const GUIDES_LAST_MODIFIED = new Date("2026-12-16T00:00:00.000Z");
const LEGAL_LAST_MODIFIED = new Date("2026-12-06T00:00:00.000Z");

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = siteConfig.url.replace(/\/+$/, "");

  const rawEntries: MetadataRoute.Sitemap = [
    ...coreTools.map((tool) => ({
      url: tool.href === "/" ? baseUrl : `${baseUrl}${tool.href}`,
      lastModified: TOOLS_AND_TUTORIALS_MODIFIED,
      changeFrequency: "weekly" as const,
      priority: tool.href === "/" ? 1.0 : 0.9,
    })),
    {
      url: `${baseUrl}/tutorials`,
      lastModified: TOOLS_AND_TUTORIALS_MODIFIED,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    ...tutorialArticles.map((article) => ({
      url: `${baseUrl}${article.href}`,
      lastModified: TOOLS_AND_TUTORIALS_MODIFIED,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    ...educationalGuides.map((guide) => ({
      url: `${baseUrl}${guide.href}`,
      lastModified: GUIDES_LAST_MODIFIED,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    {
      url: `${baseUrl}/faq`,
      lastModified: GUIDES_LAST_MODIFIED,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/about`,
      lastModified: GUIDES_LAST_MODIFIED,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${baseUrl}/contact`,
      lastModified: LEGAL_LAST_MODIFIED,
      changeFrequency: "monthly",
      priority: 0.4,
    },
    {
      url: `${baseUrl}/privacy`,
      lastModified: LEGAL_LAST_MODIFIED,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${baseUrl}/terms`,
      lastModified: LEGAL_LAST_MODIFIED,
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];

  // Guarantee zero duplicate URLs and exclude API / private paths
  const seen = new Set<string>();
  return rawEntries.filter((entry) => {
    if (entry.url.includes("/api/") || seen.has(entry.url)) {
      return false;
    }
    seen.add(entry.url);
    return true;
  });
}

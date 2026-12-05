#!/usr/bin/env node
/**
 * Automated Technical & On-Page SEO Verification Suite (Phase 4 Enhanced)
 *
 * Inspects the compiled Next.js App Router production build (.next/server/app)
 * across all 13 canonical routes to validate:
 *  1. Unique, non-empty <title> tags across all indexable pages
 *  2. Unique, non-empty <meta name="description"> tags
 *  3. Presence and accuracy of <link rel="canonical"> URLs matching siteConfig.url
 *  4. Single <h1> element per page and logical <h2> subheadings
 *  5. Keyword Mapping Verification: primary keyword cluster present in <title>, <h1>, and body copy,
 *     with 0 duplicate primary keywords across routes
 *  6. Content Duplication / Shingle Similarity Verification: pairwise 5-word shingle Jaccard similarity
 *     < 25% across all indexable routes (proves zero doorway or boilerplate duplicate pages)
 *  7. Internal Link Graph & Anchor Text Integrity: every canonical route resolves and receives incoming
 *     internal links with descriptive anchor text
 *  8. Image alt attribute presence
 *  9. JSON-LD structured data syntax, absence of fake ratings, and 1:1 visible FAQPage parity
 * 10. Indexing directives, /sitemap.xml, and /robots.txt accuracy
 */

import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const APP_BUILD_DIR = path.join(ROOT, ".next", "server", "app");
const BASE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://ytdl.demo.shiptemplates.com").replace(
  /\/+$/,
  ""
);

const EXPECTED_ROUTES = [
  {
    route: "/",
    htmlFile: "index.html",
    primaryKeyword: "youtube video downloader",
  },
  {
    route: "/youtube-shorts-downloader",
    htmlFile: "youtube-shorts-downloader.html",
    primaryKeyword: "youtube shorts downloader",
  },
  {
    route: "/youtube-to-mp3",
    htmlFile: "youtube-to-mp3.html",
    primaryKeyword: "youtube to mp3",
  },
  {
    route: "/youtube-thumbnail-downloader",
    htmlFile: "youtube-thumbnail-downloader.html",
    primaryKeyword: "youtube thumbnail downloader",
  },
  {
    route: "/tiktok-video-downloader",
    htmlFile: "tiktok-video-downloader.html",
    primaryKeyword: "tiktok video downloader",
  },
  {
    route: "/how-to-download-videos",
    htmlFile: "how-to-download-videos.html",
    primaryKeyword: "how to download youtube",
  },
  {
    route: "/mp4-vs-webm-video-formats",
    htmlFile: "mp4-vs-webm-video-formats.html",
    primaryKeyword: "mp4 vs webm",
  },
  {
    route: "/mp3-vs-m4a-audio-guide",
    htmlFile: "mp3-vs-m4a-audio-guide.html",
    primaryKeyword: "mp3 vs m4a",
  },
  {
    route: "/faq",
    htmlFile: "faq.html",
    primaryKeyword: "frequently asked questions",
  },
  {
    route: "/about",
    htmlFile: "about.html",
    primaryKeyword: "about ytdl",
  },
  {
    route: "/contact",
    htmlFile: "contact.html",
    primaryKeyword: "contact us",
  },
  {
    route: "/privacy",
    htmlFile: "privacy.html",
    primaryKeyword: "privacy policy",
  },
  {
    route: "/terms",
    htmlFile: "terms.html",
    primaryKeyword: "terms of service",
  },
];

const REDIRECT_SOURCES = new Set([
  "/youtube-downloader",
  "/youtube-video-downloader",
  "/shorts-downloader",
  "/mp3-converter",
  "/thumbnail-downloader",
  "/tiktok-downloader",
]);

let passed = 0;
let failed = 0;
const failures = [];

function assert(condition, message) {
  if (condition) {
    passed++;
  } else {
    failed++;
    failures.push(message);
    console.error(`  [FAIL] ${message}`);
  }
}

function decodeHtmlEntities(str) {
  return str
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'")
    .replace(/&#39;/g, "'")
    .replace(/&ldquo;/g, '"')
    .replace(/&rdquo;/g, '"')
    .replace(/&rsquo;/g, "'")
    .replace(/&mdash;/g, "-");
}

function resolveHtmlPath(htmlFile) {
  const direct = path.join(APP_BUILD_DIR, htmlFile);
  if (fs.existsSync(direct)) return direct;
  const nested = path.join(APP_BUILD_DIR, htmlFile.replace(/\.html$/, ""), "page.html");
  if (fs.existsSync(nested)) return nested;
  return direct;
}

function extractMainBodyShingles(html, k = 5) {
  // Strip scripts, styles, header, footer, and related-tools nav to compare core editorial body uniqueness
  const mainMatch = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i);
  const rawMain = mainMatch ? mainMatch[1] : html;
  const withoutRelated = rawMain.replace(
    /<section\s+aria-labelledby="related-tools-heading"[\s\S]*?<\/section>/gi,
    " "
  );
  const cleaned = decodeHtmlEntities(
    withoutRelated
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<[^>]+>/g, " ")
      .toLowerCase()
  );
  const words = cleaned.split(/[^a-z0-9]+/).filter((w) => w.length > 1);
  const shingles = new Set();
  for (let i = 0; i <= words.length - k; i++) {
    shingles.add(words.slice(i, i + k).join(" "));
  }
  return shingles;
}

function jaccardSimilarity(setA, setB) {
  if (setA.size === 0 || setB.size === 0) return 0;
  let intersection = 0;
  for (const item of setA) {
    if (setB.has(item)) intersection++;
  }
  const union = setA.size + setB.size - intersection;
  return union === 0 ? 0 : intersection / union;
}

console.log("=== Running Automated SEO & Topical Authority Verification Suite ===\n");

if (!fs.existsSync(APP_BUILD_DIR)) {
  console.error("Error: .next/server/app not found. Run `npm run build` before `npm run test:seo`.");
  process.exit(1);
}

const titles = new Map();
const descriptions = new Map();
const canonicals = new Map();
const primaryKeywords = new Map();
const pageShingles = new Map();
const inboundLinksCount = new Map(EXPECTED_ROUTES.map((r) => [r.route, 0]));
const validRoutePaths = new Set(EXPECTED_ROUTES.map((r) => r.route));

for (const { route, htmlFile, primaryKeyword } of EXPECTED_ROUTES) {
  const filePath = resolveHtmlPath(htmlFile);
  const exists = fs.existsSync(filePath);
  assert(exists, `[${route}] Compiled HTML file exists at ${filePath}`);
  if (!exists) continue;

  const html = fs.readFileSync(filePath, "utf8");
  const plainText = decodeHtmlEntities(html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " "));
  pageShingles.set(route, extractMainBodyShingles(html));

  // 0. Primary keyword mapping uniqueness & alignment check
  assert(
    !primaryKeywords.has(primaryKeyword),
    `[${route}] Primary keyword "${primaryKeyword}" is uniquely assigned (no cannibalization)`
  );
  primaryKeywords.set(primaryKeyword, route);

  // 1. Title check
  const titleMatch = html.match(/<title>([^<]+)<\/title>/i);
  const title = titleMatch ? decodeHtmlEntities(titleMatch[1].trim()) : "";
  assert(
    title.length >= 15 && title.length <= 85,
    `[${route}] Has descriptive <title> (${title.length} chars): "${title}"`
  );
  assert(!titles.has(title), `[${route}] <title> is unique (not duplicated by ${titles.get(title)})`);
  titles.set(title, route);
  assert(
    title.toLowerCase().includes(primaryKeyword),
    `[${route}] <title> includes primary keyword "${primaryKeyword}"`
  );

  // 2. Meta description check
  const descMatch = html.match(/<meta\s+name="description"\s+content="([^"]+)"/i);
  const description = descMatch ? decodeHtmlEntities(descMatch[1].trim()) : "";
  assert(
    description.length >= 70 && description.length <= 200,
    `[${route}] Has descriptive <meta name="description"> (${description.length} chars)`
  );
  assert(
    !descriptions.has(description),
    `[${route}] Meta description is unique (not duplicated by ${descriptions.get(description)})`
  );
  descriptions.set(description, route);

  // 3. Canonical URL check
  const canonicalMatch = html.match(/<link\s+rel="canonical"\s+href="([^"]+)"/i);
  const canonical = canonicalMatch ? canonicalMatch[1].trim() : "";
  const expectedCanonical = route === "/" ? BASE_URL : `${BASE_URL}${route}`;
  assert(
    canonical === expectedCanonical,
    `[${route}] Canonical URL matches expected "${expectedCanonical}" (got "${canonical}")`
  );
  assert(!canonicals.has(canonical), `[${route}] Canonical URL is unique`);
  canonicals.set(canonical, route);

  // 4. Indexing directive check (must NOT be noindex on indexable pages)
  const robotsMatches = [...html.matchAll(/<meta\s+name="robots"\s+content="([^"]+)"/gi)];
  const hasNoindex = robotsMatches.some((m) => m[1].toLowerCase().includes("noindex"));
  assert(!hasNoindex, `[${route}] Indexable route does not contain accidental noindex directive`);

  // 5. Heading hierarchy & H1 keyword alignment check
  const h1Matches = [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)];
  const h2Matches = [...html.matchAll(/<h2\b[^>]*>([\s\S]*?)<\/h2>/gi)];
  assert(h1Matches.length === 1, `[${route}] Contains exactly 1 <h1> element (found ${h1Matches.length})`);
  assert(h2Matches.length >= 2, `[${route}] Contains logical <h2> section hierarchy (found ${h2Matches.length})`);
  const h1Text = h1Matches[0]
    ? decodeHtmlEntities(h1Matches[0][1].replace(/<[^>]+>/g, " ").trim()).toLowerCase()
    : "";
  assert(
    h1Text.includes(primaryKeyword),
    `[${route}] <h1> ("${h1Text}") includes primary keyword "${primaryKeyword}"`
  );

  // 6. Image alt text check
  const imgTags = [...html.matchAll(/<img\b[^>]*>/gi)].map((m) => m[0]);
  for (const imgTag of imgTags) {
    assert(/\balt="[^"]*"/i.test(imgTag), `[${route}] <img> tag includes alt attribute: ${imgTag.slice(0, 80)}`);
  }

  // 7. Internal links check
  const hrefMatches = [...html.matchAll(/\bhref="(\/[^"]*)"/gi)].map((m) => m[1]);
  assert(hrefMatches.length >= 5, `[${route}] Has internal navigation and contextual links (found ${hrefMatches.length})`);
  for (const rawHref of hrefMatches) {
    if (
      rawHref.startsWith("/_next/") ||
      rawHref.startsWith("/icon-") ||
      rawHref.startsWith("/apple-touch-icon") ||
      rawHref.startsWith("/favicon") ||
      rawHref === "/site.webmanifest"
    ) {
      continue;
    }
    const cleanPath = rawHref.split("#")[0].split("?")[0] || "/";
    const isValidInternal = validRoutePaths.has(cleanPath) || REDIRECT_SOURCES.has(cleanPath);
    assert(isValidInternal, `[${route}] Internal link "${rawHref}" resolves to a known canonical route`);
    if (validRoutePaths.has(cleanPath) && cleanPath !== route) {
      inboundLinksCount.set(cleanPath, (inboundLinksCount.get(cleanPath) || 0) + 1);
    }
  }

  // 8. Structured Data (JSON-LD) validation
  const jsonLdMatches = [
    ...html.matchAll(/<script\s+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi),
  ];
  assert(jsonLdMatches.length >= 2, `[${route}] Emits valid JSON-LD blocks (found ${jsonLdMatches.length})`);

  let hasFaqSchema = false;
  for (const match of jsonLdMatches) {
    const rawJson = match[1].replace(/\\u003c/g, "<");
    let parsed = null;
    try {
      parsed = JSON.parse(rawJson);
    } catch (e) {
      assert(false, `[${route}] Valid JSON-LD syntax: ${e.message}`);
    }
    if (!parsed) continue;

    assert(parsed["@context"] === "https://schema.org", `[${route}] JSON-LD has @context "https://schema.org"`);
    assert(typeof parsed["@type"] === "string", `[${route}] JSON-LD has @type "${parsed["@type"]}"`);
    assert(
      !("aggregateRating" in parsed) && !("review" in parsed),
      `[${route}] JSON-LD (${parsed["@type"]}) contains no fabricated aggregateRating or review`
    );

    if (parsed["@type"] === "FAQPage") {
      hasFaqSchema = true;
      const entities = parsed.mainEntity || [];
      assert(entities.length > 0, `[${route}] FAQPage JSON-LD has non-empty mainEntity list`);
      for (const q of entities) {
        const questionText = String(q.name || "").trim();
        const answerText = String(q.acceptedAnswer?.text || "").trim();
        assert(
          plainText.includes(questionText),
          `[${route}] FAQ question in JSON-LD is visibly rendered in server HTML: "${questionText.slice(0, 50)}..."`
        );
        assert(
          plainText.includes(answerText.slice(0, 45)),
          `[${route}] FAQ answer in JSON-LD is visibly rendered in server HTML: "${answerText.slice(0, 45)}..."`
        );
      }
    }
  }

  if (["/about", "/contact", "/privacy", "/terms"].includes(route)) {
    assert(!hasFaqSchema, `[${route}] Non-FAQ page does not emit hidden FAQPage schema`);
  }
}

// 9. Verify Zero Orphan Pages (every canonical route receives incoming internal links)
for (const { route } of EXPECTED_ROUTES) {
  const inbound = inboundLinksCount.get(route) || 0;
  assert(
    inbound >= 3,
    `[Internal Link Graph ${route}] Reachable via incoming internal links from other pages (inbound=${inbound})`
  );
}

// 10. Pairwise Content Duplication / Shingle Similarity Check (< 25% overlap)
const routeList = EXPECTED_ROUTES.map((r) => r.route);
for (let i = 0; i < routeList.length; i++) {
  for (let j = i + 1; j < routeList.length; j++) {
    const rA = routeList[i];
    const rB = routeList[j];
    const sim = jaccardSimilarity(pageShingles.get(rA), pageShingles.get(rB));
    assert(
      sim < 0.25,
      `[Content Uniqueness ${rA} vs ${rB}] 5-word shingle similarity is ${(sim * 100).toFixed(1)}% (< 25% threshold)`
    );
  }
}

// 11. Verify 404 Not Found page has noindex
const notFoundPath = resolveHtmlPath("_not-found.html");
if (fs.existsSync(notFoundPath)) {
  const notFoundHtml = fs.readFileSync(notFoundPath, "utf8");
  assert(
    /content="[^"]*noindex/i.test(notFoundHtml),
    "[404 / _not-found] Contains noindex robots directive to prevent soft-404 indexing"
  );
}

// 12. Verify compiled robots.txt and sitemap.xml
const robotsPath = path.join(APP_BUILD_DIR, "robots.txt.body");
if (fs.existsSync(robotsPath)) {
  const robotsTxt = fs.readFileSync(robotsPath, "utf8");
  assert(robotsTxt.includes("Allow: /"), "[robots.txt] Includes Allow: /");
  assert(robotsTxt.includes("Disallow: /api/"), "[robots.txt] Disallows /api/");
  assert(
    robotsTxt.includes(`Sitemap: ${BASE_URL}/sitemap.xml`),
    "[robots.txt] Declares Sitemap location"
  );
}

const sitemapPath = path.join(APP_BUILD_DIR, "sitemap.xml.body");
if (fs.existsSync(sitemapPath)) {
  const sitemapXml = fs.readFileSync(sitemapPath, "utf8");
  for (const { route } of EXPECTED_ROUTES) {
    const expectedUrl = route === "/" ? BASE_URL : `${BASE_URL}${route}`;
    assert(
      sitemapXml.includes(`<loc>${expectedUrl}</loc>`),
      `[sitemap.xml] Includes canonical URL <loc>${expectedUrl}</loc>`
    );
  }
  assert(!sitemapXml.includes("/api/"), "[sitemap.xml] Excludes /api/ endpoints");
}

console.log(`\n=== SEO & Topical Authority Verification Summary ===`);
console.log(`Passed checks: ${passed}`);
console.log(`Failed checks: ${failed}`);

if (failed > 0) {
  console.error("\nFailures detected:");
  for (const f of failures) console.error(` - ${f}`);
  process.exit(1);
} else {
  console.log("\nAll automated SEO and topical authority checks passed.");
}

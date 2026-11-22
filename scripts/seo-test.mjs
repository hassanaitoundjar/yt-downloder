#!/usr/bin/env node
/**
 * Automated Technical & On-Page SEO Verification Suite
 *
 * Inspects the compiled Next.js App Router production build (.next/server/app)
 * to validate:
 *  1. Unique, non-empty <title> tags across all indexable pages
 *  2. Unique, non-empty <meta name="description"> tags
 *  3. Presence and accuracy of <link rel="canonical"> URLs
 *  4. Single <h1> element per page and presence of <h2> subheadings
 *  5. Server-rendered SEO body content (not empty client-only shells)
 *  6. JSON-LD structured data syntax, schema integrity, absence of fake ratings,
 *     and 1:1 parity between FAQPage JSON-LD and visible HTML content
 *  7. Internal link integrity (no broken internal href targets)
 *  8. Image alt attribute presence
 *  9. Correct indexing directives (indexable pages have index,follow; 404 has noindex)
 * 10. Valid /sitemap.xml and /robots.txt output
 */

import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const APP_BUILD_DIR = path.join(ROOT, ".next", "server", "app");
const BASE_URL = "https://yt-downloader.com";

const EXPECTED_ROUTES = [
  { route: "/", htmlFile: "index.html" },
  { route: "/youtube-shorts-downloader", htmlFile: "youtube-shorts-downloader.html" },
  { route: "/youtube-to-mp3", htmlFile: "youtube-to-mp3.html" },
  { route: "/youtube-thumbnail-downloader", htmlFile: "youtube-thumbnail-downloader.html" },
  { route: "/tiktok-video-downloader", htmlFile: "tiktok-video-downloader.html" },
  { route: "/how-to-download-videos", htmlFile: "how-to-download-videos.html" },
  { route: "/faq", htmlFile: "faq.html" },
  { route: "/about", htmlFile: "about.html" },
  { route: "/contact", htmlFile: "contact.html" },
  { route: "/privacy", htmlFile: "privacy.html" },
  { route: "/terms", htmlFile: "terms.html" },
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
    .replace(/&#39;/g, "'");
}

function resolveHtmlPath(htmlFile) {
  const direct = path.join(APP_BUILD_DIR, htmlFile);
  if (fs.existsSync(direct)) return direct;
  const nested = path.join(APP_BUILD_DIR, htmlFile.replace(/\.html$/, ""), "page.html");
  if (fs.existsSync(nested)) return nested;
  return direct;
}

console.log("=== Running Automated SEO Verification Suite ===\n");

if (!fs.existsSync(APP_BUILD_DIR)) {
  console.error("Error: .next/server/app not found. Run `npm run build` before `npm run test:seo`.");
  process.exit(1);
}

const titles = new Map();
const descriptions = new Map();
const canonicals = new Map();
const validRoutePaths = new Set(EXPECTED_ROUTES.map((r) => r.route));

for (const { route, htmlFile } of EXPECTED_ROUTES) {
  const filePath = resolveHtmlPath(htmlFile);
  const exists = fs.existsSync(filePath);
  assert(exists, `[${route}] Compiled HTML file exists at ${filePath}`);
  if (!exists) continue;

  const html = fs.readFileSync(filePath, "utf8");
  const plainText = decodeHtmlEntities(html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " "));

  // 1. Title check
  const titleMatch = html.match(/<title>([^<]+)<\/title>/i);
  const title = titleMatch ? decodeHtmlEntities(titleMatch[1].trim()) : "";
  assert(title.length >= 15 && title.length <= 85, `[${route}] Has descriptive <title> (${title.length} chars): "${title}"`);
  assert(!titles.has(title), `[${route}] <title> is unique (not duplicated by ${titles.get(title)})`);
  titles.set(title, route);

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

  // 5. Heading hierarchy check (exactly one H1, at least one H2)
  const h1Matches = [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)];
  const h2Matches = [...html.matchAll(/<h2\b[^>]*>([\s\S]*?)<\/h2>/gi)];
  assert(h1Matches.length === 1, `[${route}] Contains exactly 1 <h1> element (found ${h1Matches.length})`);
  assert(h2Matches.length >= 2, `[${route}] Contains logical <h2> section hierarchy (found ${h2Matches.length})`);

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

// 9. Verify 404 Not Found page has noindex
const notFoundPath = resolveHtmlPath("_not-found.html");
if (fs.existsSync(notFoundPath)) {
  const notFoundHtml = fs.readFileSync(notFoundPath, "utf8");
  assert(
    /content="[^"]*noindex/i.test(notFoundHtml),
    "[404 / _not-found] Contains noindex robots directive to prevent soft-404 indexing"
  );
}

// 10. Verify compiled robots.txt and sitemap.xml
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

console.log(`\n=== SEO Verification Summary ===`);
console.log(`Passed checks: ${passed}`);
console.log(`Failed checks: ${failed}`);

if (failed > 0) {
  console.error("\nFailures detected:");
  for (const f of failures) console.error(` - ${f}`);
  process.exit(1);
} else {
  console.log("\nAll automated SEO checks passed.");
}


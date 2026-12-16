#!/usr/bin/env node
/**
 * Comprehensive Technical, On-Page, Social & Structured Data SEO Verification Suite
 *
 * 1. Static Build Artifacts (.next/server/app):
 *    - All 13 canonical routes present with unique primary keyword mapping
 *    - Unique <title> tags (target 45–60 chars) & <meta name="description"> (target 135–160 chars)
 *    - Single <h1> and logical <h2> heading hierarchy
 *    - Exact <link rel="canonical"> URLs matching siteConfig.url
 *    - Complete Open Graph (og:title, og:description, og:type, og:url, og:site_name, og:image 1200x630)
 *    - Complete Twitter/X Card (twitter:card, twitter:title, twitter:description, twitter:image)
 *    - Robots directives (indexable pages free of noindex; 404 has single noindex & no canonical)
 *    - JSON-LD syntax, @id consistency, zero duplicate @type per page, zero fake ratings,
 *      HowTo restricted to instructional pages, 1:1 visible FAQPage parity, TechArticle on guides
 *    - Internal link graph (>= 3 inbound links per canonical page) & < 25% 5-gram shingle overlap
 *    - Sitemap XML (exact 13 canonical URLs only) & robots.txt (allows CSS/JS under /_next/, blocks /api/)
 *
 * 2. Live Production HTTP Server Verification (`next start`):
 *    - HTTP 200 on all 18 canonical URLs, /robots.txt, /sitemap.xml, /llm.txt, and /llms.txt
 *    - Strict-Transport-Security header present; X-Powered-By header absent
 *    - HTTP 308 permanent redirects on legacy routes and HTTP -> HTTPS (X-Forwarded-Proto: http)
 *    - HTTP 200 + image/png + 1200x630 PNG dimensions on every og:image and twitter:image endpoint
 *    - Genuine HTTP 404 on unknown routes + X-Robots-Tag: noindex on /api/*
 */

import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const APP_BUILD_DIR = path.join(ROOT, ".next", "server", "app");
const BASE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://videograbnow.online"
).replace(/\/+$/, "");
const PROD_HOSTNAME = new URL(BASE_URL).hostname;
const TEST_PORT = Number(process.env.SEO_TEST_PORT || 3479);
const LOCAL_BASE = `http://127.0.0.1:${TEST_PORT}`;

const EXPECTED_ROUTES = [
  {
    route: "/",
    htmlFile: "index.html",
    primaryKeyword: "youtube video downloader",
    expectHowTo: true,
    expectArticle: false,
    expectSoftware: true,
  },
  {
    route: "/youtube-shorts-downloader",
    htmlFile: "youtube-shorts-downloader.html",
    primaryKeyword: "youtube shorts downloader",
    expectHowTo: true,
    expectArticle: false,
    expectSoftware: true,
  },
  {
    route: "/youtube-to-mp3",
    htmlFile: "youtube-to-mp3.html",
    primaryKeyword: "youtube to mp3",
    expectHowTo: true,
    expectArticle: false,
    expectSoftware: true,
  },
  {
    route: "/youtube-thumbnail-downloader",
    htmlFile: "youtube-thumbnail-downloader.html",
    primaryKeyword: "youtube thumbnail downloader",
    expectHowTo: true,
    expectArticle: false,
    expectSoftware: true,
  },
  {
    route: "/tiktok-video-downloader",
    htmlFile: "tiktok-video-downloader.html",
    primaryKeyword: "tiktok video downloader",
    expectHowTo: true,
    expectArticle: false,
    expectSoftware: true,
  },
  {
    route: "/tutorials",
    htmlFile: "tutorials.html",
    primaryKeyword: "download tutorials",
    expectHowTo: false,
    expectArticle: false,
    expectSoftware: false,
  },
  {
    route: "/tutorials/how-to-download-youtube-shorts-in-hd",
    htmlFile: "tutorials/how-to-download-youtube-shorts-in-hd.html",
    primaryKeyword: "how to download youtube shorts in hd",
    expectHowTo: true,
    expectArticle: true,
    expectSoftware: false,
  },
  {
    route: "/tutorials/how-to-download-tiktok-videos-without-watermark",
    htmlFile: "tutorials/how-to-download-tiktok-videos-without-watermark.html",
    primaryKeyword: "how to download tiktok videos without watermark",
    expectHowTo: true,
    expectArticle: true,
    expectSoftware: false,
  },
  {
    route: "/tutorials/how-to-save-youtube-thumbnails-in-full-resolution",
    htmlFile: "tutorials/how-to-save-youtube-thumbnails-in-full-resolution.html",
    primaryKeyword: "how to save youtube thumbnails in full resolution",
    expectHowTo: true,
    expectArticle: true,
    expectSoftware: false,
  },
  {
    route: "/tutorials/youtube-to-mp3-audio-quality-and-format-guide",
    htmlFile: "tutorials/youtube-to-mp3-audio-quality-and-format-guide.html",
    primaryKeyword: "audio quality and format guide",
    expectHowTo: true,
    expectArticle: true,
    expectSoftware: false,
  },
  {
    route: "/how-to-download-videos",
    htmlFile: "how-to-download-videos.html",
    primaryKeyword: "how to download youtube",
    expectHowTo: true,
    expectArticle: true,
    expectSoftware: false,
  },
  {
    route: "/mp4-vs-webm-video-formats",
    htmlFile: "mp4-vs-webm-video-formats.html",
    primaryKeyword: "mp4 vs webm",
    expectHowTo: false,
    expectArticle: true,
    expectSoftware: false,
  },
  {
    route: "/mp3-vs-m4a-audio-guide",
    htmlFile: "mp3-vs-m4a-audio-guide.html",
    primaryKeyword: "mp3 vs m4a",
    expectHowTo: false,
    expectArticle: true,
    expectSoftware: false,
  },
  {
    route: "/faq",
    htmlFile: "faq.html",
    primaryKeyword: "frequently asked questions",
    expectHowTo: false,
    expectArticle: false,
    expectSoftware: false,
  },
  {
    route: "/about",
    htmlFile: "about.html",
    primaryKeyword: "about ytdl",
    expectHowTo: false,
    expectArticle: false,
    expectSoftware: false,
  },
  {
    route: "/contact",
    htmlFile: "contact.html",
    primaryKeyword: "contact us",
    expectHowTo: false,
    expectArticle: false,
    expectSoftware: false,
  },
  {
    route: "/privacy",
    htmlFile: "privacy.html",
    primaryKeyword: "privacy policy",
    expectHowTo: false,
    expectArticle: false,
    expectSoftware: false,
  },
  {
    route: "/terms",
    htmlFile: "terms.html",
    primaryKeyword: "terms of service",
    expectHowTo: false,
    expectArticle: false,
    expectSoftware: false,
  },
];

const REDIRECT_PAIRS = [
  ["/youtube-downloader", "/"],
  ["/youtube-video-downloader", "/"],
  ["/shorts-downloader", "/youtube-shorts-downloader"],
  ["/mp3-converter", "/youtube-to-mp3"],
  ["/thumbnail-downloader", "/youtube-thumbnail-downloader"],
  ["/tiktok-downloader", "/tiktok-video-downloader"],
];
const REDIRECT_SOURCES = new Set(REDIRECT_PAIRS.map(([src]) => src));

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

function getMetaContent(html, attrName, attrValue) {
  const escaped = attrValue.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const re1 = new RegExp(
    `<meta\\b[^>]*\\b${attrName}="${escaped}"[^>]*\\bcontent="([^"]*)"[^>]*>`,
    "i"
  );
  const m1 = html.match(re1);
  if (m1) return decodeHtmlEntities(m1[1].trim());
  const re2 = new RegExp(
    `<meta\\b[^>]*\\bcontent="([^"]*)"[^>]*\\b${attrName}="${escaped}"[^>]*>`,
    "i"
  );
  const m2 = html.match(re2);
  return m2 ? decodeHtmlEntities(m2[1].trim()) : "";
}

function resolveHtmlPath(htmlFile) {
  const direct = path.join(APP_BUILD_DIR, htmlFile);
  if (fs.existsSync(direct)) return direct;
  const nested = path.join(
    APP_BUILD_DIR,
    htmlFile.replace(/\.html$/, ""),
    "page.html"
  );
  if (fs.existsSync(nested)) return nested;
  return direct;
}

function extractMainBodyShingles(html, k = 5) {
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

async function waitForServer(url, timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.status > 0) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 150));
  }
  throw new Error(`Next.js server at ${url} did not start within ${timeoutMs}ms`);
}

function parsePngDimensions(buf) {
  // PNG signature (8 bytes) + IHDR chunk length (4 bytes) + "IHDR" (4 bytes) + width (4B BE) + height (4B BE)
  if (
    buf.length < 24 ||
    buf[0] !== 0x89 ||
    buf[1] !== 0x50 ||
    buf[2] !== 0x4e ||
    buf[3] !== 0x47
  ) {
    return null;
  }
  return {
    width: buf.readUInt32BE(16),
    height: buf.readUInt32BE(20),
  };
}

async function runLiveHttpChecks(socialImageUrls) {
  const server = spawn("npx", ["next", "start", "-p", String(TEST_PORT)], {
    env: { ...process.env, NODE_ENV: "production" },
    stdio: ["ignore", "pipe", "pipe"],
  });

  try {
    await waitForServer(`${LOCAL_BASE}/`);

    // 1. Check all 13 canonical routes over real HTTP
    for (const { route } of EXPECTED_ROUTES) {
      const res = await fetch(`${LOCAL_BASE}${route}`, { redirect: "manual" });
      assert(
        res.status === 200,
        `[HTTP ${route}] Returns HTTP 200 OK (got ${res.status})`
      );
      const hsts = res.headers.get("strict-transport-security") || "";
      assert(
        hsts.includes("max-age=63072000") && hsts.includes("includeSubDomains"),
        `[HTTP ${route}] Includes production-safe Strict-Transport-Security header ("${hsts}")`
      );
      assert(
        !res.headers.has("x-powered-by"),
        `[HTTP ${route}] Suppresses X-Powered-By header`
      );
      await res.arrayBuffer();
    }

    // 2. Check legacy 308 permanent redirects
    for (const [src, expectedDest] of REDIRECT_PAIRS) {
      const res = await fetch(`${LOCAL_BASE}${src}`, { redirect: "manual" });
      const loc = res.headers.get("location") || "";
      assert(
        res.status === 308 && (loc === expectedDest || loc.endsWith(expectedDest)),
        `[HTTP Redirect ${src}] Returns 308 -> ${expectedDest} (got ${res.status} -> ${loc})`
      );
    }

    // 3. Check HTTP -> HTTPS permanent redirect when X-Forwarded-Proto: http on production hostname
    if (BASE_URL.startsWith("https://")) {
      const httpRes = await fetch(`${LOCAL_BASE}/faq`, {
        redirect: "manual",
        headers: {
          Host: PROD_HOSTNAME,
          "X-Forwarded-Proto": "http",
        },
      });
      const loc = httpRes.headers.get("location") || "";
      assert(
        (httpRes.status === 308 || httpRes.status === 301) &&
          loc === `${BASE_URL}/faq`,
        `[HTTP->HTTPS Redirect] Forwarded HTTP request redirects permanently (${httpRes.status}) to "${BASE_URL}/faq" (got "${loc}")`
      );
    }

    // 4. Verify all Open Graph and Twitter ImageResponse endpoints return HTTP 200 + 1200x630 PNG
    for (const absUrl of socialImageUrls) {
      const parsedUrl = new URL(absUrl);
      const localImgUrl = `${LOCAL_BASE}${parsedUrl.pathname}${parsedUrl.search}`;
      const res = await fetch(localImgUrl);
      const contentType = res.headers.get("content-type") || "";
      const buf = Buffer.from(await res.arrayBuffer());
      const dims = parsePngDimensions(buf);

      assert(
        res.status === 200,
        `[Social Image ${parsedUrl.pathname}] Returns HTTP 200 (got ${res.status})`
      );
      assert(
        contentType.includes("image/png"),
        `[Social Image ${parsedUrl.pathname}] Returns Content-Type image/png (got "${contentType}")`
      );
      assert(
        dims !== null && dims.width === 1200 && dims.height === 630,
        `[Social Image ${parsedUrl.pathname}] Renders valid 1200x630 PNG (${dims ? `${dims.width}x${dims.height}, ${buf.length}B` : "invalid PNG"})`
      );
    }

    // 5. Verify genuine HTTP 404 response, single robots tag, and no canonical tag
    const res404 = await fetch(`${LOCAL_BASE}/nonexistent-seo-audit-404-page`);
    const html404 = await res404.text();
    const robots404 = [
      ...html404.matchAll(/<meta\s+name="robots"\s+content="([^"]+)"/gi),
    ];
    assert(
      res404.status === 404,
      `[HTTP 404] Unknown URL returns genuine HTTP 404 status (got ${res404.status})`
    );
    assert(
      robots404.length === 1 && robots404[0][1].toLowerCase().includes("noindex"),
      `[HTTP 404] Emits exactly 1 noindex <meta name="robots"> tag (found ${robots404.length})`
    );
    assert(
      !/<link\s+rel="canonical"/i.test(html404),
      "[HTTP 404] Does not emit a <link rel=\"canonical\"> tag"
    );

    // 6. Verify /robots.txt, /sitemap.xml, /llm.txt, /llms.txt, and /api/info X-Robots-Tag over HTTP
    const [robotsRes, sitemapRes, llmRes, llmsRes, apiRes] = await Promise.all([
      fetch(`${LOCAL_BASE}/robots.txt`),
      fetch(`${LOCAL_BASE}/sitemap.xml`),
      fetch(`${LOCAL_BASE}/llm.txt`),
      fetch(`${LOCAL_BASE}/llms.txt`),
      fetch(`${LOCAL_BASE}/api/info`),
    ]);
    assert(robotsRes.status === 200, "[HTTP /robots.txt] Returns HTTP 200");
    assert(sitemapRes.status === 200, "[HTTP /sitemap.xml] Returns HTTP 200");
    assert(llmRes.status === 200, "[HTTP /llm.txt] Returns HTTP 200");
    assert(llmsRes.status === 200, "[HTTP /llms.txt] Returns HTTP 200");

    const [llmBody, llmsBody] = await Promise.all([llmRes.text(), llmsRes.text()]);
    for (const [label, body] of [
      ["/llm.txt", llmBody],
      ["/llms.txt", llmsBody],
    ]) {
      assert(
        /^#\s+\S+/m.test(body),
        `[HTTP ${label}] Contains a valid Markdown H1 header`
      );
      assert(
        /^>\s+\S+/m.test(body),
        `[HTTP ${label}] Contains a Markdown blockquote summary`
      );
      const mdLinks = [...body.matchAll(/\[[^\]]+\]\(https?:\/\/[^)\s]+\)/g)];
      assert(
        mdLinks.length >= 5,
        `[HTTP ${label}] Contains valid Markdown links (${mdLinks.length} found)`
      );
    }

    assert(
      apiRes.status === 400 &&
        (apiRes.headers.get("x-robots-tag") || "").includes("noindex"),
      "[HTTP /api/info] Includes X-Robots-Tag: noindex"
    );
  } finally {
    server.kill("SIGTERM");
  }
}

async function main() {
  console.log("=== Running Automated SEO, Social & Structured Data Verification Suite ===\n");

  if (!fs.existsSync(APP_BUILD_DIR)) {
    console.error(
      "Error: .next/server/app not found. Run `npm run build` before `npm run test:seo`."
    );
    process.exit(1);
  }

  const titles = new Map();
  const descriptions = new Map();
  const canonicals = new Map();
  const primaryKeywords = new Map();
  const pageShingles = new Map();
  const socialImageUrls = new Set();
  const inboundLinksCount = new Map(EXPECTED_ROUTES.map((r) => [r.route, 0]));
  const validRoutePaths = new Set(EXPECTED_ROUTES.map((r) => r.route));

  for (const {
    route,
    htmlFile,
    primaryKeyword,
    expectHowTo,
    expectArticle,
    expectSoftware,
  } of EXPECTED_ROUTES) {
    const filePath = resolveHtmlPath(htmlFile);
    const exists = fs.existsSync(filePath);
    assert(exists, `[${route}] Compiled HTML file exists at ${filePath}`);
    if (!exists) continue;

    const html = fs.readFileSync(filePath, "utf8");
    const plainText = decodeHtmlEntities(
      html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ")
    );
    pageShingles.set(route, extractMainBodyShingles(html));

    // 0. Primary keyword uniqueness
    assert(
      !primaryKeywords.has(primaryKeyword),
      `[${route}] Primary keyword "${primaryKeyword}" is uniquely assigned`
    );
    primaryKeywords.set(primaryKeyword, route);

    // 1. Title checks (target 45–60 chars, unique, includes primary keyword)
    const titleMatch = html.match(/<title>([^<]+)<\/title>/i);
    const title = titleMatch ? decodeHtmlEntities(titleMatch[1].trim()) : "";
    assert(
      title.length >= 45 && title.length <= 62,
      `[${route}] <title> length is optimal (${title.length} chars, target ~50-60): "${title}"`
    );
    assert(
      !titles.has(title),
      `[${route}] <title> is unique (not duplicated by ${titles.get(title)})`
    );
    titles.set(title, route);
    assert(
      title.toLowerCase().includes(primaryKeyword),
      `[${route}] <title> includes primary keyword "${primaryKeyword}"`
    );

    // 2. Meta description checks (target 135–160 chars, unique)
    const description = getMetaContent(html, "name", "description");
    assert(
      description.length >= 135 && description.length <= 160,
      `[${route}] <meta name="description"> length is optimal (${description.length} chars, target ~140-155)`
    );
    assert(
      !descriptions.has(description),
      `[${route}] Meta description is unique (not duplicated by ${descriptions.get(description)})`
    );
    descriptions.set(description, route);

    // 3. Canonical URL check
    const canonicalMatch = html.match(
      /<link\s+rel="canonical"\s+href="([^"]+)"/i
    );
    const canonical = canonicalMatch ? canonicalMatch[1].trim() : "";
    const expectedCanonical = route === "/" ? BASE_URL : `${BASE_URL}${route}`;
    assert(
      canonical === expectedCanonical,
      `[${route}] Canonical URL matches "${expectedCanonical}" (got "${canonical}")`
    );
    assert(!canonicals.has(canonical), `[${route}] Canonical URL is unique`);
    canonicals.set(canonical, route);

    // 4. Open Graph & Twitter/X Social Metadata checks
    const ogTitle = getMetaContent(html, "property", "og:title");
    const ogDesc = getMetaContent(html, "property", "og:description");
    const ogType = getMetaContent(html, "property", "og:type");
    const ogUrl = getMetaContent(html, "property", "og:url");
    const ogSiteName = getMetaContent(html, "property", "og:site_name");
    const ogImage = getMetaContent(html, "property", "og:image");
    const ogImgWidth = getMetaContent(html, "property", "og:image:width");
    const ogImgHeight = getMetaContent(html, "property", "og:image:height");
    const ogImgAlt = getMetaContent(html, "property", "og:image:alt");

    const twCard = getMetaContent(html, "name", "twitter:card");
    const twTitle = getMetaContent(html, "name", "twitter:title");
    const twDesc = getMetaContent(html, "name", "twitter:description");
    const twImage = getMetaContent(html, "name", "twitter:image");
    const twImgAlt = getMetaContent(html, "name", "twitter:image:alt");

    assert(ogTitle.length >= 15, `[${route}] Has og:title ("${ogTitle}")`);
    assert(ogDesc.length >= 40, `[${route}] Has og:description`);
    assert(
      ogType === (expectArticle ? "article" : "website"),
      `[${route}] og:type matches "${expectArticle ? "article" : "website"}" (got "${ogType}")`
    );
    assert(
      ogUrl === expectedCanonical,
      `[${route}] og:url matches canonical "${expectedCanonical}" (got "${ogUrl}")`
    );
    assert(ogSiteName === "YTDL", `[${route}] Has og:site_name="YTDL"`);
    assert(
      ogImage.startsWith(`${BASE_URL}/`),
      `[${route}] og:image is an absolute HTTPS URL on ${BASE_URL} (got "${ogImage}")`
    );
    assert(
      ogImgWidth === "1200" && ogImgHeight === "630",
      `[${route}] og:image dimensions are 1200x630 (got ${ogImgWidth}x${ogImgHeight})`
    );
    assert(ogImgAlt.length >= 10, `[${route}] Has descriptive og:image:alt`);

    assert(
      twCard === "summary_large_image",
      `[${route}] Has twitter:card="summary_large_image" (got "${twCard}")`
    );
    assert(twTitle.length >= 15, `[${route}] Has twitter:title`);
    assert(twDesc.length >= 40, `[${route}] Has twitter:description`);
    assert(
      twImage.startsWith(`${BASE_URL}/`),
      `[${route}] twitter:image is an absolute HTTPS URL on ${BASE_URL} (got "${twImage}")`
    );
    assert(twImgAlt.length >= 10, `[${route}] Has descriptive twitter:image:alt`);

    if (ogImage.startsWith(`${BASE_URL}/`)) socialImageUrls.add(ogImage);
    if (twImage.startsWith(`${BASE_URL}/`)) socialImageUrls.add(twImage);

    // 5. Indexing directives (single robots meta, no noindex)
    const robotsMatches = [
      ...html.matchAll(/<meta\s+name="robots"\s+content="([^"]+)"/gi),
    ];
    assert(
      robotsMatches.length === 1,
      `[${route}] Has exactly 1 <meta name="robots"> tag (found ${robotsMatches.length})`
    );
    const hasNoindex = robotsMatches.some((m) =>
      m[1].toLowerCase().includes("noindex")
    );
    assert(!hasNoindex, `[${route}] Indexable route has no noindex directive`);

    // 6. Heading hierarchy & H1 keyword alignment
    const h1Matches = [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)];
    const h2Matches = [...html.matchAll(/<h2\b[^>]*>([\s\S]*?)<\/h2>/gi)];
    assert(
      h1Matches.length === 1,
      `[${route}] Contains exactly 1 <h1> element (found ${h1Matches.length})`
    );
    assert(
      h2Matches.length >= 2,
      `[${route}] Contains logical <h2> section hierarchy (found ${h2Matches.length})`
    );
    const h1Text = h1Matches[0]
      ? decodeHtmlEntities(h1Matches[0][1].replace(/<[^>]+>/g, " ").trim())
          .replace(/\s+/g, " ")
          .toLowerCase()
      : "";
    assert(
      h1Text.includes(primaryKeyword),
      `[${route}] <h1> ("${h1Text}") includes primary keyword "${primaryKeyword}"`
    );

    // 7. Image alt text check
    const imgTags = [...html.matchAll(/<img\b[^>]*>/gi)].map((m) => m[0]);
    for (const imgTag of imgTags) {
      assert(
        /\balt="[^"]+"/i.test(imgTag),
        `[${route}] <img> tag includes non-empty alt attribute: ${imgTag.slice(0, 80)}`
      );
    }

    // 8. Internal links check
    const hrefMatches = [...html.matchAll(/\bhref="(\/[^"]*)"/gi)].map(
      (m) => m[1]
    );
    assert(
      hrefMatches.length >= 5,
      `[${route}] Has internal navigation and contextual links (found ${hrefMatches.length})`
    );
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
      const isValidInternal =
        validRoutePaths.has(cleanPath) || REDIRECT_SOURCES.has(cleanPath);
      assert(
        isValidInternal,
        `[${route}] Internal link "${rawHref}" resolves to a known canonical route`
      );
      if (validRoutePaths.has(cleanPath) && cleanPath !== route) {
        inboundLinksCount.set(
          cleanPath,
          (inboundLinksCount.get(cleanPath) || 0) + 1
        );
      }
    }

    // 9. Structured Data (JSON-LD) validation
    const jsonLdMatches = [
      ...html.matchAll(
        /<script\s+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi
      ),
    ];
    assert(
      jsonLdMatches.length >= 2,
      `[${route}] Emits valid JSON-LD blocks (found ${jsonLdMatches.length})`
    );

    const seenSchemaTypes = new Set();
    let hasFaqSchema = false;
    let hasHowToSchema = false;
    let hasArticleSchema = false;
    let hasWebPageSchema = false;
    let hasSoftwareSchema = false;

    for (const match of jsonLdMatches) {
      const rawJson = match[1].replace(/\\u003c/g, "<");
      let parsed = null;
      try {
        parsed = JSON.parse(rawJson);
      } catch (e) {
        assert(false, `[${route}] Valid JSON-LD syntax: ${e.message}`);
      }
      if (!parsed) continue;

      const schemaType = parsed["@type"];
      assert(
        parsed["@context"] === "https://schema.org",
        `[${route}] JSON-LD (${schemaType}) has @context "https://schema.org"`
      );
      assert(
        typeof schemaType === "string" && schemaType.length > 0,
        `[${route}] JSON-LD has valid @type`
      );
      assert(
        typeof parsed["@id"] === "string" && parsed["@id"].startsWith(BASE_URL),
        `[${route}] JSON-LD (${schemaType}) has canonical @id "${parsed["@id"]}"`
      );
      assert(
        !seenSchemaTypes.has(schemaType),
        `[${route}] No duplicate JSON-LD entity of @type "${schemaType}"`
      );
      seenSchemaTypes.add(schemaType);

      assert(
        !("aggregateRating" in parsed) && !("review" in parsed),
        `[${route}] JSON-LD (${schemaType}) contains no fabricated aggregateRating or review`
      );

      if (schemaType === "HowTo") hasHowToSchema = true;
      if (schemaType === "WebPage") hasWebPageSchema = true;
      if (schemaType === "SoftwareApplication") hasSoftwareSchema = true;
      if (schemaType === "TechArticle" || schemaType === "Article")
        hasArticleSchema = true;

      if (schemaType === "FAQPage") {
        hasFaqSchema = true;
        const entities = parsed.mainEntity || [];
        assert(
          entities.length > 0,
          `[${route}] FAQPage JSON-LD has non-empty mainEntity list`
        );
        for (const q of entities) {
          const questionText = String(q.name || "").trim();
          const answerText = String(q.acceptedAnswer?.text || "").trim();
          assert(
            plainText.includes(questionText),
            `[${route}] FAQ question in JSON-LD is visibly rendered: "${questionText.slice(0, 50)}..."`
          );
          assert(
            plainText.includes(answerText.slice(0, 45)),
            `[${route}] FAQ answer in JSON-LD is visibly rendered: "${answerText.slice(0, 45)}..."`
          );
        }
      }
    }

    assert(
      hasWebPageSchema,
      `[${route}] Emits WebPage JSON-LD entity`
    );
    assert(
      hasSoftwareSchema === expectSoftware,
      `[${route}] SoftwareApplication schema presence (${hasSoftwareSchema}) matches interactive tool status (${expectSoftware})`
    );
    assert(
      hasHowToSchema === expectHowTo,
      `[${route}] HowTo schema presence (${hasHowToSchema}) matches instructional page status (${expectHowTo})`
    );
    assert(
      hasArticleSchema === expectArticle,
      `[${route}] TechArticle schema presence (${hasArticleSchema}) matches guide page status (${expectArticle})`
    );

    if (["/about", "/contact", "/privacy", "/terms", "/tutorials"].includes(route)) {
      assert(
        !hasFaqSchema,
        `[${route}] Non-FAQ page does not emit hidden FAQPage schema`
      );
    }
  }

  // 10. Verify Zero Orphan Pages
  for (const { route } of EXPECTED_ROUTES) {
    const inbound = inboundLinksCount.get(route) || 0;
    assert(
      inbound >= 3,
      `[Internal Link Graph ${route}] Reachable via >= 3 incoming internal links (inbound=${inbound})`
    );
  }

  // 11. Pairwise Content Duplication / Shingle Similarity Check (< 25% overlap)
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

  // 12. Verify compiled 404 Not Found page (_not-found.html)
  const notFoundPath = resolveHtmlPath("_not-found.html");
  assert(
    fs.existsSync(notFoundPath),
    "[404 / _not-found] Compiled _not-found.html exists"
  );
  if (fs.existsSync(notFoundPath)) {
    const notFoundHtml = fs.readFileSync(notFoundPath, "utf8");
    const nfRobots = [
      ...notFoundHtml.matchAll(/<meta\s+name="robots"\s+content="([^"]+)"/gi),
    ];
    assert(
      nfRobots.length === 1 && nfRobots[0][1].toLowerCase().includes("noindex"),
      `[404 / _not-found] Contains exactly 1 noindex robots meta tag (found ${nfRobots.length})`
    );
    assert(
      !/<link\s+rel="canonical"/i.test(notFoundHtml),
      "[404 / _not-found] Does not emit a canonical link tag"
    );
  }

  // 13. Verify compiled robots.txt and sitemap.xml
  const robotsPath = path.join(APP_BUILD_DIR, "robots.txt.body");
  assert(fs.existsSync(robotsPath), "[robots.txt] Compiled robots.txt.body exists");
  if (fs.existsSync(robotsPath)) {
    const robotsTxt = fs.readFileSync(robotsPath, "utf8");
    assert(robotsTxt.includes("Allow: /"), "[robots.txt] Includes Allow: /");
    assert(
      robotsTxt.includes("Disallow: /api/"),
      "[robots.txt] Disallows /api/"
    );
    assert(
      !robotsTxt.includes("Disallow: /_next/"),
      "[robots.txt] Does not block /_next/ CSS and JavaScript bundles"
    );
    assert(
      robotsTxt.includes(`Sitemap: ${BASE_URL}/sitemap.xml`),
      "[robots.txt] Declares canonical Sitemap location"
    );
  }

  const sitemapPath = path.join(APP_BUILD_DIR, "sitemap.xml.body");
  assert(fs.existsSync(sitemapPath), "[sitemap.xml] Compiled sitemap.xml.body exists");
  if (fs.existsSync(sitemapPath)) {
    const sitemapXml = fs.readFileSync(sitemapPath, "utf8");
    const locMatches = [
      ...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g),
    ].map((m) => m[1].trim());
    assert(
      locMatches.length === EXPECTED_ROUTES.length,
      `[sitemap.xml] Contains exact ${EXPECTED_ROUTES.length} canonical URLs (found ${locMatches.length})`
    );
    for (const { route } of EXPECTED_ROUTES) {
      const expectedUrl = route === "/" ? BASE_URL : `${BASE_URL}${route}`;
      assert(
        locMatches.includes(expectedUrl),
        `[sitemap.xml] Includes canonical URL <loc>${expectedUrl}</loc>`
      );
    }
    assert(!sitemapXml.includes("/api/"), "[sitemap.xml] Excludes /api/ endpoints");
  }

  // 14. Run Live Production HTTP Verification (Status Codes, Headers, OG/Twitter Images, Redirects, 404)
  console.log("Running live HTTP server checks (status codes, HSTS, OG/Twitter PNGs, redirects, 404)...");
  await runLiveHttpChecks(socialImageUrls);

  console.log(`\n=== SEO, Social & Structured Data Verification Summary ===`);
  console.log(`Passed checks: ${passed}`);
  console.log(`Failed checks: ${failed}`);

  if (failed > 0) {
    console.error("\nFailures detected:");
    for (const f of failures) console.error(` - ${f}`);
    process.exit(1);
  } else {
    console.log("\nAll automated SEO, social metadata, structured data, and HTTP checks passed.");
  }
}

main().catch((err) => {
  console.error("Unhandled error in seo-test.mjs:", err);
  process.exit(1);
});

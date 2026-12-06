# Live SEO Analysis — ytdl.demo.shiptemplates.com

**Date:** 2026-12-06 · **Method:** Live HTTP crawl of all 13 sitemap URLs + redirects + 404 (Googlebot UA), HTML/header parsing, Google `site:` query.
**Deployed commit:** `bde82c3` (Phase 4 content is live).
**Not measured:** Search Console data, keyword rankings, backlinks, CrUX field data (none connected — no numbers invented).

## Score (estimated, from live evidence)

| Category            | Weight | Score          | Notes                                                                                                                  |
| ------------------- | ------ | -------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Technical SEO       | 22%    | 85             | Status codes, canonicals, sitemap, robots all correct. HSTS missing, HTTP→HTTPS is 302.                                |
| Content Quality     | 23%    | 82             | 900–1,200 words on tool pages, distinct angles. `/contact` thin (127 words) — acceptable for a contact page.           |
| On-Page SEO         | 20%    | 78             | Unique titles and descriptions, 1 H1 per page. 4 titles and 9 descriptions run long and get cut off in search results. |
| Schema              | 10%    | 95             | Valid JSON-LD on every page (WebApplication, HowTo, FAQPage, BreadcrumbList, Organization). 0 parse errors.            |
| Performance         | 10%    | 95             | Live TTFB 80–180 ms. Lab LCP 72–344 ms, CLS 0 (Phase 4 suite).                                                         |
| AI Search Readiness | 10%    | 90             | `llms.txt` returns 200. AI crawlers are allowed in robots.txt.                                                         |
| Images / Social     | 5%     | 30             | **No `og:image` / `twitter:image` on any page**, even though the pages declare `summary_large_image`.                  |
| **Overall**         |        | **≈ 84 / 100** |                                                                                                                        |

## Verified correct (live)

- All 13 canonical URLs return **200**. `/youtube-video-downloader` and `/youtube-downloader` return **308 → /**. Unknown routes return a real **404** with `noindex`.
- Every page's `<link rel="canonical">` and `og:url` point to `https://videograbnow.online/...`, so the old `yt-downloader.com` problem is fixed in production.
- `/faq/` returns 308 → `/faq`. `?utm_*` URLs return 200 with a clean canonical, so they are safe.
- The sitemap lists exactly the 13 canonical URLs. `robots.txt` blocks `/api/` and `/_next/` and declares the sitemap.
- No duplicate titles or descriptions. Each page has 1 `<h1>`, 2–9 `<h2>`, and 20 internal links.
- Security headers present: `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy`.

## Issues (prioritised)

| #   | Severity | Issue                                                  | Evidence                                                                                        | Fix                                                                                                                                                                                                           |
| --- | -------- | ------------------------------------------------------ | ----------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | **High** | **Not indexed in Google**                              | `site:ytdl.demo.shiptemplates.com` returns only pages on shiptemplates.com, not the demo itself | Verify the property in Google Search Console, submit `/sitemap.xml`, and request indexing for the 13 URLs (see `phase-4-search-console-strategy.md`). Add a followed link from shiptemplates.com to the demo. |
| 2   | **High** | Missing social preview image                           | 0/13 pages have `og:image` or `twitter:image`                                                   | Add `src/app/opengraph-image.tsx` (Next `ImageResponse`, 1200×630) plus per-route variants or one shared image.                                                                                               |
| 3   | Medium   | Titles too long (>60 chars, cut off in search results) | how-to (85), mp3-vs-m4a (79), faq (72), thumbnail (72)                                          | Shorten, e.g. “How to Download YouTube Videos (4K, iPhone, Android)”, “MP3 vs M4A vs Opus: YouTube Audio Quality”.                                                                                            |
| 4   | Medium   | Descriptions >160 chars                                | home (174), shorts (174), mp3 (172), tiktok (170), faq/thumb (169), how-to (165)                | Trim to 140–155 chars.                                                                                                                                                                                        |
| 5   | Medium   | No HSTS header                                         | `strict-transport-security` absent                                                              | Add `Strict-Transport-Security: max-age=63072000; includeSubDomains` in `next.config.ts` headers or at the proxy.                                                                                             |
| 6   | Low      | HTTP→HTTPS uses **302**                                | `http://` → 302                                                                                 | Change to 301/308 at the hosting proxy (not set in this repo).                                                                                                                                                |
| 7   | Low      | Duplicate robots meta on 404                           | both `noindex` and `noindex, nofollow`                                                          | Keep a single tag in `not-found.tsx`.                                                                                                                                                                         |
| 8   | Low      | `X-Powered-By: Next.js` exposed                        | response header                                                                                 | Set `poweredByHeader: false` in `next.config.ts`.                                                                                                                                                             |
| 9   | Low      | Thumbnail description claims `1920x1080 maxresdefault` | meta description                                                                                | YouTube's `maxresdefault` is normally 1280×720. Remove “1920x1080” so the claim is accurate.                                                                                                                  |

## Next actions

1. **Today:** Search Console verification, sitemap submission, link from shiptemplates.com.
2. **Code (≈1 h):** fixes #2, #3, #4, #5, #7, #8, #9, then `npm run build && npm run test:seo` and redeploy.
3. **Weeks 2–6:** track the GSC Pages report and first impressions on the long-tail guides. Start the authority plan in `phase-4-authority-growth-strategy.md`.

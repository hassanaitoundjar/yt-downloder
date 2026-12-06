# Phase 4 — Google Search Console & Organic Measurement Strategy

**Project:** YTDL — `https://videograbnow.online/`  
**Current GSC Connection Status (`2026-11-22`):** Not Yet Connected (Zero GSC metrics are fabricated in this report).  
**Sitemap URL Ready for Submission:** `https://videograbnow.online/sitemap.xml` (13 canonical URLs)  
**Robots Directive Endpoint:** `https://videograbnow.online/robots.txt`

---

## 1. Immediate Google Search Console Setup & Verification Workflow

Because `site:ytdl.demo.shiptemplates.com` currently shows `0` indexed pages (due to the domain being newly launched and previously serving `https://yt-downloader.com` in `<link rel="canonical">`), executing the following setup in Google Search Console is the single highest-leverage action after deploying Phase 4:

### Step 1: Verify Property Ownership

1. Open [Google Search Console](https://search.google.com/search-console) and add a new property:
   - **Recommended Option A (Domain Property):** `ytdl.demo.shiptemplates.com` (or parent `shiptemplates.com`) via DNS `TXT` record in Cloudflare/Route53.
   - **Option B (URL Prefix Property):** `https://videograbnow.online/` via HTML meta tag (`verification.google` in `src/app/layout.tsx`) or DNS `TXT`.
2. Ensure `NEXT_PUBLIC_SITE_URL=https://videograbnow.online` is active in the production environment (now also the default fallback in `src/lib/seo-config.ts`).

### Step 2: Submit the XML Sitemap

1. In Google Search Console → **Indexing → Sitemaps**, submit:
   ```text
   https://videograbnow.online/sitemap.xml
   ```
2. Confirm that GSC reports status **`Success`** and discovers all **13 canonical URLs**.

### Step 3: Priority Manual URL Inspection & Indexing Queue

Google allows manual **"Request Indexing"** via the URL Inspection tool for priority pages. Submit the 13 canonical pages in the following priority order over 48 hours:

| Priority Batch                                        | Canonical URLs to Inspect & Request Indexing                                                                                                                                                                                                                                    | Rationale                                                                                                                                   |
| ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| **Batch 1 (Day 1 — Core Hub & Primary Tools)**        | 1. `https://videograbnow.online/`<br>2. `https://videograbnow.online/youtube-to-mp3`<br>3. `https://videograbnow.online/youtube-shorts-downloader`<br>4. `https://videograbnow.online/tiktok-video-downloader`<br>5. `https://videograbnow.online/youtube-thumbnail-downloader` | Establishes the root homepage (`YouTube Video Downloader` / `YouTube Downloader`) and all specialized transactional downloader tools first. |
| **Batch 2 (Day 1 — Topical Authority Pillar Guides)** | 6. `https://videograbnow.online/how-to-download-videos`<br>7. `https://videograbnow.online/mp4-vs-webm-video-formats`<br>8. `https://videograbnow.online/mp3-vs-m4a-audio-guide`<br>9. `https://videograbnow.online/faq`                                                        | Fastest pages to earn initial long-tail impressions (_MP4 vs WebM_, _MP3 vs M4A vs Opus_, _4K / iPhone / Android download workflows_).      |
| **Batch 3 (Day 2 — E-E-A-T & Trust Pages)**           | 10. `https://videograbnow.online/about`<br>11. `https://videograbnow.online/contact`<br>12. `https://videograbnow.online/privacy`<br>13. `https://videograbnow.online/terms`                                                                                                    | Completes full site indexation and reinforces sitewide trust signals.                                                                       |

---

## 2. Weekly & Monthly Search Console Monitoring Cadence

Once connected, review Google Search Console using the structured workflow below:

### 2.1 Weekly Page Indexing & Coverage Audit (`Indexing → Pages`)

Track the movement of all 13 canonical URLs across Google's indexing buckets:

| GSC Status Bucket                                         | Target State              | Diagnostic Action If Triggered                                                                                                                                                     |
| --------------------------------------------------------- | ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Indexed (Submitted and indexed)**                       | `13 / 13` canonical pages | Healthy state. Verify `lastCrawlTime` is within the past 14 days.                                                                                                                  |
| **Discovered - currently not indexed**                    | `0` after Week 2          | Indicates crawl budget or low external authority. Add contextual link from `shiptemplates.com` and use **URL Inspection → Request Indexing**.                                      |
| **Crawled - currently not indexed**                       | `0`                       | Googlebot fetched the HTML but deferred indexing. Inspect rendered HTML via **View Crawled Page**, verify `< 25%` content overlap, and check internal inbound link count (`>= 3`). |
| **Duplicate, Google chose different canonical than user** | `0`                       | Verify that `<link rel="canonical">` matches `https://videograbnow.online<pathname>` and that `scripts/seo-test.mjs` passes.                                                       |
| **Excluded by 'noindex' tag**                             | Only `/api/*` routes      | Verify via `npm run test:seo` that no canonical page sends `noindex` while `/api/info` and `/api/download` send `X-Robots-Tag: noindex, nofollow`.                                 |

### 2.2 Bi-Weekly Search Performance Analysis (`Performance → Search results`)

Export query and page performance data every 14 days and evaluate four core KPIs:

1. **Impressions by Page (Early Ranking Signal — Weeks 1–4):**
   - Informational pillar pages (`/mp4-vs-webm-video-formats`, `/mp3-vs-m4a-audio-guide`, `/how-to-download-videos`) typically generate impressions at positions `20–60` first on long-tail technical queries (_"youtube itag 251 vs 140"_, _"mp4 vs webm youtube 4k"_, _"download youtube shorts 1080x1920"_).
   - Identify queries where a page has **`> 50` impressions at positions `8–20`**: add a dedicated subheading (`<h3>`) or FAQ item directly answering that query phrasing to push it into the top 5.
2. **Click-Through Rate (CTR) Optimization (Weeks 4–8):**
   - Benchmark CTR against average position:
     - Position `1–3` with `< 8%` CTR or Position `4–10` with `< 2.5%` CTR indicates title/meta description underperformance.
   - Test concrete value hooks in `<title>` and `<meta name="description">` (e.g., emphasizing _"192kbps LAME MP3 & Native M4A — No Pop-ups"_ or _"Full 1080p/4K MP4 with Audio Muxing"_).
3. **Query-to-Page Cannibalization Check:**
   - In GSC **Performance → Queries**, click each of the 9 primary keywords (`YouTube Downloader`, `YouTube Video Downloader`, `YouTube Shorts Downloader`, `YouTube to MP3`, `YouTube Thumbnail Downloader`, `TikTok Video Downloader`, `How to Download Videos`, `MP4 vs WebM`, `MP3 vs M4A`) and switch to the **Pages** tab.
   - **Rule:** One canonical URL should account for **`>= 85%` of impressions** for its mapped primary keyword. If two pages split impressions on the same query, sharpen internal anchor text pointing to the designated canonical owner.
4. **Core Web Vitals & Mobile Usability (`Experience → Core Web Vitals`):**
   - Monitor real-user CrUX field metrics as traffic grows:
     - **LCP (Largest Contentful Paint):** Target `< 2.5s` (currently `~104ms–172ms` in local production Lighthouse/Playwright tests).
     - **INP (Interaction to Next Paint):** Target `< 200ms`.
     - **CLS (Cumulative Layout Shift):** Target `< 0.1` (currently `0.000` with zero webfont layout shifts).

---

## 3. Pre-Submission Automated Verification Checklist

Before every production deployment to `https://videograbnow.online/`, run the automated SEO gate:

```bash
npm run build && npm run test:seo
```

This guarantees that:

- Every canonical `<link rel="canonical">`, `og:url`, JSON-LD entity URL, `robots.txt` Sitemap declaration, and `sitemap.xml` `<loc>` points to `https://videograbnow.online`.
- Every canonical page maps to its unique primary keyword in `<title>` and `<h1>`.
- Every pair of canonical pages maintains `< 25%` 5-word shingle similarity (zero duplicate/doorway pages).
- Every canonical page receives `>= 3` incoming internal links.

# Google Search Console (GSC) Setup & Monitoring Guide

**Project**: YTDL (`yt-downloader-nextjs`)  
**Important Note**: Deploying this Next.js application makes your technical SEO assets (`/sitemap.xml`, `/robots.txt`, canonical tags, and JSON-LD structured data) publicly accessible, but **does not automatically register your domain with Google**. Follow the steps below after deploying to your production domain.

---

## 1. Property Creation & Domain Verification

1. Sign in to [Google Search Console](https://search.google.com/search-console).
2. Click **Add property** in the top-left property selector.
3. Choose **Domain property** (recommended, e.g., `yt-downloader.com`) so that `https://`, `http://`, `www.`, and non-`www` variants are tracked under a single unified property.
   - *Alternative*: Choose **URL-prefix property** (e.g., `https://yt-downloader.com`) if you do not have access to your DNS registrar.
4. **Verify ownership**:
   - **Method A — DNS TXT Record (Recommended)**: Copy the TXT verification token from Google Search Console and add it to your domain's DNS records (Cloudflare, Route53, Namecheap, etc.). Click **Verify**.
   - **Method B — HTML Meta Tag**: If using a URL-prefix property, add your verification code to `src/app/layout.tsx` inside the `export const metadata: Metadata` object:
     ```ts
     verification: {
       google: "YOUR_GOOGLE_SITE_VERIFICATION_TOKEN",
     },
     ```
     Redeploy your application and click **Verify** in Google Search Console.

---

## 2. Configure Your Production Canonical Domain

Before submitting your sitemap, ensure `src/lib/seo-config.ts` reflects your actual production domain:

```ts
export const siteConfig = {
  name: "YTDL",
  legalName: "YTDL Web Media Tools",
  url: "https://your-production-domain.com", // <-- Update to your live HTTPS domain (no trailing slash)
  // ...
};
```

 Also update `public/llms.txt` and `public/llms-full.txt` if you change the domain name.

---

## 3. Sitemap Submission

Once your domain is verified and deployed:

1. In Google Search Console, open **Indexing → Sitemaps** from the left sidebar.
2. Under **Add a new sitemap**, enter:
   ```text
   sitemap.xml
   ```
3. Click **Submit**.
4. Confirm that the status shows **Success** and that Google discovers all 11 canonical URLs:
   - `/`
   - `/youtube-shorts-downloader`
   - `/youtube-to-mp3`
   - `/youtube-thumbnail-downloader`
   - `/tiktok-video-downloader`
   - `/how-to-download-videos`
   - `/faq`
   - `/about`
   - `/contact`
   - `/privacy`
   - `/terms`

---

## 4. URL Inspection & Initial Indexing Checks

To accelerate discovery of your primary landing pages on a brand-new domain:

1. Paste each core tool URL into the **Inspect any URL** search bar at the top of Google Search Console:
   - `https://your-production-domain.com/`
   - `https://your-production-domain.com/youtube-shorts-downloader`
   - `https://your-production-domain.com/youtube-to-mp3`
   - `https://your-production-domain.com/youtube-thumbnail-downloader`
   - `https://your-production-domain.com/tiktok-video-downloader`
   - `https://your-production-domain.com/how-to-download-videos`
2. Click **Test Live URL** to verify:
   - **Availability**: Page can be fetched with HTTP `200 OK` and is allowed by `robots.txt`.
   - **Rendered HTML**: Click **View Tested Page → HTML** to confirm that all headings (`<h1>`, `<h2>`), tables, and `<details>` FAQ answers are present in the server-rendered DOM.
   - **Enhancements**: Confirm that `Breadcrumbs` and `FAQ` structured data items are detected with zero errors.
3. Click **Request Indexing** for your primary landing pages.

---

## 5. How to Monitor Key SEO Metrics in Search Console

### A. Search Performance (`Performance → Search results`)
Monitor the four core search metrics over 28-day and 3-month rolling windows:
- **Total Impressions**: How often your pages appear in Google Search results for target queries. Rising impressions on a new page indicate that Google is testing your page for relevant keyword clusters.
- **Total Clicks**: How many users click through to your downloader tools.
- **Average CTR (Click-Through Rate)**: Ratio of clicks to impressions. If a page has high impressions and an average position between 1 and 10 but a low CTR (< 2%), review its `<title>` and `<meta name="description">` to ensure they clearly communicate the tool's value (e.g., "No Watermark", "1080p MP4", "192kbps MP3").
- **Average Position**: Tracks ranking trends per query and per page. Filter by **Page** (e.g., `/tiktok-video-downloader`) and click the **Queries** tab to verify that the page is ranking for its intended keyword cluster rather than cannibalizing another route.

### B. Page Indexing & Coverage (`Indexing → Pages`)
Review both **Indexed** and **Not indexed** tabs weekly:
- **Indexed Pages**: Should match the 11 canonical pages in `/sitemap.xml`.
- **Excluded by 'noindex' tag**: API routes (`/api/info`, `/api/download`, `/api/history`) and 404 pages include `noindex` directives by design. They should never appear in the Indexed list.
- **Page with redirect**: Legacy or alias URLs (`/youtube-downloader`, `/tiktok-downloader`, `/shorts-downloader`, `/mp3-converter`, `/thumbnail-downloader`) return HTTP `308 Permanent Redirect` to their canonical target.
- **Not found (404)**: Investigate any broken external or internal links reported here.

### C. Core Web Vitals (`Experience → Core Web Vitals`)
Once your site accumulates sufficient field traffic in the Chrome User Experience Report (CrUX), Google Search Console will report Mobile and Desktop performance across three metrics:
- **Largest Contentful Paint (LCP)**: Target **≤ 2.5 seconds**. Our hero section is pure server-rendered typography and form HTML without heavy above-the-fold hero images, keeping LCP fast.
- **Interaction to Next Paint (INP)**: Target **≤ 200 milliseconds**. Static SEO content and FAQs are rendered as pure Server Components (`<details>` / `<summary>`), keeping the client hydration bundle lightweight.
- **Cumulative Layout Shift (CLS)**: Target **≤ 0.1**. Thumbnail previews specify explicit `width`, `height`, and `aspect-video` containers, and the self-hosted `Inter` font uses `display: "swap"`.

### D. Structured Data & Enhancements (`Enhancements`)
Monitor the **Breadcrumbs** and **FAQ** enhancement reports:
- Ensure **0 Invalid items** are reported.
- Before deploying future content changes, run `npm run build && npm run test:seo` locally to verify that every JSON-LD block parses cleanly and that all `FAQPage` entities match visible page text.


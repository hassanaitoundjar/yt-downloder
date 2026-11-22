# Technical & On-Page SEO Implementation Guide

**Project**: YTDL (`yt-downloader-nextjs` — Next.js 16.4.2 App Router)  
**Architecture**: Server-First Next.js App Router + Targeted Client Interactivity

---

## 1. SEO Architecture Overview

YTDL integrates SEO directly into the Next.js 16 App Router architecture rather than layering metadata on top of a client-only single-page application:

```text
src/
├── app/
│   ├── layout.tsx                         # Root Metadata API, self-hosted Inter font, global Header/Footer
│   ├── page.tsx                           # / (YouTube Video Downloader — Server Component + Downloader Island)
│   ├── youtube-shorts-downloader/page.tsx # /youtube-shorts-downloader (Server Component)
│   ├── youtube-to-mp3/page.tsx            # /youtube-to-mp3 (Server Component)
│   ├── youtube-thumbnail-downloader/page.tsx # /youtube-thumbnail-downloader (Server Component)
│   ├── tiktok-video-downloader/page.tsx   # /tiktok-video-downloader (Server Component)
│   ├── how-to-download-videos/page.tsx    # /how-to-download-videos (Informational Pillar Guide)
│   ├── faq/page.tsx                       # /faq (Categorized FAQ Hub)
│   ├── about/page.tsx                     # /about (Entity & Architecture Transparency Page)
│   ├── contact/page.tsx                   # /contact (Support & Troubleshooting Checklist)
│   ├── privacy/page.tsx                   # /privacy (Data Handling & Ephemeral Cache Policy)
│   ├── terms/page.tsx                     # /terms (Copyright & Fair Use Guidelines)
│   ├── not-found.tsx                      # Custom HTTP 404 Page with noindex,nofollow
│   ├── robots.ts                          # Dynamic /robots.txt generator
│   └── sitemap.ts                         # Deterministic /sitemap.xml generator
├── components/
│   ├── Downloader.tsx                     # "use client" interactive URL form & streaming progress island
│   ├── Header.tsx                         # "use client" sticky navigation with mobile drawer
│   ├── Footer.tsx                         # Server Component site-wide footer navigation
│   ├── Breadcrumbs.tsx                    # Server Component semantic breadcrumb trail
│   ├── FAQSection.tsx                     # Server Component native <details>/<summary> FAQ accordion
│   ├── RelatedTools.tsx                   # Server Component contextual cross-linking module
│   └── StructuredData.tsx                 # Server Component Schema.org JSON-LD generator
└── lib/
    ├── seo-config.ts                      # Single source of truth for domain, siteConfig, and coreTools
    ├── utils.ts                           # YouTube & TikTok URL validators and format helpers
    └── yt-dlp.ts                          # Multi-platform yt-dlp extraction, caching, & MP3 synthesis
```

---

## 2. Metadata & Canonical Strategy

### Centralized Configuration (`src/lib/seo-config.ts`)
All canonical URLs, brand names, Open Graph defaults, and tool definitions derive from `siteConfig` and `coreTools` in `src/lib/seo-config.ts`. No hardcoded domain strings are scattered across page components.

### Root & Page-Level Metadata
- `src/app/layout.tsx` sets `metadataBase: new URL(siteConfig.url)`, `title.template: "%s | YTDL"`, default Open Graph images (`/og-image.png`, 1200×630), Twitter `summary_large_image` cards, and `robots` directives (`index: true, follow: true`).
- Every page exports a dedicated `metadata: Metadata` object with:
  - A unique, intent-aligned `title` (50–75 characters rendered).
  - A unique, factual `description` (130–165 characters).
  - An explicit `alternates.canonical` path (e.g., `"/tiktok-video-downloader"`), which Next.js resolves against `metadataBase` into a full absolute URL (`https://yt-downloader.com/tiktok-video-downloader`).
  - Matching `openGraph` and `twitter` title, description, and URL metadata.

### Canonical Consolidation & 308 Redirects (`next.config.ts`)
To prevent duplicate landing pages and keyword cannibalization, common URL variations redirect permanently (`308 Permanent Redirect`) to their canonical route:
- `/youtube-downloader` → `/`
- `/youtube-video-downloader` → `/`
- `/shorts-downloader` → `/youtube-shorts-downloader`
- `/mp3-converter` → `/youtube-to-mp3`
- `/thumbnail-downloader` → `/youtube-thumbnail-downloader`
- `/tiktok-downloader` → `/tiktok-video-downloader`

---

## 3. Crawlability, Sitemap & Indexing Control

### `src/app/robots.ts`
- Allows all standard search crawlers (`*`) and AI search crawlers (`GPTBot`, `ClaudeBot`, `PerplexityBot`, `Applebot-Extended`, `Google-Extended`) to crawl public pages (`Allow: /`).
- Blocks internal API endpoints and build internals (`Disallow: /api/`, `Disallow: /_next/`).
- Declares `Sitemap: https://yt-downloader.com/sitemap.xml`.

### `src/app/sitemap.ts`
- Outputs all 11 canonical indexable routes.
- Excludes `/api/*` endpoints, redirect aliases, and error routes.
- Uses deterministic ISO timestamps (`CONTENT_LAST_MODIFIED = 2026-11-22`, `LEGAL_LAST_MODIFIED = 2026-10-15`) rather than dynamic per-request `new Date()` values.

### Indexing Protection (`next.config.ts` & `src/app/not-found.tsx`)
- All `/api/:path*` routes return `X-Robots-Tag: noindex, nofollow, noarchive` HTTP headers (and `/api/download` sets `Cache-Control: no-store` and `X-Robots-Tag: noindex, nofollow`), ensuring temporary download streams or JSON endpoints are never indexed even if linked externally.
- `src/app/not-found.tsx` exports `robots: { index: false, follow: false }` to prevent soft-404 indexing while offering internal navigation links back to all 5 core tools.

---

## 4. Truthful Structured Data (`src/components/StructuredData.tsx`)

All JSON-LD payloads are rendered server-side and strictly adhere to Google Search Central guidelines:

1. **`Organization`**: Emitted on every page with consistent entity name (`YTDL`), legal name (`YTDL Web Media Tools`), canonical URL, logo (`/icon-512.png`), and customer support email.
2. **`WebSite`**: Emitted on the homepage (`/`).
3. **`WebApplication`**: Emitted on `/` and the 4 dedicated tool pages (`/youtube-shorts-downloader`, `/youtube-to-mp3`, `/youtube-thumbnail-downloader`, `/tiktok-video-downloader`).
   - **Zero fake reviews or ratings**: We removed the fabricated `aggregateRating` block completely.
   - Includes truthful `applicationCategory`, `operatingSystem`, `isAccessibleForFree: true`, `offers` (`price: "0"`, `priceCurrency: "USD"`), and page-specific `featureList`.
4. **`HowTo`**: Emitted only on tool and guide pages that pass explicit `howToSteps` matching the visible 3-step workflow on that page.
5. **`BreadcrumbList`**: Emitted on every page matching the visible `<Breadcrumbs />` navigation trail.
6. **`FAQPage`**: Emitted **only** when a page explicitly passes a non-empty `faqs` array, and that exact same `faqs` array is rendered visibly on the page via `<FAQSection faqs={...} />`. Legal and informational pages without FAQs (`/about`, `/contact`, `/privacy`, `/terms`) do not emit `FAQPage` JSON-LD.

---

## 5. Internal Linking Architecture

Every indexable page participates in a hub-and-spoke internal linking graph:

```text
                        [ / (Homepage: YouTube Video Downloader) ]
                                            │
        ┌─────────────────┬─────────────────┼─────────────────┬─────────────────┐
        ▼                 ▼                 ▼                 ▼                 ▼
[Shorts Downloader] [YouTube to MP3] [Thumbnail Grabber] [TikTok Downloader] [How-To Guide & FAQ]
```

- **Global Header (`src/components/Header.tsx`)**: Links to all 5 core downloader tools plus `/how-to-download-videos` and `/faq` (and `/about`, `/contact` in mobile navigation).
- **Global Footer (`src/components/Footer.tsx`)**: Links to all 5 downloader tools, all 3 informational guides (`/how-to-download-videos`, `/faq`, `/about`), and all 3 legal/support pages (`/contact`, `/privacy`, `/terms`).
- **Contextual In-Copy Links**: Every tool page includes natural editorial links in its body copy pointing to sibling tools (e.g., `/youtube-shorts-downloader` links to `/tiktok-video-downloader` for vertical video creators, `/youtube-to-mp3` for audio extraction, and `/youtube-thumbnail-downloader` for cover art).
- **Dynamic Related Tools (`src/components/RelatedTools.tsx`)**: Accepts `currentPath` to filter out the active page and display cards for the remaining 4 downloader tools plus quick links to `/how-to-download-videos`, `/faq`, and `/about`.
- **Breadcrumbs (`src/components/Breadcrumbs.tsx`)**: Present at the top of every nested page (`Home → Page Title`).

---

## 6. Performance, Rendering & Core Web Vitals Strategy

1. **Server Components by Default**:
   - All 11 page routes (`src/app/**/page.tsx`) and layout/SEO components (`Footer.tsx`, `Breadcrumbs.tsx`, `FAQSection.tsx`, `RelatedTools.tsx`, `StructuredData.tsx`) are React Server Components.
   - Only `Downloader.tsx` (URL form, stream extraction results, download progress) and `Header.tsx` (mobile menu toggle) use `"use client"`.
   - Primary SEO content, format comparison tables, step-by-step instructions, and FAQ answers require **zero client-side JavaScript** to render.
2. **Native `<details>` / `<summary>` Accordions**:
   - `FAQSection.tsx` uses native HTML `<details>` elements (with the first item open by default) so all FAQ answers exist in the initial HTML payload and expand/collapse without hydration overhead.
3. **Self-Hosted Font Optimization**:
   - `Inter` is self-hosted at build time via `next/font/google` with `display: "swap"` and mapped to `--font-sans` in `src/app/globals.css`. Redundant external connections to `fonts.googleapis.com` were removed.
4. **Layout Stability (CLS Prevention)**:
   - Thumbnail preview images include explicit `width`, `height`, and `aspect-video` CSS constraints so image loading never shifts surrounding content.
5. **Accessibility & Reduced Motion**:
   - Semantic landmarks (`<header role="banner">`, `<main id="main-content">`, `<nav aria-label="...">`, `<footer role="contentinfo">`), skip-to-content link, explicit form `<label htmlFor="urlInput">`, `aria-live="polite"` toast notifications, 44px+ touch targets, and `@media (prefers-reduced-motion: reduce)` support in `globals.css`.

---

## 7. Automated SEO Verification (`npm run test:seo`)

Run the automated SEO test suite after any build:

```bash
npm run build
npm run test:seo
```

`scripts/seo-test.mjs` inspects the compiled static HTML and route artifacts in `.next/server/app` across all 11 canonical routes and verifies:
- Non-empty, appropriately sized, and 100% unique `<title>` and `<meta name="description">` tags.
- Exact `<link rel="canonical">` URLs matching `https://yt-downloader.com{route}`.
- Single `<h1>` element and logical `<h2>` hierarchy per page.
- Absence of accidental `noindex` on indexable pages and presence of `noindex` on `/_not-found`.
- Every `<img>` tag contains an `alt` attribute.
- Every internal `href="/..."` link resolves to a valid canonical route or configured redirect.
- All JSON-LD `<script type="application/ld+json">` blocks parse cleanly, contain no fake `aggregateRating`, and every `FAQPage` question and answer is visibly present in the page's server-rendered HTML text.
- `/robots.txt` and `/sitemap.xml` outputs are valid and complete.


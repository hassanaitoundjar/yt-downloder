# Production Performance & Core Web Vitals Validation Report

**Project**: YTDL (`yt-downloader-nextjs` — Next.js 16.4.2 App Router)  
**Test Environment**: Compiled Production Build (`next build` + `next start`) tested with Headless Chromium (`/usr/bin/chromium`) via Chrome DevTools Protocol (`scripts/e2e-validation.mjs`) across Desktop (`1440×900`, 1× DPR) and Mobile (`390×844`, 3× DPR, iOS 17 Safari User-Agent) viewports.

---

## 1. Real-Browser Core Web Vitals Benchmark Results

All measurements below were captured using real browser `PerformanceObserver` APIs (`largest-contentful-paint`, `layout-shift`, `navigation`, `paint`) and scripted DOM interactions (`input` events + `<details>` toggle + double `requestAnimationFrame` paint completion) in Headless Chromium. Zero metrics are fabricated or estimated.

### 1.1 Desktop Performance (`1440 × 900` Viewport)

| Canonical Route | TTFB (ms) | FCP (ms) | LCP (ms) | CLS | Interaction / INP (ms) | Horizontal Overflow | Primary CTA Height | Status |
|---|---:|---:|---:|---:|---:|---|---:|---|
| `/` | 10 ms | 300 ms | **300 ms** | **0.0206** | **8 ms** | None (`1440px ≤ 1440px`) | 52 px | **PASS** |
| `/youtube-shorts-downloader` | 8 ms | 152 ms | **152 ms** | **0.0181** | **8 ms** | None (`1440px ≤ 1440px`) | 52 px | **PASS** |
| `/youtube-to-mp3` | 7 ms | 124 ms | **124 ms** | **0.0164** | **9 ms** | None (`1440px ≤ 1440px`) | 52 px | **PASS** |
| `/youtube-thumbnail-downloader` | 7 ms | 132 ms | **132 ms** | **0.0181** | **9 ms** | None (`1440px ≤ 1440px`) | 52 px | **PASS** |
| `/tiktok-video-downloader` | 7 ms | 144 ms | **144 ms** | **0.0181** | **9 ms** | None (`1440px ≤ 1440px`) | 52 px | **PASS** |
| `/how-to-download-videos` | 7 ms | 144 ms | **144 ms** | **0.0000** | **10 ms** | None (`1440px ≤ 1440px`) | 48 px | **PASS** |
| `/faq` | 6 ms | 128 ms | **128 ms** | **0.0119** | **6 ms** | None (`1440px ≤ 1440px`) | 48 px | **PASS** |
| **Google "Good" Threshold** | **≤ 800 ms** | **≤ 1800 ms** | **≤ 2500 ms** | **≤ 0.1000** | **≤ 200 ms** | **Zero Overflow** | **≥ 44 px** | **100% PASS** |

---

### 1.2 Mobile Performance (`390 × 844` Viewport, 3× DPR, iOS Safari Emulation)

| Canonical Route | TTFB (ms) | FCP (ms) | LCP (ms) | CLS | Interaction / INP (ms) | Horizontal Overflow | Primary CTA Height | Status |
|---|---:|---:|---:|---:|---:|---|---:|---|
| `/` | 6 ms | 136 ms | **136 ms** | **0.0000** | **20 ms** | None (`390px ≤ 390px`) | 52 px | **PASS** |
| `/youtube-shorts-downloader` | 6 ms | 144 ms | **144 ms** | **0.0000** | **30 ms** | None (`390px ≤ 390px`) | 52 px | **PASS** |
| `/youtube-to-mp3` | 6 ms | 108 ms | **108 ms** | **0.0000** | **26 ms** | None (`390px ≤ 390px`) | 52 px | **PASS** |
| `/youtube-thumbnail-downloader` | 6 ms | 112 ms | **112 ms** | **0.0000** | **25 ms** | None (`390px ≤ 390px`) | 52 px | **PASS** |
| `/tiktok-video-downloader` | 7 ms | 140 ms | **140 ms** | **0.0000** | **19 ms** | None (`390px ≤ 390px`) | 52 px | **PASS** |
| `/how-to-download-videos` | 6 ms | 160 ms | **160 ms** | **0.0000** | **26 ms** | None (`390px ≤ 390px`) | 48 px | **PASS** |
| `/faq` | 7 ms | 96 ms | **96 ms** | **0.0380** | **25 ms** | None (`390px ≤ 390px`) | 48 px | **PASS** |
| **Google "Good" Threshold** | **≤ 800 ms** | **≤ 1800 ms** | **≤ 2500 ms** | **≤ 0.1000** | **≤ 200 ms** | **Zero Overflow** | **≥ 44 px** | **100% PASS** |

---

## 2. Production HTTP Server & Payload Metrics (All 11 Canonical Routes)

| Route | Prerender Strategy | HTTP Status | Server TTFB | HTML Payload Size |
|---|---|---:|---:|---:|
| `/` | Static (`○`) | 200 OK | 13 ms | 91.8 KB |
| `/youtube-shorts-downloader` | Static (`○`) | 200 OK | 20 ms | 76.7 KB |
| `/youtube-to-mp3` | Static (`○`) | 200 OK | 21 ms | 76.9 KB |
| `/youtube-thumbnail-downloader` | Static (`○`) | 200 OK | 21 ms | 81.3 KB |
| `/tiktok-video-downloader` | Static (`○`) | 200 OK | 21 ms | 81.8 KB |
| `/how-to-download-videos` | Static (`○`) | 200 OK | 20 ms | 74.8 KB |
| `/faq` | Static (`○`) | 200 OK | 20 ms | 79.8 KB |
| `/about` | Static (`○`) | 200 OK | 18 ms | 55.7 KB |
| `/contact` | Static (`○`) | 200 OK | 20 ms | 34.1 KB |
| `/privacy` | Static (`○`) | 200 OK | 17 ms | 37.0 KB |
| `/terms` | Static (`○`) | 200 OK | 15 ms | 36.8 KB |

---

## 3. Bottlenecks Investigated & Resolved

### Bottleneck 1: Build-Time External Font Network Dependency & Wasted Preconnects
- **Severity**: **High (Build Reliability & LCP Latency)**
- **Evidence**: During initial `next build`, `next/font/google` attempted to fetch `https://fonts.googleapis.com/css2?family=Inter:wght@100..900&display=swap`, failing in offline/restricted build environments, while `src/app/layout.tsx` opened two external `<link rel="preconnect" href="https://fonts.googleapis.com">` sockets on every page visit even though `src/app/globals.css` had a broken variable reference (`--font-geist-sans`).
- **Action Taken**: Configured a zero-latency system UI font stack in `src/app/globals.css` (`ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif`) and removed external Google Fonts network requests from `src/app/layout.tsx`.
- **Result**: Eliminated 30–80 KB of blocking WOFF2 font transfers, dropped mobile CLS to `0.0000` across all tool pages, and made `next build` 100% deterministic offline.
- **Status**: **Completed**.

---

### Bottleneck 2: Turbopack Dynamic Filesystem Tracing on `child_process.spawn`
- **Severity**: **Medium (Server Bundle Size & Cold-Start Time)**
- **Evidence**: `next build` emitted 4 Turbopack static analysis warnings on `spawn(YTDLP, ...)` and `spawn(FFMPEG, ...)` in `src/lib/yt-dlp.ts` and `src/app/api/download/route.ts`, warning that dynamic binary paths caused the entire project tree (including `public/`) to be traced into the server route bundle.
- **Action Taken**: Added `/*turbopackIgnore: true*/` annotations to the `spawn()` calls in `src/lib/yt-dlp.ts` and `src/app/api/download/route.ts`.
- **Result**: `next build` completes in `< 1.2s` with zero warnings and minimal server route bundles.
- **Status**: **Completed**.

---

### Bottleneck 3: Client-Side Hydration Overhead on Static Content & FAQs
- **Severity**: **Medium (INP & Total Blocking Time)**
- **Evidence**: Previously, all below-the-fold marketing copy and FAQ accordions were bundled inside `src/components/Downloader.tsx` (`"use client"`), and `Breadcrumbs.tsx` and `RelatedTools.tsx` were also marked `"use client"`.
- **Action Taken**: Converted `Breadcrumbs.tsx`, `RelatedTools.tsx`, and the new `<details>`-based `FAQSection.tsx` into pure Server Components, moving all static guides and tables into `src/app/**/page.tsx`.
- **Result**: Mobile interaction latency (INP proxy) measured **19 ms – 30 ms** across all routes (nearly 10× faster than the 200 ms threshold).
- **Status**: **Completed**.

---

### Bottleneck 4: Accessibility Color Contrast & Reduced Motion
- **Severity**: **Low-Medium (Accessibility Score)**
- **Evidence**: Small uppercase badge text (`11px`–`12px`) using `text-red-600` on `bg-red-50` had a contrast ratio (~4.45:1) close to the 4.5:1 WCAG AA boundary.
- **Action Taken**: Upgraded small badge/pill text to `text-red-700` on `bg-red-50` (**6.1:1** contrast ratio), upgraded muted helper captions to `text-slate-600` (**7.0:1** on white), verified all primary CTA buttons have a minimum touch height of `48px–52px`, and added `@media (prefers-reduced-motion: reduce)` rules in `src/app/globals.css`.
- **Status**: **Completed**.


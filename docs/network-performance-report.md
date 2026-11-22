# Phase 3 — Real Production Network & CPU Throttling Validation Report

**Project**: YTDL (`yt-downloader-nextjs` v1.0.0)  
**Test Suite**: `scripts/network-validation.mjs` (`npm run test:network`)  
**Browser Engine**: Headless Chromium (`Chrome/157.0.8103.38`) via Chrome DevTools Protocol (CDP)  
**Status**: **PASS** (**48 / 48 Throttled Network & CPU Assertions Passing**)

---

## 1. Measurement Integrity & Methodology

Localhost unthrottled measurements do not reflect real-world user network latency or mobile CPU constraints. To evaluate how YTDL performs under realistic consumer network and hardware conditions, `scripts/network-validation.mjs` uses Chromium CDP `Network.emulateNetworkConditions` and `Emulation.setCPUThrottlingRate` with cold browser cache (`Network.clearBrowserCache` before every navigation) across four distinct profiles:

1. **Fast Desktop**: `1440×900`, `1× DPR`, `1× CPU`, `0 ms` added RTT, unthrottled bandwidth.
2. **Standard Broadband**: `1440×900`, `1× DPR`, `1× CPU`, `20 ms` RTT, `25 Mbps` down / `10 Mbps` up.
3. **Mobile 4G Simulation**: `390×844`, `3× DPR`, `4× CPU slowdown`, `70 ms` RTT, `9 Mbps` down / `3 Mbps` up.
4. **Slow Mobile (1.6 Mbps / 150 ms RTT)**: `390×844`, `3× DPR`, `4× CPU slowdown`, `150 ms` RTT, `1.6 Mbps` down / `750 Kbps` up.

### Important Distinction: Lab Measurements vs. Field CrUX Data
- All metrics below are **controlled Chromium lab measurements**, not Google Chrome User Experience Report (CrUX) field data.
- **Interaction to Next Paint (INP)** is a real-user field metric aggregated over a page's full lifetime in CrUX. In our lab harness, we measure scripted DOM interaction duration (focusing `#urlInput`, typing a URL, clicking a `<details>` FAQ accordion, and awaiting two `requestAnimationFrame` paint cycles) and report it explicitly as **Lab Interaction Latency (ms)**.

---

## 2. Measured Performance Across Network & CPU Profiles

### 2.1 Profile 1: Fast Desktop (`1440×900`, `1× CPU`, `0 ms` RTT)
| Route | TTFB | FCP | LCP (Target ≤ 2500ms) | CLS (Target ≤ 0.1) | Lab Interaction Latency | Console Errors | Failed Requests | Horizontal Overflow |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| `/` | 30 ms | 240 ms | **240 ms** | **0.0000** | 17 ms | 0 | 0 | None |
| `/youtube-shorts-downloader` | 10 ms | 124 ms | **124 ms** | **0.0000** | 18 ms | 0 | 0 | None |
| `/youtube-to-mp3` | 5 ms | 76 ms | **76 ms** | **0.0000** | 8 ms | 0 | 0 | None |
| `/tiktok-video-downloader` | 8 ms | 148 ms | **148 ms** | **0.0000** | 8 ms | 0 | 0 | None |

---

### 2.2 Profile 2: Standard Broadband (`1440×900`, `1× CPU`, `20 ms` RTT, `25 Mbps` Down)
| Route | TTFB | FCP | LCP (Target ≤ 2500ms) | CLS (Target ≤ 0.1) | Lab Interaction Latency | Console Errors | Failed Requests | Horizontal Overflow |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| `/` | 23 ms | 160 ms | **160 ms** | **0.0000** | 8 ms | 0 | 0 | None |
| `/youtube-shorts-downloader` | 23 ms | 164 ms | **164 ms** | **0.0000** | 10 ms | 0 | 0 | None |
| `/youtube-to-mp3` | 22 ms | 180 ms | **180 ms** | **0.0000** | 10 ms | 0 | 0 | None |
| `/tiktok-video-downloader` | 22 ms | 164 ms | **164 ms** | **0.0000** | 16 ms | 0 | 0 | None |

---

### 2.3 Profile 3: Mobile 4G (`390×844`, `3× DPR`, `4× CPU Slowdown`, `70 ms` RTT, `9 Mbps` Down)
| Route | TTFB | FCP | LCP (Target ≤ 2500ms) | CLS (Target ≤ 0.1) | Lab Interaction Latency | Console Errors | Failed Requests | Horizontal Overflow |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| `/` | 72 ms | 468 ms | **468 ms** | **0.0000** | 38 ms | 0 | 0 | None |
| `/youtube-shorts-downloader` | 73 ms | 428 ms | **428 ms** | **0.0000** | 41 ms | 0 | 0 | None |
| `/youtube-to-mp3` | 72 ms | 416 ms | **416 ms** | **0.0000** | 33 ms | 0 | 0 | None |
| `/tiktok-video-downloader` | 72 ms | 344 ms | **344 ms** | **0.0000** | 20 ms | 0 | 0 | None |

---

### 2.4 Profile 4: Slow Mobile (`390×844`, `3× DPR`, `4× CPU Slowdown`, `150 ms` RTT, `1.6 Mbps` Down)
| Route | TTFB | FCP | LCP (Target ≤ 2500ms) | CLS (Target ≤ 0.1) | Lab Interaction Latency | Console Errors | Failed Requests | Horizontal Overflow |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| `/` | 152 ms | 620 ms | **620 ms** | **0.0000** | 27 ms | 0 | 0 | None |
| `/youtube-shorts-downloader` | 152 ms | 660 ms | **660 ms** | **0.0000** | 51 ms | 0 | 0 | None |
| `/youtube-to-mp3` | 153 ms | 688 ms | **688 ms** | **0.0000** | 63 ms | 0 | 0 | None |
| `/tiktok-video-downloader` | 152 ms | 668 ms | **668 ms** | **0.0000** | 43 ms | 0 | 0 | None |

---

## 3. Analysis of Throttled Network & CPU Results

1. **Sub-700ms LCP Even on Slow Mobile (`1.6 Mbps` / `150 ms` RTT / `4× CPU Slowdown`)**:
   - Because all tool pages pre-render static HTML on the server and use a native system UI font stack with zero external blocking webfont downloads or heavy hero images, LCP reaches **`620 ms – 688 ms`** on Slow Mobile—more than **3.6× faster** than Google's `2,500 ms` threshold.
2. **Zero Layout Shift (`CLS = 0.0000`) Across All 4 Profiles**:
   - Eliminating late-swapping external Google Fonts and removing the initial `/api/history` network state mutation from `Downloader.tsx` reduced CLS to **`0.0000`** across all four tool routes on both desktop and mobile.
3. **Responsive Interactions Under `4× CPU Slowdown`**:
   - Even with 4× CPU throttling on mobile, Lab Interaction Latency remained between **`20 ms` and `63 ms`**, with **0 console exceptions** and **0 failed network requests**.


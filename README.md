# YTDL - Modern YouTube Video & Audio Downloader

<p align="center">
  <img src="public/icon-192.png" alt="YTDL Logo" width="80" height="80" />
</p>

<p align="center">
  A fast, privacy-focused, and modern web application to download YouTube videos, Shorts, audio (MP3/M4A), and full-resolution thumbnails with on-the-fly streaming and smart caching.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-16.4-black?style=for-the-badge&logo=next.js" alt="Next.js" />
  <img src="https://img.shields.io/badge/React-19-blue?style=for-the-badge&logo=react" alt="React 19" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-v4-38bdf8?style=for-the-badge&logo=tailwindcss" alt="Tailwind CSS v4" />
  <img src="https://img.shields.io/badge/TypeScript-5-3178c6?style=for-the-badge&logo=typescript" alt="TypeScript" />
  <img src="https://img.shields.io/badge/License-MIT-green?style=for-the-badge" alt="MIT License" />
</p>

---

## ✨ Features

- 🎥 **High-Definition Video Downloads**: Supports resolutions from 144p up to 1080p, 2K, and 4K (60fps supported) with lossless FFmpeg fragmented-MP4 remuxing.
- 🎬 **Dedicated YouTube Shorts Downloader**: Clean vertical 9:16 video extraction without watermarks or quality degradation.
- 📱 **TikTok Video Downloader (No Watermark)**: Download public TikTok videos (`tiktok.com`, `vm.tiktok.com`, `vt.tiktok.com`) in Full HD MP4 without watermarks or extract original TikTok sounds.
- 🎵 **YouTube to MP3 / Audio Extractor**: Transcode audio in real time to 192kbps LAME MP3 or extract native zero-generation-loss M4A (AAC) and WebM (Opus) streams.
- 🖼️ **4-Tier Full-Resolution Thumbnail Grabber**: Instant preview and one-click download of `maxresdefault` (1920×1080), `sddefault` (640×480), `hqdefault` (480×360), and `mqdefault` (320×180) cover images.
- ⚡ **Ultra-Fast In-Memory & Disk Caching**: Eliminates redundant metadata extraction by reusing cached manifests for repeat lookups and downloads.
- ⚡ **Fast Lossless Remuxing**: Preloads the small audio track locally, streams the video-only format, and muxes both with FFmpeg `-c copy` — no re-encoding and no quality or audio loss.
- 📜 **Browser-Local Download History**: Optional client-side history stored in `localStorage` with one-click clearing (100% database-free server architecture).
- 🔍 **Production-Grade SEO & GEO Architecture**:
  - Truthful Schema.org JSON-LD structured data (`Organization`, `WebSite`, `WebApplication`, `BreadcrumbList`, `HowTo`, and 1:1 visible `FAQPage`).
  - Deterministic XML Sitemap (`/sitemap.xml`), Crawler Controls (`/robots.txt`), and `X-Robots-Tag` API protection.
  - 100% unique server-rendered SEO content across all tool and guide routes (`/how-to-download-videos`, `/faq`, `/about`).
  - Automated SEO verification suite (`npm run test:seo` — 698 automated checks).

---

## 🛠️ Tech Stack

- **Framework**: [Next.js 16](https://nextjs.org/) (App Router, Turbopack)
- **Frontend**: [React 19](https://react.dev/), [Tailwind CSS v4](https://tailwindcss.com/)
- **Core Engine**: [`yt-dlp`](https://github.com/yt-dlp/yt-dlp) & [`FFmpeg`](https://ffmpeg.org/)
- **Storage**: 100% Database-Free (Ephemeral `/tmp` JSON manifest cache + browser `localStorage`)
- **Language**: [TypeScript](https://www.typescriptlang.org/)

---

## 📋 Prerequisites

Make sure the following tools are installed on your server or development environment:

1. **Node.js**: v20+ recommended
2. **yt-dlp**: Latest version installed and available in system `PATH`
   ```bash
   # Linux / macOS
   sudo curl -L https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp -o /usr/local/bin/yt-dlp
   sudo chmod a+rx /usr/local/bin/yt-dlp
   ```
3. **FFmpeg**: Required for audio/video stream muxing and fragmented MP4 delivery
   ```bash
   # Ubuntu / Debian
   sudo apt update && sudo apt install -y ffmpeg

   # Arch Linux
   sudo pacman -S ffmpeg

   # macOS
   brew install ffmpeg
   ```

---

## 🚀 Getting Started

### 1. Clone the repository
```bash
git clone https://github.com/hassanaitoundjar/yt-downloder.git
cd yt-downloder
```

### 2. Install dependencies
```bash
npm install
```

### 3. Configure environment variables (optional)
Create a `.env.local` file in the root directory:
```env
# Optional custom paths if yt-dlp or ffmpeg are not in standard PATH
YTDLP_PATH=yt-dlp
FFMPEG_PATH=ffmpeg

# Optional: YouTube bot-check workarounds for VPS/datacenter IPs
# YTDLP_COOKIES_FILE=/data/cookies.txt
# YTDLP_PROXY=http://user:pass@host:port
```

> **Deploying on a VPS?** YouTube treats datacenter IPs differently from residential
> connections and may intermittently require a PO token or return `403`/`429` for
> some videos. The extractor now tries the `visionos` player client first (the
> most reliable from datacenters), but for consistent results export a logged-in
> YouTube cookies file in Netscape format and set `YTDLP_COOKIES_FILE`, or point
> `YTDLP_PROXY` at a residential proxy.

> **Hosting requirement:** This app is **not serverless**. Downloads need a
> long-running Node.js server with the `yt-dlp` and `ffmpeg` binaries installed
> and writable temporary storage. Vercel/Netlify Functions cannot run this
> pipeline (the live `/api/health` endpoint reports `degraded` with
> `binaries: { ytdlp: false, ffmpeg: false }`). Deploy the included Docker image
> on a VPS or container host instead — follow the step-by-step
> [`docs/publish-online-tutorial.md`](docs/publish-online-tutorial.md).

### 4. Run the development server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser to start using the downloader.

### 5. Build for production & run SEO verification
```bash
npm run build
npm run test:seo
npm start
```

---

## 📚 SEO Engineering Documentation

Detailed documentation for technical SEO, keyword strategy, content architecture, and Google Search Console monitoring is located in `docs/`:

- [`docs/seo-audit.md`](docs/seo-audit.md) — Pre-implementation technical & on-page SEO audit report and issue resolution ledger
- [`docs/seo-keyword-strategy.md`](docs/seo-keyword-strategy.md) — Keyword clusters, search intent mapping, and cannibalization rules
- [`docs/seo-implementation.md`](docs/seo-implementation.md) — Technical SEO architecture, metadata, canonicals, JSON-LD, and internal linking map
- [`docs/seo-content-strategy.md`](docs/seo-content-strategy.md) — Page-by-page editorial blueprint and programmatic expansion guidelines
- [`docs/google-search-console-guide.md`](docs/google-search-console-guide.md) — Domain verification, sitemap submission, and CWV/performance monitoring

---

## 📁 Project Structure

```text
yt-downloader-nextjs/
├── public/                 # Static assets, icons, manifest, favicon
├── src/
│   ├── app/                # Next.js 16 App Router pages and APIs
│   │   ├── api/
│   │   │   ├── download/   # Streaming remuxing download handler
│   │   │   ├── health/     # Operational health & telemetry endpoint
│   │   │   └── info/       # Video metadata extraction endpoint
│   │   ├── contact/        # Contact & support page
│   │   ├── privacy/        # Privacy policy page
│   │   ├── terms/          # Terms of service page
│   │   ├── youtube-shorts-downloader/     # Dedicated Shorts tool page
│   │   ├── youtube-thumbnail-downloader/  # Thumbnail extractor page
│   │   ├── youtube-to-mp3/                # YouTube to MP3 converter page
│   │   ├── globals.css     # Global styles & Tailwind CSS v4 imports
│   │   ├── layout.tsx      # Root layout with SEO metadata & fonts
│   │   ├── page.tsx        # Homepage
│   │   ├── robots.ts       # Dynamic robots.txt configuration
│   │   └── sitemap.ts      # Dynamic XML sitemap generator
│   ├── components/         # Reusable React components
│   │   ├── Breadcrumbs.tsx     # Semantic navigation breadcrumbs
│   │   ├── Downloader.tsx      # Core interactive downloader UI
│   │   ├── RelatedTools.tsx    # Internal navigation tool cards
│   │   └── StructuredData.tsx  # SSR Schema.org JSON-LD generator
│   └── lib/                # Utility modules
│       ├── logger.ts       # Structured JSON logging & operational metrics
│       ├── security.ts     # SSRF protection, rate limiting & concurrency control
│       ├── seo-config.ts   # Centralized SEO constants & domain settings
│       ├── utils.ts        # Formatting & URL parsing helpers
│       └── yt-dlp.ts       # yt-dlp wrapper with atomic caching & error handling
├── next.config.ts          # Next.js configuration
├── package.json            # Scripts & dependencies
└── tsconfig.json           # TypeScript configuration
```

---

## ⚡ Performance & Architecture Highlights

1. **Smart Cache System**:
   - First video inquiry fetches metadata and caches the raw yt-dlp JSON in `/tmp/ytdl-info-cache/` for 20 minutes.
   - Subsequent calls for the same URL execute in **< 15ms**, preventing redundant connections to YouTube.
2. **Direct Pipe Streaming**:
   - Downloads do not buffer large multi-gigabyte video files onto server disks.
   - Video and audio streams are piped through `ffmpeg` directly into an HTTP response stream, minimizing memory footprint and disk I/O.
3. **No Watermarks & Original Audio**:
   - High-resolution streams (720p, 1080p, 4K) are merged with the highest-fidelity M4A/AAC stereo track available.

---

## ⚖️ Legal Disclaimer

This project is intended for personal backup, research, and fair-use purposes. Please respect content creators' intellectual property rights and YouTube's Terms of Service. Do not distribute or monetize copyrighted content without explicit permission from the rights holder.

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).

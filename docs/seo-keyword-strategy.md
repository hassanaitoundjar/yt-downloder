# SEO Keyword Research & Search Intent Strategy

**Project**: YTDL (`yt-downloader-nextjs`)  
**Principle**: Target only keywords that correspond to real, working functionality in the application. No fabricated search volumes, keyword difficulty scores, or traffic estimates are included.

---

## 1. Search Intent Classification Framework

Every indexable route in YTDL is mapped to a single primary keyword cluster and distinct search intent to prevent keyword cannibalization:

| Search Intent Type | User Goal | Target Route Pattern |
|---|---|---|
| **Transactional / Tool Intent** | Immediately paste a public video URL and download an MP4, WebM, MP3, or JPEG file in the browser. | `/`, `/youtube-shorts-downloader`, `/youtube-to-mp3`, `/youtube-thumbnail-downloader`, `/tiktok-video-downloader` |
| **Informational / How-To Intent** | Learn how to save videos on specific operating systems (iOS Safari, Android, Windows, macOS) or compare video/audio codecs. | `/how-to-download-videos`, `/faq` |
| **Navigational / Trust & Entity Intent** | Understand how the tool works, verify privacy and data handling, check copyright terms, or contact support. | `/about`, `/contact`, `/privacy`, `/terms` |

---

## 2. Core Keyword Clusters & Page Mapping

### Cluster 1: YouTube Video Downloader (General 16:9 Video & Multi-Resolution)
- **Target Page**: `/` (`src/app/page.tsx`)
- **Redirect Aliases (308 Permanent)**: `/youtube-downloader`, `/youtube-video-downloader`
- **Search Intent**: Transactional (Tool) + Informational (Format Selection)
- **Primary Keyword**: `YouTube Video Downloader`
- **Secondary Keywords**:
  - `YouTube downloader`
  - `Download YouTube videos`
  - `YouTube video download online`
  - `YouTube to MP4 downloader`
  - `4K YouTube video downloader`
  - `1080p YouTube downloader`
- **Long-Tail Keywords**:
  - `Download YouTube videos in 1080p MP4 with sound`
  - `Download 4K YouTube video online without software`
  - `Browser-based YouTube video downloader MP4 and WebM`
  - `How to download YouTube videos to PC or Mac for free`
- **Functional & Content Requirements**:
  - Interactive URL input accepting `youtube.com/watch?v=` and `youtu.be/` URLs.
  - Real-time FFmpeg remuxing of adaptive 720p/1080p/1440p/4K video streams with M4A audio.
  - Server-rendered format comparison table (`MP4 H.264+AAC` vs. `WebM VP9/AV1+Opus` vs. `MP3/M4A`).
  - Resolution selection guide, troubleshooting block, and visible FAQs matching `FAQPage` JSON-LD.

---

### Cluster 2: YouTube Shorts Downloader (Vertical 9:16 Short-Form Video)
- **Target Page**: `/youtube-shorts-downloader` (`src/app/youtube-shorts-downloader/page.tsx`)
- **Redirect Aliases (308 Permanent)**: `/shorts-downloader`
- **Search Intent**: Transactional (Vertical Video Tool)
- **Primary Keyword**: `YouTube Shorts Downloader`
- **Secondary Keywords**:
  - `Download YouTube Shorts`
  - `YouTube Shorts video download`
  - `Save YouTube Shorts to MP4`
  - `Download Shorts in HD`
- **Long-Tail Keywords**:
  - `Download YouTube Shorts to MP4 1080p with audio`
  - `Save YouTube Shorts to iPhone camera roll or Android gallery`
  - `Online YouTube Shorts downloader without watermark`
  - `Extract audio from YouTube Shorts online`
- **Functional & Content Requirements**:
  - URL validator and parser supporting `youtube.com/shorts/VIDEO_ID`.
  - Vertical aspect-ratio resolution normalization (`1080×1920` displayed as `1080p`, `720×1280` as `720p`).
  - Dedicated mobile saving instructions for iOS/iPadOS Safari (`Files` app → `Save Video`) and Android Chrome.

---

### Cluster 3: YouTube to MP3 & Audio Extractor
- **Target Page**: `/youtube-to-mp3` (`src/app/youtube-to-mp3/page.tsx`)
- **Redirect Aliases (308 Permanent)**: `/mp3-converter`
- **Search Intent**: Transactional (Audio Conversion & Extraction)
- **Primary Keyword**: `YouTube to MP3 Converter`
- **Secondary Keywords**:
  - `YouTube MP3 downloader`
  - `Convert YouTube to MP3`
  - `YouTube audio downloader`
  - `Extract audio from YouTube video`
  - `YouTube to M4A converter`
- **Long-Tail Keywords**:
  - `Convert YouTube video to MP3 online without software`
  - `Extract native M4A or Opus audio stream from YouTube`
  - `Download audio from YouTube lectures and podcasts`
- **Functional & Content Requirements**:
  - Downloader pre-selected to `initialKind="audio"`.
  - Real-time FFmpeg `libmp3lame` (192kbps stereo MP3) transcoding option alongside direct stream copy of native `M4A (AAC)` and `WebM (Opus)` audio tracks.
  - Honest technical explanation comparing 192kbps LAME MP3 transcoding vs. zero-generation-loss native M4A/Opus audio streams.

---

### Cluster 4: YouTube Thumbnail Downloader
- **Target Page**: `/youtube-thumbnail-downloader` (`src/app/youtube-thumbnail-downloader/page.tsx`)
- **Redirect Aliases (308 Permanent)**: `/thumbnail-downloader`
- **Search Intent**: Transactional (Cover Art / Image Extraction)
- **Primary Keyword**: `YouTube Thumbnail Downloader`
- **Secondary Keywords**:
  - `Download YouTube thumbnail`
  - `YouTube thumbnail grabber`
  - `Save YouTube video cover image`
  - `1080p YouTube thumbnail download`
- **Long-Tail Keywords**:
  - `Download YouTube thumbnail in 1920x1080 maxresdefault`
  - `Preview all YouTube thumbnail sizes and resolutions`
  - `Get high resolution cover image from YouTube Shorts`
- **Functional & Content Requirements**:
  - Instant 4-tier JPEG preview and download grid (`maxresdefault.jpg` 1920×1080, `sddefault.jpg` 640×480, `hqdefault.jpg` 480×360, `mqdefault.jpg` 320×180) as soon as a valid YouTube URL is entered.
  - Complete technical reference table of pixel dimensions, aspect ratios (16:9 vs. 4:3 letterboxed), and availability rules.

---

### Cluster 5: TikTok Video Downloader (No Watermark HD MP4 & Audio)
- **Target Page**: `/tiktok-video-downloader` (`src/app/tiktok-video-downloader/page.tsx`)
- **Redirect Aliases (308 Permanent)**: `/tiktok-downloader`
- **Search Intent**: Transactional (TikTok Video & Sound Saving)
- **Primary Keyword**: `TikTok Video Downloader`
- **Secondary Keywords**:
  - `Download TikTok videos without watermark`
  - `TikTok downloader HD MP4`
  - `Save TikTok video online`
  - `TikTok to MP3 audio downloader`
- **Long-Tail Keywords**:
  - `Download TikTok videos without watermark in 1080p MP4`
  - `Save TikTok videos from vm.tiktok.com or vt.tiktok.com link`
  - `Download TikTok original sound as MP3 in browser`
- **Functional & Content Requirements**:
  - Platform-specific URL validation for `tiktok.com/@user/video/...`, `vm.tiktok.com/...`, `vt.tiktok.com/...`, `tiktok.com/t/...`, and `m.tiktok.com/v/...`.
  - Backend `yt-dlp` stream normalization prioritizing unwatermarked H.264/HEVC `play_addr` MP4 streams over watermarked `download_addr` streams, plus MP3/M4A audio extraction.

---

### Cluster 6: Informational How-To Guide & Codec Reference
- **Target Page**: `/how-to-download-videos` (`src/app/how-to-download-videos/page.tsx`)
- **Search Intent**: Informational / Educational
- **Primary Keyword**: `How to Download YouTube and TikTok Videos`
- **Supporting & Long-Tail Keywords**:
  - `How to download YouTube videos on iPhone Safari`
  - `How to save downloaded MP4 videos to iOS camera roll`
  - `How to download videos on Android without apps`
  - `Difference between H.264 MP4 and VP9 WebM video downloads`
- **Content Requirements**:
  - Platform-by-platform workflow (Desktop Windows/macOS/Linux, iOS/iPadOS Safari & Files app, Android Chrome).
  - Technical explanation of DASH adaptive streaming and why on-the-fly FFmpeg remuxing is required for 1080p/4K video with sound.
  - Contextual links routing users to each of the 5 core downloader tools.

---

### Cluster 7: Frequently Asked Questions & Troubleshooting Hub
- **Target Page**: `/faq` (`src/app/faq/page.tsx`)
- **Search Intent**: Informational / Problem-Solving
- **Primary Keyword**: `Video Downloader FAQ and Troubleshooting`
- **Supporting & Long-Tail Keywords**:
  - `Why do 1080p YouTube streams need audio remuxing`
  - `Real bitrate of YouTube audio streams M4A vs Opus vs MP3`
  - `Is online video downloading safe and private`
- **Content Requirements**:
  - Categorized Q&A covering General Usage, Video Quality & Codecs, Audio Extraction, and Privacy/Copyright.
  - 1:1 `FAQPage` JSON-LD parity.

---

## 3. Cannibalization Prevention Rules

1. **One Canonical Page per Primary Intent**:
   - The homepage (`/`) owns the broad `YouTube Video Downloader` cluster. We do **not** create a duplicate `/youtube-downloader` page; instead, `/youtube-downloader` permanently redirects (`308`) to `/`.
2. **No Programmatic Keyword-Swap Pages**:
   - We do not create thin pages for unsupported platforms (e.g., Instagram, Facebook, Vimeo, Netflix) or minor resolution permutations (`/download-youtube-720p`, `/download-youtube-480p`), because all resolutions are already served dynamically within the primary tool pages.
3. **Distinct Anchor Text in Internal Links**:
   - Every internal link uses descriptive anchor text matching the destination page's primary cluster (e.g., linking to `/youtube-shorts-downloader` as *"YouTube Shorts Downloader"* and `/tiktok-video-downloader` as *"TikTok Video Downloader"*).


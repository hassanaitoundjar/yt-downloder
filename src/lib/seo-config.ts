export const siteConfig = {
  name: "YTDL",
  legalName: "YTDL Web Media Tools",
  url: "https://yt-downloader.com",
  defaultTitle: "YouTube Video Downloader - Free HD, 4K, MP4 & WebM Online",
  titleTemplate: "%s | YTDL",
  description:
    "Download public YouTube and TikTok videos in HD, 1080p, 4K, MP4, WebM, and MP3 audio directly in your browser. Free online video downloader with no software required.",
  ogImage: "/og-image.png",
  locale: "en_US",
  contactEmail: "contact@yt-downloader.com",
  lastUpdated: "2026-11-22",
};

export interface ToolDefinition {
  title: string;
  shortTitle: string;
  description: string;
  href: string;
  badge: string;
  platform: "youtube" | "tiktok";
}

export const coreTools: ToolDefinition[] = [
  {
    title: "YouTube Video Downloader",
    shortTitle: "YouTube Downloader",
    description:
      "Save public YouTube videos in 4K, 1440p, 1080p, and 720p MP4 or WebM with synchronized original audio.",
    href: "/",
    badge: "4K & 1080p MP4",
    platform: "youtube",
  },
  {
    title: "YouTube Shorts Downloader",
    shortTitle: "Shorts Downloader",
    description:
      "Download vertical 9:16 YouTube Shorts in full HD 1080p MP4 with audio and no added watermarks.",
    href: "/youtube-shorts-downloader",
    badge: "Vertical HD MP4",
    platform: "youtube",
  },
  {
    title: "YouTube to MP3 & Audio Converter",
    shortTitle: "YouTube to MP3",
    description:
      "Extract audio tracks from YouTube videos in MP3 (192kbps LAME) or native M4A/Opus audio streams.",
    href: "/youtube-to-mp3",
    badge: "MP3 & M4A Audio",
    platform: "youtube",
  },
  {
    title: "YouTube Thumbnail Downloader",
    shortTitle: "Thumbnail Grabber",
    description:
      "Preview and download original YouTube video and Shorts cover thumbnails in Full HD (1920x1080), SD, and HQ.",
    href: "/youtube-thumbnail-downloader",
    badge: "1080p MaxRes",
    platform: "youtube",
  },
  {
    title: "TikTok Video Downloader",
    shortTitle: "TikTok Downloader",
    description:
      "Download public TikTok videos in HD MP4 without watermarks or extract original TikTok audio tracks as MP3.",
    href: "/tiktok-video-downloader",
    badge: "No Watermark MP4",
    platform: "tiktok",
  },
];

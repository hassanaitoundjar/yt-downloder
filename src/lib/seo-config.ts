import type { Metadata } from "next";

const rawSiteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || "https://videograbnow.online";

export const siteConfig = {
  name: "YTDL",
  alternateNames: ["VideoGrabNow", "videograbnow.online"],
  legalName: "YTDL Web Media Tools",
  url: rawSiteUrl.replace(/\/+$/, ""),
  defaultTitle: "YouTube Video Downloader - Free 4K & 1080p MP4 | YTDL",
  titleTemplate: "%s | YTDL",
  description:
    "Download public YouTube videos in 4K, 1440p, 1080p, and 720p MP4 or WebM with original audio in your browser. Free online tool with no software needed.",
  ogImage: "/opengraph-image",
  twitterImage: "/twitter-image",
  locale: "en_US",
  contactEmail:
    process.env.NEXT_PUBLIC_CONTACT_EMAIL || "support@videograbnow.online",
  lastUpdated: "2026-12-16",
};

export interface PageMetadataOptions {
  title: string;
  absoluteTitle?: boolean;
  description: string;
  path: string;
  ogType?: "website" | "article";
  ogTitle?: string;
  ogDescription?: string;
  twitterTitle?: string;
  twitterDescription?: string;
  /**
   * Set true on pages without a co-located opengraph-image.tsx / twitter-image.tsx
   * so they explicitly inherit the root 1200x630 ImageResponse endpoints.
   */
  useDefaultSocialImages?: boolean;
  socialImageAlt?: string;
}

export function buildPageMetadata({
  title,
  absoluteTitle = false,
  description,
  path,
  ogType = "website",
  ogTitle,
  ogDescription,
  twitterTitle,
  twitterDescription,
  useDefaultSocialImages = false,
  socialImageAlt,
}: PageMetadataOptions): Metadata {
  const canonicalUrl =
    path === "/" ? siteConfig.url : `${siteConfig.url}${path}`;
  const resolvedOgTitle = ogTitle || title;
  const resolvedOgDesc = ogDescription || description;
  const resolvedTwitterTitle = twitterTitle || resolvedOgTitle;
  const resolvedTwitterDesc = twitterDescription || resolvedOgDesc;
  const fallbackAlt =
    socialImageAlt || `${siteConfig.name} - Online Video & Audio Downloader`;

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: {
      canonical: path,
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
    openGraph: {
      title: resolvedOgTitle,
      description: resolvedOgDesc,
      url: canonicalUrl,
      siteName: siteConfig.name,
      locale: siteConfig.locale,
      type: ogType,
      ...(useDefaultSocialImages
        ? {
            images: [
              {
                url: `${siteConfig.url}${siteConfig.ogImage}`,
                width: 1200,
                height: 630,
                alt: fallbackAlt,
                type: "image/png",
              },
            ],
          }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: resolvedTwitterTitle,
      description: resolvedTwitterDesc,
      ...(useDefaultSocialImages
        ? {
            images: [
              {
                url: `${siteConfig.url}${siteConfig.twitterImage}`,
                width: 1200,
                height: 630,
                alt: fallbackAlt,
              },
            ],
          }
        : {}),
    },
  };
}

export interface ToolDefinition {
  title: string;
  shortTitle: string;
  navLabel: string;
  description: string;
  href: string;
  badge: string;
  platform: "youtube" | "tiktok";
}

export interface GuideDefinition {
  title: string;
  shortTitle: string;
  description: string;
  href: string;
  badge: string;
  targetToolHref?: string;
  targetToolLabel?: string;
  readTime?: string;
}

export const coreTools: ToolDefinition[] = [
  {
    title: "YouTube Video Downloader",
    shortTitle: "YouTube Video Downloader",
    navLabel: "YouTube Video",
    description:
      "Save public 16:9 YouTube videos in 4K (2160p), 1440p, 1080p, and 720p MP4 or WebM with lossless FFmpeg audio remuxing.",
    href: "/",
    badge: "4K & 1080p MP4",
    platform: "youtube",
  },
  {
    title: "YouTube Shorts Downloader",
    shortTitle: "YouTube Shorts Downloader",
    navLabel: "YouTube Shorts",
    description:
      "Download vertical 9:16 YouTube Shorts in 1080×1920 Full HD MP4 with stereo sound and no added watermarks.",
    href: "/youtube-shorts-downloader",
    badge: "Vertical 9:16 MP4",
    platform: "youtube",
  },
  {
    title: "YouTube to MP3 & Audio Converter",
    shortTitle: "YouTube to MP3 Converter",
    navLabel: "YouTube to MP3",
    description:
      "Extract audio tracks from public YouTube videos as 192kbps LAME MP3 or un-reencoded native M4A (AAC) and WebM (Opus) files.",
    href: "/youtube-to-mp3",
    badge: "MP3, M4A & Opus",
    platform: "youtube",
  },
  {
    title: "YouTube Thumbnail Downloader",
    shortTitle: "YouTube Thumbnail Downloader",
    navLabel: "Thumbnails",
    description:
      "Preview and save all official YouTube JPEG cover tiers (maxresdefault 1280×720 HD, sddefault, hqdefault, mqdefault) with live dimension detection.",
    href: "/youtube-thumbnail-downloader",
    badge: "HD MaxRes JPEG",
    platform: "youtube",
  },
  {
    title: "TikTok Video Downloader",
    shortTitle: "TikTok Video Downloader",
    navLabel: "TikTok No Watermark",
    description:
      "Download public TikTok videos in Full HD MP4 without the bouncing app watermark or save original TikTok audio tracks as MP3.",
    href: "/tiktok-video-downloader",
    badge: "No Watermark MP4",
    platform: "tiktok",
  },
];

export const tutorialArticles: GuideDefinition[] = [
  {
    title: "How to Download YouTube Shorts in HD (1080×1920 Vertical MP4)",
    shortTitle: "How to Download YouTube Shorts in HD",
    description:
      "Step-by-step instructions to save vertical 9:16 YouTube Shorts in 1080p MP4 with stereo audio on iPhone, Android, Mac, and Windows.",
    href: "/tutorials/how-to-download-youtube-shorts-in-hd",
    badge: "YouTube Shorts Tutorial",
    targetToolHref: "/youtube-shorts-downloader",
    targetToolLabel: "YouTube Shorts Downloader",
    readTime: "4 min read",
  },
  {
    title: "How to Download TikTok Videos Without Watermark in HD MP4",
    shortTitle: "How to Download TikTok Videos Without Watermark",
    description:
      "How clean H.264 playback streams differ from watermarked app saves, supported TikTok share links, and saving clean vertical MP4s on any device.",
    href: "/tutorials/how-to-download-tiktok-videos-without-watermark",
    badge: "TikTok No-Watermark Tutorial",
    targetToolHref: "/tiktok-video-downloader",
    targetToolLabel: "TikTok Video Downloader",
    readTime: "5 min read",
  },
  {
    title: "How to Save YouTube Thumbnails in Full Resolution (1280×720 HD)",
    shortTitle: "How to Save YouTube Thumbnails in Full Resolution",
    description:
      "Understand YouTube's four CDN JPEG cover tiers, avoid 4:3 black letterbox bars, and detect missing maxresdefault placeholders on older videos.",
    href: "/tutorials/how-to-save-youtube-thumbnails-in-full-resolution",
    badge: "Thumbnail Resolution Tutorial",
    targetToolHref: "/youtube-thumbnail-downloader",
    targetToolLabel: "YouTube Thumbnail Downloader",
    readTime: "4 min read",
  },
  {
    title: "YouTube to MP3: Audio Quality and Format Guide for Every Device",
    shortTitle: "YouTube to MP3: Audio Quality & Format Guide",
    description:
      "Practical workflow for extracting YouTube audio as 192kbps LAME MP3 or native M4A/Opus for car stereos, iOS, Android, podcasts, and offline playback.",
    href: "/tutorials/youtube-to-mp3-audio-quality-and-format-guide",
    badge: "Audio Extraction Tutorial",
    targetToolHref: "/youtube-to-mp3",
    targetToolLabel: "YouTube to MP3 Converter",
    readTime: "5 min read",
  },
];

export const educationalGuides: GuideDefinition[] = [
  {
    title: "How to Download YouTube & TikTok Videos (4K, iPhone, Android & PC)",
    shortTitle: "How to Download Videos Guide",
    description:
      "Step-by-step instructions for saving 4K streams, moving MP4 files from iOS Safari Files to Camera Roll, and downloading on Android and Desktop.",
    href: "/how-to-download-videos",
    badge: "Device & 4K Workflow",
    targetToolHref: "/",
    targetToolLabel: "YouTube Video Downloader",
    readTime: "6 min read",
  },
  {
    title: "MP4 vs WebM & YouTube Video Resolutions Explained (144p to 4K)",
    shortTitle: "MP4 vs WebM & Resolutions Guide",
    description:
      "Compare H.264 MP4 against VP9/AV1 WebM containers, understand DASH adaptive streaming, and pick the best resolution for video editors.",
    href: "/mp4-vs-webm-video-formats",
    badge: "Video Codecs & 4K",
    targetToolHref: "/",
    targetToolLabel: "YouTube Video Downloader",
    readTime: "6 min read",
  },
  {
    title: "MP3 vs M4A (AAC) vs Opus: YouTube Audio Quality & Bitrates Explained",
    shortTitle: "MP3 vs M4A Audio Quality Guide",
    description:
      "Understand how YouTube encodes native ~160kbps Opus and ~128kbps AAC audio streams and when to choose native M4A over 192kbps MP3.",
    href: "/mp3-vs-m4a-audio-guide",
    badge: "Audio Bitrates & Codecs",
    targetToolHref: "/youtube-to-mp3",
    targetToolLabel: "YouTube to MP3 Converter",
    readTime: "5 min read",
  },
];

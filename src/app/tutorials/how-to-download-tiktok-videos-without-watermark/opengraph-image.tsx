import { ogContentType, ogSize, renderOgImage } from "@/lib/og-image";

export const alt = "How to Download TikTok Videos Without Watermark in HD MP4 - YTDL Tutorial";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return renderOgImage({
    eyebrow: "TikTok Tutorial",
    title: "TikTok Videos Without Watermark",
    subtitle: "How clean H.264 playback streams work and how to save 1080p MP4s on any device.",
    tags: ["No Watermark MP4", "1080p H.264", "TikTok to MP3", "iOS & Android"],
  });
}

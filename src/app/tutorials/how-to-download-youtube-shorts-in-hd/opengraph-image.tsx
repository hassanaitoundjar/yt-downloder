import { ogContentType, ogSize, renderOgImage } from "@/lib/og-image";

export const alt = "How to Download YouTube Shorts in HD (1080x1920 MP4) - YTDL Tutorial";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return renderOgImage({
    eyebrow: "YouTube Shorts Tutorial",
    title: "Download YouTube Shorts in HD",
    subtitle: "Save 1080×1920 vertical 9:16 MP4 Shorts with original stereo sound on mobile and desktop.",
    tags: ["1080p Vertical MP4", "Stereo Audio", "iOS & Android", "No Watermark"],
  });
}

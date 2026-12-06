import { renderOgImage } from "@/lib/og-image";

export const alt = "YouTube Shorts Downloader - save vertical 9:16 1080p MP4 videos with audio";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return renderOgImage({
    eyebrow: "Vertical 9:16 Video Tool",
    title: "YouTube Shorts Downloader",
    subtitle: "Save public YouTube Shorts in 1080x1920 Full HD MP4 with stereo sound.",
    tags: ["1080p Vertical MP4", "Original Audio", "No Watermark", "iOS & Android"],
  });
}


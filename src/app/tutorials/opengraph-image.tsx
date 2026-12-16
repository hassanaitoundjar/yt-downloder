import { ogContentType, ogSize, renderOgImage } from "@/lib/og-image";

export const alt = "YTDL Video & Audio Download Tutorials - HD Step-by-Step Guides";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return renderOgImage({
    eyebrow: "Tutorials & Guides",
    title: "Video & Audio Download Tutorials",
    subtitle: "Step-by-step workflows for HD Shorts, clean TikTok MP4s, full-res thumbnails, and MP3 audio.",
    tags: ["YouTube Shorts HD", "TikTok No Watermark", "HD Thumbnails", "MP3 & M4A"],
  });
}

import { ogContentType, ogSize, renderOgImage } from "@/lib/og-image";

export const alt = "YouTube to MP3: Audio Quality and Format Guide - YTDL Tutorial";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return renderOgImage({
    eyebrow: "Audio Guide",
    title: "YouTube to MP3 Quality Guide",
    subtitle: "Practical workflows, real bitrates, and choosing 192kbps MP3 vs native M4A or Opus.",
    tags: ["192kbps LAME MP3", "Native M4A", "Opus Audio", "Device Fit"],
  });
}

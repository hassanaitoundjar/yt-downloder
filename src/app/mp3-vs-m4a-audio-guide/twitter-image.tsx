import { renderOgImage } from "@/lib/og-image";

export const alt = "MP3 vs M4A vs Opus - YouTube Audio Quality and Bitrates Explained";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return renderOgImage({
    eyebrow: "Audio Engineering Guide",
    title: "MP3 vs M4A vs Opus",
    subtitle: "Understand native 160kbps Opus, 128kbps AAC-LC, and 192kbps LAME MP3 bitrates.",
    tags: ["Opus itag 251", "M4A itag 140", "192kbps LAME MP3", "Zero Loss Copy"],
  });
}


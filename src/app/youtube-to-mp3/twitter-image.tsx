import { renderOgImage } from "@/lib/og-image";

export const alt = "YouTube to MP3 Converter - extract 192kbps LAME MP3, M4A, and Opus audio";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return renderOgImage({
    eyebrow: "Audio Extractor & Encoder",
    title: "YouTube to MP3 Converter",
    subtitle: "Extract 192kbps LAME MP3 or native M4A (AAC) and Opus audio tracks online.",
    tags: ["192kbps LAME MP3", "Native M4A", "Opus 160k", "Instant Stream"],
  });
}


import { renderOgImage } from "@/lib/og-image";

export const alt = "TikTok Video Downloader - save Full HD MP4 without watermark or MP3 audio";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return renderOgImage({
    eyebrow: "Clean Stream Extractor",
    title: "TikTok Video Downloader",
    subtitle: "Save public TikTok videos in Full HD MP4 without watermarks or extract MP3 audio.",
    tags: ["No Watermark", "1080p HD MP4", "TikTok to MP3", "Short Links"],
  });
}


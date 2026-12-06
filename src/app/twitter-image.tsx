import { renderOgImage } from "@/lib/og-image";

export const alt = "YTDL YouTube Video Downloader - save 4K and 1080p MP4 online";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return renderOgImage({
    title: "YouTube Video Downloader",
    subtitle: "Save public YouTube videos in 4K, 1080p and 720p MP4 with audio.",
    tags: ["4K & 1080p", "MP4 / WebM", "MP3 Audio", "No Sign-up"],
  });
}


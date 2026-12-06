import { renderOgImage } from "@/lib/og-image";

export const alt = "YouTube Thumbnail Downloader - preview and save HD 1280x720 maxresdefault JPEG covers";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return renderOgImage({
    eyebrow: "Cover Image Grabber",
    title: "YouTube Thumbnail Downloader",
    subtitle: "Preview and download HD 1280x720 maxresdefault, SD, HQ, and MQ JPEG covers.",
    tags: ["1280x720 MaxRes", "16:9 Widescreen", "Live Dimensions", "Direct JPEG"],
  });
}


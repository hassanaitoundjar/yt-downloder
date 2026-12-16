import { ogContentType, ogSize, renderOgImage } from "@/lib/og-image";

export const alt = "How to Save YouTube Thumbnails in Full Resolution (1280x720 HD) - YTDL Tutorial";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return renderOgImage({
    eyebrow: "Thumbnail Guide",
    title: "Save Full-Res YouTube Thumbnails",
    subtitle: "Grab clean 1280×720 maxresdefault JPEGs without 4:3 black letterbox bars.",
    tags: ["1280×720 MaxRes", "16:9 Clean Crop", "All 4 CDN Tiers", "Instant Preview"],
  });
}

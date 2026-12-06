import { renderOgImage } from "@/lib/og-image";

export const alt = "MP4 vs WebM and YouTube Video Resolutions Explained from 144p to 4K";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return renderOgImage({
    eyebrow: "Video Codec Reference",
    title: "MP4 vs WebM Formats",
    subtitle: "Compare H.264 MP4 and VP9/AV1 WebM containers across 144p to 4K resolutions.",
    tags: ["H.264 vs VP9/AV1", "144p to 4K", "NLE Compatibility", "DASH Streams"],
  });
}


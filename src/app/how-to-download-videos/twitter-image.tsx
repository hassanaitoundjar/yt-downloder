import { renderOgImage } from "@/lib/og-image";

export const alt = "How to Download YouTube and TikTok Videos in 4K, on iPhone, Android, and PC";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return renderOgImage({
    eyebrow: "Step-by-Step User Guide",
    title: "How to Download Videos",
    subtitle: "Complete 4K Ultra HD, iPhone Safari Camera Roll, Android, and Desktop workflows.",
    tags: ["4K 2160p Guide", "iPhone & iPad", "Android Chrome", "Shorts & TikTok"],
  });
}


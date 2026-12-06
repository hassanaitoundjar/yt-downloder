import { ImageResponse } from "next/og";
import { siteConfig } from "@/lib/seo-config";

const siteHostname = (() => {
  try {
    return new URL(siteConfig.url).hostname;
  } catch {
    return "videograbnow.online";
  }
})();

/**
 * Shared 1200×630 social preview renderer (Open Graph + Twitter/X).
 * Uses the font bundled with next/og (no network fetch), so images are
 * generated statically at build time and work in offline/sandboxed builds.
 */
export const ogSize = { width: 1200, height: 630 };
export const ogContentType = "image/png";

export interface OgImageOptions {
  /** Large headline, e.g. the page's primary keyword. */
  title: string;
  /** One-line supporting copy. */
  subtitle: string;
  /** Short chips rendered under the subtitle (max ~4). */
  tags?: string[];
  /** Small eyebrow label above the title. */
  eyebrow?: string;
}

export function renderOgImage({ title, subtitle, tags = [], eyebrow = "Free Online Tool" }: OgImageOptions) {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background: "linear-gradient(135deg, #0f172a 0%, #1e293b 60%, #7f1d1d 100%)",
          color: "#ffffff",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center" }}>
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: 16,
              background: "#dc2626",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <div
              style={{
                width: 0,
                height: 0,
                borderTop: "14px solid transparent",
                borderBottom: "14px solid transparent",
                borderLeft: "22px solid #ffffff",
                marginLeft: 6,
              }}
            />
          </div>
          <div style={{ marginLeft: 20, fontSize: 40, fontWeight: 800, letterSpacing: -1 }}>YTDL</div>
          <div
            style={{
              marginLeft: "auto",
              fontSize: 22,
              color: "#fca5a5",
              textTransform: "uppercase",
              letterSpacing: 2,
              fontWeight: 700,
            }}
          >
            {eyebrow}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 72, fontWeight: 800, lineHeight: 1.05, letterSpacing: -2 }}>{title}</div>
          <div style={{ marginTop: 24, fontSize: 32, color: "#cbd5e1", lineHeight: 1.3 }}>{subtitle}</div>
        </div>

        <div style={{ display: "flex", alignItems: "center" }}>
          {tags.slice(0, 4).map((tag) => (
            <div
              key={tag}
              style={{
                display: "flex",
                marginRight: 16,
                padding: "10px 22px",
                borderRadius: 999,
                border: "2px solid rgba(255,255,255,0.25)",
                background: "rgba(255,255,255,0.08)",
                fontSize: 24,
                fontWeight: 600,
              }}
            >
              {tag}
            </div>
          ))}
          <div style={{ marginLeft: "auto", fontSize: 24, color: "#94a3b8" }}>{siteHostname}</div>
        </div>
      </div>
    ),
    { ...ogSize }
  );
}


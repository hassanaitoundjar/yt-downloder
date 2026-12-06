import type { NextConfig } from "next";

const rawSiteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://videograbnow.online"
).replace(/\/+$/, "");

const securityHeaders = [
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains",
  },
  {
    key: "X-DNS-Prefetch-Control",
    value: "on",
  },
  {
    key: "X-Frame-Options",
    value: "SAMEORIGIN",
  },
  {
    key: "X-Content-Type-Options",
    value: "nosniff",
  },
  {
    key: "Referrer-Policy",
    value: "strict-origin-when-cross-origin",
  },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [
      {
        source: "/api/:path*",
        headers: [
          ...securityHeaders,
          {
            key: "X-Robots-Tag",
            value: "noindex, nofollow, noarchive",
          },
        ],
      },
      {
        source: "/:path*",
        headers: securityHeaders,
      },
    ];
  },
  async redirects() {
    return [
      ...(rawSiteUrl.startsWith("https://")
        ? [
            {
              source: "/:path*",
              has: [
                {
                  type: "header" as const,
                  key: "x-forwarded-proto",
                  value: "http",
                },
              ],
              destination: `${rawSiteUrl}/:path*`,
              permanent: true,
            },
          ]
        : []),
      {
        source: "/youtube-downloader",
        destination: "/",
        permanent: true,
      },
      {
        source: "/youtube-video-downloader",
        destination: "/",
        permanent: true,
      },
      {
        source: "/shorts-downloader",
        destination: "/youtube-shorts-downloader",
        permanent: true,
      },
      {
        source: "/mp3-converter",
        destination: "/youtube-to-mp3",
        permanent: true,
      },
      {
        source: "/thumbnail-downloader",
        destination: "/youtube-thumbnail-downloader",
        permanent: true,
      },
      {
        source: "/tiktok-downloader",
        destination: "/tiktok-video-downloader",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;

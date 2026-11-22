import type { NextConfig } from "next";

const securityHeaders = [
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

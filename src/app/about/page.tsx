import { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/Breadcrumbs";
import StructuredData from "@/components/StructuredData";
import RelatedTools from "@/components/RelatedTools";
import { buildPageMetadata, siteConfig } from "@/lib/seo-config";

export const metadata: Metadata = buildPageMetadata({
  title: "About YTDL - Streaming Architecture & Privacy",
  description:
    "Learn how YTDL works under the hood: real-time yt-dlp extraction, lossless FFmpeg fragmented-MP4 remuxing, zero-database privacy, and fair-use rules.",
  path: "/about",
  ogTitle: "About YTDL - Browser-Based Video & Audio Streaming Architecture",
  ogDescription:
    "Discover how YTDL delivers fast, adware-free video and audio downloads using yt-dlp and on-the-fly FFmpeg remuxing.",
  twitterTitle: "About YTDL - Modern Video & Audio Downloader",
  twitterDescription:
    "Technical overview of YTDL's real-time remuxing pipeline and privacy principles.",
  useDefaultSocialImages: true,
  socialImageAlt: "About YTDL - Streaming Media Architecture and Privacy",
});

export default function AboutPage() {
  return (
    <div className="flex flex-col min-h-screen bg-white text-slate-900">
      <StructuredData
        type="page"
        toolName="About YTDL"
        toolDescription="Overview of YTDL's streaming media extraction and FFmpeg remuxing architecture."
        canonicalPath="/about"
        breadcrumbs={[
          { name: "Home", item: siteConfig.url },
          { name: "About YTDL", item: `${siteConfig.url}/about` },
        ]}
      />

      <div className="bg-slate-50 border-b border-slate-200/70">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "About YTDL", href: "/about" },
          ]}
        />
      </div>

      <article className="py-12 sm:py-16 px-4">
        <div className="max-w-4xl mx-auto space-y-12">
          <header className="border-b border-slate-200 pb-8">
            <span className="text-xs font-bold uppercase tracking-wider text-red-700 bg-red-50 border border-red-100 rounded-full px-3 py-1">
              Engineering &amp; Transparency
            </span>
            <h1 className="mt-4 text-3xl sm:text-4xl md:text-5xl font-black text-slate-900 tracking-tight">
              About YTDL
            </h1>
            <p className="mt-4 text-base sm:text-lg text-slate-600 leading-relaxed">
              YTDL (hosted at <strong>VideoGrabNow</strong> — <code className="text-sm bg-slate-100 px-1.5 py-0.5 rounded">videograbnow.online</code>) is a modern, browser-based media extraction utility built with Next.js, <code className="text-sm bg-slate-100 px-1.5 py-0.5 rounded">yt-dlp</code>, and <code className="text-sm bg-slate-100 px-1.5 py-0.5 rounded">FFmpeg</code>. Our mission is to provide a clean, transparent, and technically reliable way to save publicly accessible video, audio, and thumbnail streams for personal offline viewing and research.
            </p>
          </header>

          <section aria-labelledby="how-built-heading" className="space-y-4">
            <h2
              id="how-built-heading"
              className="text-2xl font-bold text-slate-900 tracking-tight"
            >
              How YTDL Works Under the Hood
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Unlike legacy downloader websites that rely on deceptive pop-ups or slow multi-step queues that buffer entire video files onto disk before sending them to the user, YTDL uses a real-time streaming pipeline:
            </p>
            <div className="grid sm:grid-cols-3 gap-5 pt-2">
              <div className="p-5 rounded-2xl border border-slate-200 bg-slate-50">
                <h3 className="font-bold text-slate-900 text-base mb-2">
                  1. Manifest Inspection
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  When a public URL is submitted, our server invokes <code className="text-xs bg-white px-1 py-0.5 rounded">yt-dlp</code> to parse available codec, resolution, framerate, and bitrate metadata, caching the JSON manifest for 20 minutes to eliminate duplicate round-trips.
                </p>
              </div>
              <div className="p-5 rounded-2xl border border-slate-200 bg-slate-50">
                <h3 className="font-bold text-slate-900 text-base mb-2">
                  2. On-the-Fly FFmpeg Pipe
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  High-resolution video and audio tracks are piped directly into <code className="text-xs bg-white px-1 py-0.5 rounded">FFmpeg</code> and remuxed into a fragmented MP4 stream (<code className="text-xs bg-white px-1 py-0.5 rounded">-c copy</code>) or encoded to 192kbps MP3 (<code className="text-xs bg-white px-1 py-0.5 rounded">libmp3lame</code>) in memory.
                </p>
              </div>
              <div className="p-5 rounded-2xl border border-slate-200 bg-slate-50">
                <h3 className="font-bold text-slate-900 text-base mb-2">
                  3. Direct Browser Stream
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Bytes flow straight from the FFmpeg stdout pipe to your browser with real-time progress reporting. If you close your tab, the upstream child processes terminate immediately.
                </p>
              </div>
            </div>
          </section>

          <section aria-labelledby="suite-heading" className="space-y-4">
            <h2
              id="suite-heading"
              className="text-2xl font-bold text-slate-900 tracking-tight"
            >
              Our Suite of Media Tools
            </h2>
            <ul className="list-disc pl-5 space-y-2 text-sm sm:text-base text-slate-600 leading-relaxed">
              <li>
                <Link href="/" className="text-red-600 font-semibold hover:underline">
                  YouTube Video Downloader
                </Link>{" "}
                — Save public 16:9 YouTube videos in 4K, 1440p, 1080p, 720p, and 480p MP4 or WebM.
              </li>
              <li>
                <Link href="/youtube-shorts-downloader" className="text-red-600 font-semibold hover:underline">
                  YouTube Shorts Downloader
                </Link>{" "}
                — Download vertical 9:16 YouTube Shorts in full HD 1080×1920 MP4 with synchronized stereo sound.
              </li>
              <li>
                <Link href="/youtube-to-mp3" className="text-red-600 font-semibold hover:underline">
                  YouTube to MP3 &amp; Audio Converter
                </Link>{" "}
                — Extract native M4A (AAC) and WebM (Opus) audio streams or transcode to 192kbps LAME MP3.
              </li>
              <li>
                <Link href="/youtube-thumbnail-downloader" className="text-red-600 font-semibold hover:underline">
                  YouTube Thumbnail Downloader
                </Link>{" "}
                — Preview and save all four official JPEG thumbnail tiers (<code className="text-xs bg-slate-100 px-1 py-0.5 rounded">maxresdefault</code> 1280×720 HD down to 320×180).
              </li>
              <li>
                <Link href="/tiktok-video-downloader" className="text-red-600 font-semibold hover:underline">
                  TikTok Video Downloader
                </Link>{" "}
                — Save public TikTok videos in HD MP4 without watermarks or extract original TikTok audio tracks.
              </li>
              <li>
                <Link href="/tutorials" className="text-red-600 font-semibold hover:underline">
                  Step-by-Step Video &amp; Audio Tutorials
                </Link>{" "}
                — Practical guides covering 1080p Shorts extraction, watermark-free TikTok streams, full-resolution cover images, and audio formats.
              </li>
            </ul>
          </section>

          <section aria-labelledby="copyright-ethics-heading" className="p-6 sm:p-8 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
            <h2
              id="copyright-ethics-heading"
              className="text-xl font-bold text-slate-900"
            >
              Fair Use, Privacy &amp; Creator Respect
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              YTDL only processes publicly available URLs and does not circumvent paywalls, private account permissions, or digital rights management (DRM). We encourage users to support original creators and restrict downloads to personal offline backups, public-domain works, Creative Commons media, and lawful fair-use commentary. Review our{" "}
              <Link href="/privacy" className="text-red-600 font-semibold hover:underline">
                Privacy Policy
              </Link>
              ,{" "}
              <Link href="/terms" className="text-red-600 font-semibold hover:underline">
                Terms of Service
              </Link>
              , or{" "}
              <Link href="/contact" className="text-red-600 font-semibold hover:underline">
                Contact Support
              </Link>{" "}
              for more information.
            </p>
          </section>
        </div>
      </article>

      <RelatedTools currentPath="/about" />
    </div>
  );
}


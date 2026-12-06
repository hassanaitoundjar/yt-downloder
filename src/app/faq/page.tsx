import { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/Breadcrumbs";
import StructuredData, { type FAQEntry } from "@/components/StructuredData";
import RelatedTools from "@/components/RelatedTools";
import { buildPageMetadata, siteConfig } from "@/lib/seo-config";

export const metadata: Metadata = buildPageMetadata({
  title: "Frequently Asked Questions - Video & MP3 Help",
  description:
    "Answers to common questions about YTDL: 4K and 1080p MP4 FFmpeg remuxing, YouTube to MP3 bitrates, watermark-free TikTok downloads, privacy, and fair use.",
  path: "/faq",
  ogTitle: "Frequently Asked Questions (FAQ) - YTDL Video & Audio Downloader",
  ogDescription:
    "Technical answers covering video formats, audio codecs, mobile compatibility, privacy, and copyright rules.",
  twitterTitle: "YTDL Frequently Asked Questions - Video & Audio Help",
  twitterDescription:
    "Answers about downloading YouTube videos, Shorts, TikTok clips, MP3 audio, and thumbnails.",
  useDefaultSocialImages: true,
  socialImageAlt: "YTDL Frequently Asked Questions - Video and MP3 Help",
});

const faqCategories: { category: string; items: FAQEntry[] }[] = [
  {
    category: "General Usage & Compatibility",
    items: [
      {
        question: "Is YTDL completely free to use?",
        answer:
          "Yes. All tools on YTDL—including the YouTube Video Downloader, Shorts Downloader, YouTube to MP3 Converter, Thumbnail Downloader, and TikTok Video Downloader—are 100% free with no account registration or usage fees.",
      },
      {
        question: "Which web browsers and operating systems are supported?",
        answer:
          "YTDL works in any modern browser that supports standard HTML5 file streaming, including Google Chrome, Apple Safari (macOS and iOS/iPadOS 13+), Mozilla Firefox, Microsoft Edge, Brave, and Samsung Internet across Windows, macOS, Linux, Android, and iPhone/iPad.",
      },
      {
        question: "Do I need to install any desktop software or browser extensions?",
        answer:
          "No. All stream extraction, audio/video remuxing, and MP3 encoding happen on our server and stream directly to your browser's native download manager.",
      },
    ],
  },
  {
    category: "Video Quality, Codecs & Remuxing",
    items: [
      {
        question: "How does YTDL provide 1080p and 4K YouTube downloads with audio?",
        answer:
          "YouTube delivers resolutions above 360p as separate video-only and audio-only DASH streams. When you select a 720p, 1080p, 1440p, or 4K stream on YTDL, our backend pipes the video stream and the highest-bitrate M4A audio stream through FFmpeg (-c copy) to remux them into a single fragmented MP4 file in real time without re-encoding.",
      },
      {
        question: "Should I download MP4 or WebM?",
        answer:
          "MP4 (encoded with H.264/AVC video and AAC audio) is recommended for universal compatibility with Apple devices (QuickTime, iOS Photos), Windows Media Player, and video editing software. WebM (encoded with VP9 or AV1) is frequently used for 1440p and 4K streams and plays smoothly in Chrome, Firefox, Edge, and VLC Media Player.",
      },
      {
        question: "How does the TikTok Video Downloader save videos without a watermark?",
        answer:
          "Public TikTok video manifests contain both watermarked download streams and clean H.264/HEVC playback streams (play_addr). Our TikTok downloader selects the clean playback stream so the saved MP4 has no overlaid watermark.",
      },
    ],
  },
  {
    category: "Audio Extraction & MP3 Conversion",
    items: [
      {
        question: "What is the difference between the MP3 option and M4A/WebM audio?",
        answer:
          "M4A (AAC) and WebM (Opus) are the exact native audio streams hosted by the video platform, copied directly with zero generation loss. The MP3 Audio (192kbps) option transcodes the best available source audio stream on the fly using FFmpeg's libmp3lame encoder for devices that strictly require .mp3 files.",
      },
      {
        question: "Why doesn't YTDL claim 320kbps lossless audio from YouTube?",
        answer:
          "Because YouTube's public audio streams are encoded at approximately 128kbps AAC and 160kbps Opus. Re-encoding a 160kbps stream to 320kbps only doubles the file size without adding audio detail. Our 192kbps LAME MP3 option and native M4A/Opus options preserve the full fidelity of the original stream honestly.",
      },
    ],
  },
  {
    category: "Privacy, Security & Copyright",
    items: [
      {
        question: "Does YTDL store copies of downloaded video or audio files?",
        answer:
          "No. Media streams are piped directly from the upstream source through FFmpeg into your HTTP response stream and are never permanently saved to our server disks. Temporary metadata JSON files cached in /tmp expire automatically after 20 minutes.",
      },
      {
        question: "Can I download private, members-only, or DRM-protected content?",
        answer:
          "No. YTDL strictly supports publicly accessible videos and does not bypass login gates, paywalls, age restrictions requiring authentication, or encrypted DRM streams.",
      },
      {
        question: "What are the copyright and fair-use guidelines for using YTDL?",
        answer:
          "YTDL is designed for personal offline viewing, archiving your own content, downloading Creative Commons or public-domain works, and lawful educational or fair-use research. Always respect the intellectual property rights of content creators.",
      },
    ],
  },
];

const allFaqs: FAQEntry[] = faqCategories.flatMap((group) => group.items);

export default function FAQPage() {
  return (
    <div className="flex flex-col min-h-screen bg-white text-slate-900">
      <StructuredData
        type="page"
        toolName="Frequently Asked Questions"
        toolDescription="Technical answers about downloading YouTube and TikTok videos, MP3 audio conversion, formats, privacy, and fair use."
        canonicalPath="/faq"
        breadcrumbs={[
          { name: "Home", item: siteConfig.url },
          { name: "Frequently Asked Questions", item: `${siteConfig.url}/faq` },
        ]}
        faqs={allFaqs}
      />

      <div className="bg-slate-50 border-b border-slate-200/70">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Frequently Asked Questions", href: "/faq" },
          ]}
        />
      </div>

      <section className="py-12 sm:py-16 px-4">
        <div className="max-w-4xl mx-auto">
          <header className="mb-10 border-b border-slate-200 pb-8">
            <span className="text-xs font-bold uppercase tracking-wider text-red-700 bg-red-50 border border-red-100 rounded-full px-3 py-1">
              Knowledge Base &amp; Help Center
            </span>
            <h1 className="mt-4 text-3xl sm:text-4xl md:text-5xl font-black text-slate-900 tracking-tight">
              Frequently Asked Questions (FAQ)
            </h1>
            <p className="mt-4 text-base sm:text-lg text-slate-600 leading-relaxed">
              Clear, accurate answers about how YTDL extracts video and audio streams, which formats work best on your device, and how we protect user privacy. Explore our{" "}
              <Link href="/how-to-download-videos" className="text-red-600 font-semibold hover:underline">
                How to Download Videos Guide
              </Link>
              ,{" "}
              <Link href="/mp4-vs-webm-video-formats" className="text-red-600 font-semibold hover:underline">
                MP4 vs WebM Resolution Guide
              </Link>
              , and{" "}
              <Link href="/mp3-vs-m4a-audio-guide" className="text-red-600 font-semibold hover:underline">
                MP3 vs M4A Audio Guide
              </Link>{" "}
              for deeper format specifications.
            </p>
          </header>

          <div className="space-y-12">
            {faqCategories.map((group) => (
              <div key={group.category} className="space-y-4">
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                  {group.category}
                </h2>
                <div className="space-y-3">
                  {group.items.map((faq) => (
                    <details
                      key={faq.question}
                      open
                      className="group border border-slate-200 rounded-xl bg-slate-50/60 overflow-hidden"
                    >
                      <summary className="w-full flex items-center justify-between px-5 py-4 text-left font-bold text-slate-900 hover:bg-slate-100/80 transition cursor-pointer list-none">
                        <span className="text-sm sm:text-base pr-3">{faq.question}</span>
                        <span
                          className="text-slate-400 transition-transform text-lg shrink-0 group-open:rotate-180"
                          aria-hidden="true"
                        >
                          ▾
                        </span>
                      </summary>
                      <div className="px-5 pb-4 pt-2 text-xs sm:text-sm text-slate-600 leading-relaxed bg-white border-t border-slate-200/80">
                        {faq.answer}
                      </div>
                    </details>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-12 p-6 sm:p-8 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Still have a technical question or bug report?
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Reach out to our support team with the URL and browser you are testing.
              </p>
            </div>
            <Link
              href="/contact"
              className="px-5 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-bold hover:bg-slate-800 transition shrink-0"
            >
              Contact Support
            </Link>
          </div>
        </div>
      </section>

      <RelatedTools currentPath="/faq" />
    </div>
  );
}


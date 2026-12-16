import { Metadata } from "next";
import Link from "next/link";
import Downloader from "@/components/Downloader";
import StructuredData, { type FAQEntry } from "@/components/StructuredData";
import FAQSection from "@/components/FAQSection";
import RelatedTools from "@/components/RelatedTools";
import { buildPageMetadata, siteConfig } from "@/lib/seo-config";

export const metadata: Metadata = {
  ...buildPageMetadata({
    title: siteConfig.defaultTitle,
    absoluteTitle: true,
    description: siteConfig.description,
    path: "/",
    ogTitle: "YouTube Video Downloader - Save 4K & 1080p MP4 Online",
    twitterTitle: "YouTube Video Downloader - Free 4K & 1080p MP4",
  }),
  verification: {
    google:
      process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION ||
      "D-l73dZ-IJmdAweS7qINB44VYJimMYAtO8ZUg9K7C9U",
  },
};

const homeFaqs: FAQEntry[] = [
  {
    question: "How does YTDL download 1080p and 4K YouTube videos with sound?",
    answer:
      "YouTube stores high-definition video (720p, 1080p, 1440p, and 4K) and audio as separate adaptive streams (DASH). When you request an HD download, our backend fetches the highest-quality video stream and the original M4A audio stream simultaneously, then uses FFmpeg to remux them into a single standard MP4 container on the fly without re-encoding or quality loss.",
  },
  {
    question: "Is it free to download YouTube videos with YTDL?",
    answer:
      "Yes. YTDL is completely free with no account registration, subscription tiers, or daily download caps. All video and audio streams are processed directly through your web browser.",
  },
  {
    question: "What is the difference between MP4 and WebM downloads?",
    answer:
      "MP4 (using the H.264 video codec and AAC audio) offers universal hardware compatibility across iPhone, iPad, macOS QuickTime, Windows Media Player, Android, and Smart TVs. WebM (using VP9 or AV1 codecs with Opus audio) is used by YouTube for 1440p and 4K streams and plays natively in modern browsers like Chrome, Firefox, Edge, and VLC Media Player.",
  },
  {
    question: "Can I download private, members-only, or age-restricted videos?",
    answer:
      "No. YTDL only accesses publicly available video streams that do not require account authentication or bypass digital rights management (DRM).",
  },
  {
    question: "Do I need to install any software or browser extensions?",
    answer:
      "No software, desktop applications, or browser extensions are required. You only need a standard web browser such as Chrome, Safari, Firefox, or Edge on desktop or mobile.",
  },
  {
    question: "Is downloading YouTube videos legal?",
    answer:
      "Downloading videos is intended for personal offline viewing, archiving your own uploads, public-domain or Creative Commons media, and permitted educational or fair-use commentary. Content creators retain copyright over their work; do not redistribute or monetize copyrighted videos without permission.",
  },
];

const homeHowToSteps = [
  {
    name: "Copy the Public YouTube URL",
    text: "Open YouTube in your browser or mobile app, locate the public video you want to save offline, and copy the link from the address bar or Share menu.",
  },
  {
    name: "Paste the URL into the Downloader",
    text: "Paste the copied YouTube link into the input field at the top of YTDL and click Download Now to inspect available video and audio streams.",
  },
  {
    name: "Select Resolution and Save",
    text: "Choose your preferred video quality (such as 4K, 1080p Full HD, or 720p MP4) or switch to the Audio tab for MP3/M4A, then click Download to stream the file to your device.",
  },
];

export default function HomePage() {
  return (
    <div className="flex flex-col min-h-screen">
      <StructuredData
        type="homepage"
        toolName="YouTube Video Downloader"
        toolDescription={siteConfig.description}
        canonicalPath="/"
        faqs={homeFaqs}
        howToTitle="How to Download YouTube Videos in HD MP4 or MP3"
        howToDescription="Three-step process to download public YouTube videos and audio streams directly in your browser."
        howToSteps={homeHowToSteps}
      />

      <Downloader
        platform="youtube"
        initialKind="video"
        title="YouTube Video Downloader"
        badge="Free Online Tool • 4K, 1080p, MP4 & MP3"
        description="Download public YouTube videos in 4K, 1080p Full HD, or 720p MP4 with synchronized audio. Instant browser streaming with no software installation."
      />

      {/* Section 1: How the Tool Works & Step-by-Step Usage */}
      <section
        id="how-it-works"
        aria-labelledby="how-it-works-heading"
        className="py-14 sm:py-16 bg-white px-4 border-b border-slate-200"
      >
        <div className="max-w-5xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-10">
            <span className="text-xs font-bold uppercase tracking-wider text-red-700 bg-red-50 border border-red-100 rounded-full px-3 py-1">
              Quick Start Workflow
            </span>
            <h2
              id="how-it-works-heading"
              className="mt-3 text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight"
            >
              How to Download YouTube Videos in 3 Steps
            </h2>
            <p className="mt-3 text-slate-600 text-sm sm:text-base">
              YTDL extracts public stream manifests in real time and remuxes video and audio directly to your browser download manager.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {homeHowToSteps.map((step, index) => (
              <div
                key={step.name}
                className="p-6 rounded-2xl border border-slate-200 bg-slate-50/70"
              >
                <div className="w-9 h-9 rounded-xl bg-slate-900 text-white font-bold text-sm flex items-center justify-center mb-4">
                  0{index + 1}
                </div>
                <h3 className="font-bold text-slate-900 text-base mb-2">
                  {step.name}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {step.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 2: Supported Formats & Codec Matrix */}
      <section
        id="formats"
        aria-labelledby="formats-heading"
        className="py-14 sm:py-16 bg-slate-50 px-4 border-b border-slate-200"
      >
        <div className="max-w-5xl mx-auto space-y-12">
          <div>
            <div className="text-center max-w-3xl mx-auto mb-8">
              <span className="text-xs font-bold uppercase tracking-wider text-red-700 bg-red-50 border border-red-100 rounded-full px-3 py-1">
                Format &amp; Codec Reference
              </span>
              <h2
                id="formats-heading"
                className="mt-3 text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight"
              >
                MP4 vs. WebM vs. Audio: Choosing the Right Format
              </h2>
              <p className="mt-3 text-slate-600 text-sm sm:text-base">
                Different devices and editing workflows require specific containers and codecs. Use this comparison table to pick the best stream for your needs, or explore our{" "}
                <Link href="/mp4-vs-webm-video-formats" className="text-red-700 font-semibold underline-offset-2 hover:underline">
                  MP4 vs WebM &amp; Video Resolutions Guide
                </Link>{" "}
                and{" "}
                <Link href="/mp3-vs-m4a-audio-guide" className="text-red-700 font-semibold underline-offset-2 hover:underline">
                  MP3 vs M4A Audio Bitrate Guide
                </Link>
                .
              </p>
            </div>

            <div className="overflow-x-auto border border-slate-200 rounded-2xl bg-white shadow-xs">
              <table className="w-full text-left text-sm text-slate-600">
                <thead className="bg-slate-100 text-xs uppercase font-bold text-slate-800 border-b border-slate-200">
                  <tr>
                    <th scope="col" className="px-5 py-4">Container Format</th>
                    <th scope="col" className="px-5 py-4">Video &amp; Audio Codecs</th>
                    <th scope="col" className="px-5 py-4">Typical Resolutions</th>
                    <th scope="col" className="px-5 py-4">Best Use Case</th>
                    <th scope="col" className="px-5 py-4">Hardware Compatibility</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  <tr>
                    <td className="px-5 py-4 font-bold text-slate-900">MP4 (Standard)</td>
                    <td className="px-5 py-4">H.264 (AVC1) + AAC</td>
                    <td className="px-5 py-4">1080p, 720p, 480p, 360p</td>
                    <td className="px-5 py-4">iPhone, iPad, Mac, Windows, Video Editors (Premiere, CapCut)</td>
                    <td className="px-5 py-4 text-emerald-700 font-semibold">Universal</td>
                  </tr>
                  <tr>
                    <td className="px-5 py-4 font-bold text-slate-900">MP4 / WebM (Ultra HD)</td>
                    <td className="px-5 py-4">VP9 / AV1 + AAC or Opus</td>
                    <td className="px-5 py-4">4K (2160p), 2K (1440p)</td>
                    <td className="px-5 py-4">4K Displays, Desktop Browsers, VLC, Modern Android Devices</td>
                    <td className="px-5 py-4 text-slate-700 font-medium">Modern Decoders</td>
                  </tr>
                  <tr>
                    <td className="px-5 py-4 font-bold text-slate-900">MP3 (Transcoded Audio)</td>
                    <td className="px-5 py-4">MPEG-1 Audio Layer III (192kbps)</td>
                    <td className="px-5 py-4">Audio-Only</td>
                    <td className="px-5 py-4">Car Stereos, MP3 Players, Podcasts, Offline Music</td>
                    <td className="px-5 py-4 text-emerald-700 font-semibold">Universal</td>
                  </tr>
                  <tr>
                    <td className="px-5 py-4 font-bold text-slate-900">M4A / WebM (Native Audio)</td>
                    <td className="px-5 py-4">AAC-LC / Opus (Original Stream)</td>
                    <td className="px-5 py-4">Audio-Only</td>
                    <td className="px-5 py-4">Zero-Generation-Loss Audio Archiving, Apple Music, Android</td>
                    <td className="px-5 py-4 text-slate-700 font-medium">All Smartphones &amp; PCs</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Available Video Qualities */}
          <div>
            <h3 className="text-xl font-bold text-slate-900 mb-4">
              Available Video Resolutions &amp; When to Use Them
            </h3>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-5 rounded-xl bg-white border border-slate-200">
                <div className="text-xs font-bold text-red-600 uppercase">Ultra HD</div>
                <div className="font-bold text-slate-900 text-lg mt-0.5">4K (2160p) &amp; 1440p</div>
                <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                  Ideal for large desktop monitors, smart TVs, and archival footage where maximum pixel detail is required.
                </p>
              </div>
              <div className="p-5 rounded-xl bg-white border border-slate-200">
                <div className="text-xs font-bold text-red-600 uppercase">Full HD (Most Popular)</div>
                <div className="font-bold text-slate-900 text-lg mt-0.5">1080p (1920×1080)</div>
                <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                  Balances sharp visual clarity with manageable file sizes for laptops, tablets, and smartphones.
                </p>
              </div>
              <div className="p-5 rounded-xl bg-white border border-slate-200">
                <div className="text-xs font-bold text-red-600 uppercase">Standard HD</div>
                <div className="font-bold text-slate-900 text-lg mt-0.5">720p (1280×720)</div>
                <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                  Fast download times and compact storage footprint for mobile viewing and educational lectures.
                </p>
              </div>
              <div className="p-5 rounded-xl bg-white border border-slate-200">
                <div className="text-xs font-bold text-red-600 uppercase">Data Saver</div>
                <div className="font-bold text-slate-900 text-lg mt-0.5">480p, 360p &amp; 240p</div>
                <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                  Minimizes bandwidth consumption on metered cellular connections or older hardware.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: Technical Architecture, Device Compatibility & Troubleshooting */}
      <section
        id="features"
        aria-labelledby="architecture-heading"
        className="py-14 sm:py-16 bg-white px-4"
      >
        <div className="max-w-5xl mx-auto space-y-12">
          <div className="grid md:grid-cols-3 gap-6">
            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200">
              <h2
                id="architecture-heading"
                className="font-bold text-slate-900 text-lg mb-2"
              >
                Lossless FFmpeg Remuxing
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Instead of re-encoding video frames (which degrades visual quality and wastes time), YTDL copies the original video and M4A audio packets into a fragmented MP4 stream on the fly.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200">
              <h2 className="font-bold text-slate-900 text-lg mb-2">
                Cross-Platform Browser Support
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Tested on Windows, macOS, Linux, Android Chrome, and iOS/iPadOS Safari (iOS 13+ saves directly to the native Apple Files app and Share sheet).
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200">
              <h2 className="font-bold text-slate-900 text-lg mb-2">
                Specialized Media Tools
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Need vertical clips or cover art? Switch to our{" "}
                <Link href="/youtube-shorts-downloader" className="text-red-600 font-semibold hover:underline">
                  YouTube Shorts Downloader
                </Link>
                ,{" "}
                <Link href="/tiktok-video-downloader" className="text-red-600 font-semibold hover:underline">
                  TikTok Video Downloader
                </Link>
                ,{" "}
                <Link href="/youtube-to-mp3" className="text-red-600 font-semibold hover:underline">
                  YouTube to MP3 Converter
                </Link>
                , or{" "}
                <Link href="/youtube-thumbnail-downloader" className="text-red-600 font-semibold hover:underline">
                  Thumbnail Grabber
                </Link>
                .
              </p>
            </div>
          </div>

          {/* Troubleshooting, Privacy & Copyright Box */}
          <div className="grid md:grid-cols-2 gap-6">
            <div className="border border-slate-200 rounded-2xl p-6 sm:p-7 bg-slate-50/70">
              <h2 className="text-xl font-bold text-slate-900 mb-3">
                Troubleshooting Common YouTube Download Issues
              </h2>
              <ul className="space-y-2.5 text-sm text-slate-600 leading-relaxed list-disc pl-5">
                <li>
                  <strong>&ldquo;Please enter a valid YouTube video URL&rdquo;:</strong> Copy a direct video address (<code className="text-xs bg-slate-200/70 px-1.5 py-0.5 rounded">youtube.com/watch?v=...</code>, <code className="text-xs bg-slate-200/70 px-1.5 py-0.5 rounded">youtu.be/...</code>, or <code className="text-xs bg-slate-200/70 px-1.5 py-0.5 rounded">youtube.com/shorts/...</code>) rather than a channel profile or search page.
                </li>
                <li>
                  <strong>Private, age-gated, or live broadcasts:</strong> Only finished public uploads can be inspected. Members-only streams, login-gated videos, and active live broadcasts are not accessible.
                </li>
                <li>
                  <strong>4K or 1080p stream not listed:</strong> Available resolutions depend on the creator&apos;s master upload. Check our{" "}
                  <Link href="/how-to-download-videos" className="text-red-700 font-semibold underline-offset-2 hover:underline">
                    4K &amp; mobile video downloading guide
                  </Link>{" "}
                  or browse all{" "}
                  <Link href="/tutorials" className="text-red-700 font-semibold underline-offset-2 hover:underline">
                    step-by-step download tutorials
                  </Link>
                  .
                </li>
              </ul>
            </div>

            <div className="border border-slate-200 rounded-2xl p-6 sm:p-7 bg-slate-50/70 space-y-4">
              <div>
                <h2 className="text-xl font-bold text-slate-900 mb-2">
                  Stateless Privacy &amp; Zero File Storage
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  No sign-up or personal data is required. Stream bytes pipe directly through FFmpeg to your browser download manager without permanent disk archiving, and your download history remains solely inside your own browser&apos;s <code className="text-xs bg-slate-200/70 px-1.5 py-0.5 rounded">localStorage</code>. See our{" "}
                  <Link href="/privacy" className="text-red-700 font-semibold underline-offset-2 hover:underline">
                    Privacy Policy
                  </Link>
                  .
                </p>
              </div>
              <div className="pt-3 border-t border-slate-200">
                <h3 className="text-base font-bold text-slate-900 mb-1.5">
                  Copyright &amp; Responsible Offline Use
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Use this tool strictly for personal offline viewing, backing up your own YouTube channel uploads, Creative Commons or public-domain footage, and permitted fair-use research. Review our{" "}
                  <Link href="/terms" className="text-red-700 font-semibold underline-offset-2 hover:underline">
                    Terms of Service
                  </Link>{" "}
                  before downloading.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <FAQSection
        faqs={homeFaqs}
        title="YouTube Video Downloader — Frequently Asked Questions"
        subtitle="Answers to common questions about HD stream remuxing, video codecs, browser compatibility, and copyright."
      />

      <RelatedTools currentPath="/" />
    </div>
  );
}

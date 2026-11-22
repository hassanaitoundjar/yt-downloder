import { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/Breadcrumbs";
import StructuredData, { type FAQEntry } from "@/components/StructuredData";
import FAQSection from "@/components/FAQSection";
import RelatedTools from "@/components/RelatedTools";
import { siteConfig } from "@/lib/seo-config";

export const metadata: Metadata = {
  title: "How to Download YouTube & TikTok Videos on PC, Mac, iPhone & Android",
  description:
    "Step-by-step guide on how to download public YouTube videos, YouTube Shorts, TikTok videos, MP3 audio tracks, and HD thumbnails on Windows, macOS, iOS, and Android.",
  alternates: {
    canonical: "/how-to-download-videos",
  },
  openGraph: {
    title: "How to Download YouTube & TikTok Videos on Desktop & Mobile",
    description:
      "Complete instructions for saving MP4 videos, vertical Shorts, TikTok clips, and MP3 audio tracks across every operating system.",
    url: `${siteConfig.url}/how-to-download-videos`,
    type: "article",
  },
  twitter: {
    card: "summary_large_image",
    title: "How to Download YouTube & TikTok Videos (Desktop & Mobile Guide)",
    description:
      "Learn how to choose between MP4 and WebM, save vertical Shorts, and transfer downloaded videos to iPhone and Android.",
  },
};

const guideFaqs: FAQEntry[] = [
  {
    question: "Where do downloaded videos go on an iPhone or iPad?",
    answer:
      "In iOS and iPadOS Safari, downloaded MP4 and MP3 files are stored in the native Apple Files app under the Downloads folder. To move a video to your Photos Camera Roll, tap the blue download arrow in Safari's address bar, open the video, tap the Share button, and tap Save Video.",
  },
  {
    question: "Why does 1080p or 4K video take a few seconds before starting?",
    answer:
      "For resolutions above 360p, YouTube stores video and audio as separate streams. YTDL pipes both streams through FFmpeg in real time to remux them into a single fragmented MP4 file so your video plays with full stereo audio.",
  },
  {
    question: "Which video codec should I pick for video editing software?",
    answer:
      "If you import footage into Adobe Premiere Pro, Final Cut Pro, DaVinci Resolve, or CapCut, always choose an MP4 stream encoded with H.264 (AVC1) and AAC audio (typically up to 1080p). Some editors do not natively decode WebM (VP9/AV1) without transcoding.",
  },
];

const guideHowToSteps = [
  {
    name: "Copy the Public Video URL",
    text: "Navigate to the public YouTube video, YouTube Short, or TikTok post in your browser or mobile app and copy its shareable URL.",
  },
  {
    name: "Open the Matching YTDL Tool",
    text: "Paste the URL into the YouTube Video Downloader, Shorts Downloader, YouTube to MP3 Converter, Thumbnail Grabber, or TikTok Video Downloader.",
  },
  {
    name: "Fetch Streams and Select Your Format",
    text: "Click Download Now to inspect all available video resolutions (4K, 1080p, 720p) and audio tracks (192kbps MP3, M4A, Opus), then click Download on your preferred stream.",
  },
];

export default function HowToDownloadVideosPage() {
  return (
    <div className="flex flex-col min-h-screen bg-white text-slate-900">
      <StructuredData
        type="guide"
        toolName="How to Download Videos Guide"
        toolDescription="Complete educational guide for downloading public YouTube and TikTok videos, audio tracks, and thumbnails across desktop and mobile devices."
        canonicalPath="/how-to-download-videos"
        breadcrumbs={[
          { name: "Home", item: siteConfig.url },
          {
            name: "How to Download Videos",
            item: `${siteConfig.url}/how-to-download-videos`,
          },
        ]}
        faqs={guideFaqs}
        howToTitle="How to Download Public YouTube and TikTok Videos Online"
        howToDescription="Step-by-step instructions for saving MP4 video and MP3 audio streams in any modern browser."
        howToSteps={guideHowToSteps}
      />

      <div className="bg-slate-50 border-b border-slate-200/70">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "How to Download Videos", href: "/how-to-download-videos" },
          ]}
        />
      </div>

      <article className="py-12 sm:py-16 px-4">
        <div className="max-w-4xl mx-auto space-y-12">
          <header className="border-b border-slate-200 pb-8">
            <span className="text-xs font-bold uppercase tracking-wider text-red-700 bg-red-50 border border-red-100 rounded-full px-3 py-1">
              User Guide &amp; Technical Reference
            </span>
            <h1 className="mt-4 text-3xl sm:text-4xl md:text-5xl font-black text-slate-900 tracking-tight leading-tight">
              How to Download YouTube &amp; TikTok Videos on Desktop and Mobile
            </h1>
            <p className="mt-4 text-base sm:text-lg text-slate-600 leading-relaxed">
              This guide walks through downloading public video streams, vertical Shorts, watermark-free TikTok clips, MP3 audio tracks, and full-resolution thumbnails across Windows, macOS, Linux, iPhone/iPad, and Android without installing browser extensions.
            </p>
          </header>

          {/* Section 1: Choosing the Right Tool */}
          <section aria-labelledby="select-tool-heading" className="space-y-4">
            <h2
              id="select-tool-heading"
              className="text-2xl font-bold text-slate-900 tracking-tight"
            >
              1. Choose the Right Downloader for Your Media Type
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Each tool on YTDL is pre-configured for a specific media workflow:
            </p>
            <div className="grid sm:grid-cols-2 gap-4 pt-2">
              <div className="p-5 rounded-xl border border-slate-200 bg-slate-50">
                <h3 className="font-bold text-slate-900 text-base mb-1">
                  <Link href="/" className="text-red-600 hover:underline">
                    YouTube Video Downloader
                  </Link>
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  For standard 16:9 YouTube videos in 4K (2160p), 1440p, 1080p, 720p, 480p, and 360p MP4 or WebM.
                </p>
              </div>
              <div className="p-5 rounded-xl border border-slate-200 bg-slate-50">
                <h3 className="font-bold text-slate-900 text-base mb-1">
                  <Link href="/youtube-shorts-downloader" className="text-red-600 hover:underline">
                    YouTube Shorts Downloader
                  </Link>
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  For vertical 9:16 YouTube Shorts (<code className="text-xs bg-white px-1 py-0.5 rounded">youtube.com/shorts/...</code>) in 1080×1920 Full HD MP4.
                </p>
              </div>
              <div className="p-5 rounded-xl border border-slate-200 bg-slate-50">
                <h3 className="font-bold text-slate-900 text-base mb-1">
                  <Link href="/tiktok-video-downloader" className="text-red-600 hover:underline">
                    TikTok Video Downloader
                  </Link>
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  For public TikTok videos (<code className="text-xs bg-white px-1 py-0.5 rounded">tiktok.com</code>, <code className="text-xs bg-white px-1 py-0.5 rounded">vm.tiktok.com</code>) in HD MP4 without watermarks.
                </p>
              </div>
              <div className="p-5 rounded-xl border border-slate-200 bg-slate-50">
                <h3 className="font-bold text-slate-900 text-base mb-1">
                  <Link href="/youtube-to-mp3" className="text-red-600 hover:underline">
                    YouTube to MP3 Converter
                  </Link>{" "}
                  &amp;{" "}
                  <Link href="/youtube-thumbnail-downloader" className="text-red-600 hover:underline">
                    Thumbnail Grabber
                  </Link>
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  For 192kbps LAME MP3 / native M4A audio extraction or instant 1920×1080 <code className="text-xs bg-white px-1 py-0.5 rounded">maxresdefault.jpg</code> cover images.
                </p>
              </div>
            </div>
          </section>

          {/* Section 2: Platform-Specific Instructions */}
          <section aria-labelledby="os-instructions-heading" className="space-y-6">
            <h2
              id="os-instructions-heading"
              className="text-2xl font-bold text-slate-900 tracking-tight"
            >
              2. Step-by-Step Instructions by Operating System
            </h2>

            <div className="space-y-4">
              <div className="p-6 rounded-2xl border border-slate-200 bg-white">
                <h3 className="text-lg font-bold text-slate-900 mb-2">
                  Windows, macOS &amp; Linux (Chrome, Firefox, Edge, Safari)
                </h3>
                <ol className="list-decimal pl-5 space-y-2 text-sm text-slate-600 leading-relaxed">
                  <li>Open the public YouTube or TikTok video in a browser tab and copy the full URL from the address bar (<kbd className="px-1.5 py-0.5 text-xs bg-slate-100 border border-slate-300 rounded">Ctrl+C</kbd> or <kbd className="px-1.5 py-0.5 text-xs bg-slate-100 border border-slate-300 rounded">Cmd+C</kbd>).</li>
                  <li>Paste the link into YTDL and click <strong>Download Now</strong>.</li>
                  <li>Review the available video resolutions or switch to the <strong>Audio &amp; MP3</strong> tab.</li>
                  <li>Click the <strong>Download</strong> button next to your chosen quality. The stream progress bar will reach 100% and save the file to your system&apos;s <code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded">Downloads</code> directory.</li>
                </ol>
              </div>

              <div className="p-6 rounded-2xl border border-slate-200 bg-white">
                <h3 className="text-lg font-bold text-slate-900 mb-2">
                  iPhone &amp; iPad (iOS / iPadOS 13+ Safari)
                </h3>
                <ol className="list-decimal pl-5 space-y-2 text-sm text-slate-600 leading-relaxed">
                  <li>In the YouTube or TikTok app, tap <strong>Share → Copy Link</strong>.</li>
                  <li>Open Safari, visit YTDL, and tap the <strong>Paste</strong> button inside the URL input field.</li>
                  <li>Tap <strong>Download Now</strong>, then select an <strong>MP4</strong> video resolution (H.264 MP4 plays natively on all Apple devices) or <strong>MP3 / M4A</strong> audio.</li>
                  <li>When prompted by Safari, confirm the download. Once complete, open the <strong>Files</strong> app (<em>On My iPhone → Downloads</em>) to view the file, or tap <strong>Share → Save Video</strong> to add it to your Photos library.</li>
                </ol>
              </div>

              <div className="p-6 rounded-2xl border border-slate-200 bg-white">
                <h3 className="text-lg font-bold text-slate-900 mb-2">
                  Android Smartphones &amp; Tablets (Chrome, Firefox, Samsung Internet)
                </h3>
                <ol className="list-decimal pl-5 space-y-2 text-sm text-slate-600 leading-relaxed">
                  <li>Tap <strong>Share → Copy link</strong> on any public video in the YouTube or TikTok app.</li>
                  <li>Paste the URL into YTDL in your mobile browser and tap <strong>Download Now</strong>.</li>
                  <li>Tap your desired MP4 or MP3 stream. The file saves directly to your phone&apos;s <code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded">Download</code> folder and is immediately accessible in your Gallery or Files app.</li>
                </ol>
              </div>
            </div>
          </section>

          {/* Section 3: Technical Architecture */}
          <section aria-labelledby="pipeline-heading" className="space-y-4">
            <h2
              id="pipeline-heading"
              className="text-2xl font-bold text-slate-900 tracking-tight"
            >
              3. How YTDL&apos;s Streaming &amp; Remuxing Engine Works
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Modern video platforms use Dynamic Adaptive Streaming over HTTP (DASH), separating high-definition video tracks (720p, 1080p, 1440p, 4K) from audio tracks. If you download a raw 1080p DASH video stream directly, it will be silent.
            </p>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              YTDL solves this without forcing you to wait for slow server-side video re-encoding:
            </p>
            <ul className="list-disc pl-5 space-y-2 text-sm text-slate-600 leading-relaxed">
              <li><strong>Metadata Inspection &amp; Caching:</strong> When you click Download Now, YTDL runs <code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded">yt-dlp --dump-json</code> to inspect all available video and audio streams and caches the manifest for 20 minutes so the download step starts without a second network lookup.</li>
              <li><strong>Lossless Container Remuxing:</strong> When you select a video format that lacks embedded audio, our download endpoint pipes the video stream and the highest-bitrate M4A audio stream through <code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded">ffmpeg -c copy -movflags frag_keyframe+empty_moov+default_base_moof -f mp4</code>. This copies the exact compressed video and audio packets into a standard MP4 file on the fly.</li>
              <li><strong>Have more questions?</strong> Visit our comprehensive{" "}
                <Link href="/faq" className="text-red-600 font-semibold hover:underline">
                  Frequently Asked Questions (FAQ)
                </Link>{" "}
                or learn more{" "}
                <Link href="/about" className="text-red-600 font-semibold hover:underline">
                  About YTDL
                </Link>
                .
              </li>
            </ul>
          </section>
        </div>
      </article>

      <FAQSection
        faqs={guideFaqs}
        title="Video Downloading Guide — Common Questions"
        subtitle="Quick answers on mobile file locations, remuxing speed, and editor compatibility."
      />

      <RelatedTools currentPath="/how-to-download-videos" />
    </div>
  );
}


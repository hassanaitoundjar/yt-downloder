import { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/Breadcrumbs";
import StructuredData, { type FAQEntry } from "@/components/StructuredData";
import FAQSection from "@/components/FAQSection";
import RelatedTools from "@/components/RelatedTools";
import { siteConfig } from "@/lib/seo-config";

export const metadata: Metadata = {
  title: "How to Download YouTube & TikTok Videos in 4K, on iPhone, Android & PC",
  description:
    "Step-by-step guide to downloading public YouTube videos in 4K (2160p) and 1080p, saving MP4 files on iPhone (iOS Safari) and Android, and downloading Shorts offline.",
  alternates: {
    canonical: "/how-to-download-videos",
  },
  openGraph: {
    title: "How to Download YouTube & TikTok Videos in 4K, on iPhone, Android & PC",
    description:
      "Practical instructions for saving 4K Ultra HD streams, moving downloaded MP4 videos to the iPhone Camera Roll, and downloading on Android and Desktop.",
    url: `${siteConfig.url}/how-to-download-videos`,
    type: "article",
  },
  twitter: {
    card: "summary_large_image",
    title: "How to Download YouTube & TikTok Videos (4K, iPhone & Android Guide)",
    description:
      "Learn how to save 4K YouTube videos, vertical Shorts, and TikTok clips on Windows, Mac, iOS Safari, and Android.",
  },
};

const guideFaqs: FAQEntry[] = [
  {
    question: "Where do downloaded videos go on an iPhone or iPad?",
    answer:
      "In iOS and iPadOS Safari, downloaded MP4 and MP3 files are saved to the native Apple Files app inside the Downloads folder. To move a video into your Photos Camera Roll, tap the download arrow icon in Safari's address bar, tap the completed MP4 file, tap the Share icon in the bottom-left corner, and select Save Video.",
  },
  {
    question: "How do I download a YouTube video in 4K (2160p) with sound?",
    answer:
      "Copy the URL of a video that was originally uploaded in 4K (3840×2160), paste it into the YouTube Video Downloader, and click Download Now. Select the 2160p option; YTDL automatically merges the 4K video stream with the highest-bitrate audio track so your saved file includes full stereo sound.",
  },
  {
    question: "Why does 1080p or 4K video take a few seconds before starting?",
    answer:
      "For resolutions above 360p, YouTube stores video and audio as separate DASH streams. YTDL pipes both streams through FFmpeg in real time to remux them into a single fragmented MP4 file so your video plays with full stereo audio without requiring a browser extension.",
  },
  {
    question: "Which video codec should I pick for video editing software?",
    answer:
      "If you import footage into Adobe Premiere Pro, Final Cut Pro, DaVinci Resolve, or CapCut, always choose an MP4 stream encoded with H.264 (avc1) and AAC audio (up to 1080p). See our MP4 vs WebM Format Guide for full NLE compatibility details.",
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
        toolDescription="Step-by-step educational guide for downloading public YouTube and TikTok videos in 4K, on iPhone (iOS Safari), Android, and Desktop."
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
              User Guide &amp; Cross-Device Workflows
            </span>
            <h1 className="mt-4 text-3xl sm:text-4xl md:text-5xl font-black text-slate-900 tracking-tight leading-tight">
              How to Download YouTube &amp; TikTok Videos in 4K, on iPhone, Android &amp; Desktop
            </h1>
            <p className="mt-4 text-base sm:text-lg text-slate-600 leading-relaxed">
              This tutorial covers the exact steps to download public YouTube videos in <strong>4K Ultra HD (2160p)</strong> and <strong>1080p Full HD</strong>, save vertical Shorts and watermark-free TikTok clips for offline viewing, and transfer downloaded MP4 and MP3 files on <strong>iPhone (iOS Safari)</strong>, <strong>Android</strong>, <strong>Windows</strong>, and <strong>macOS</strong>.
            </p>
            <nav aria-label="Guide sections" className="mt-6 flex flex-wrap gap-2 text-xs font-semibold">
              <a href="#iphone-ios" className="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-800 hover:bg-red-50 hover:text-red-700 transition">
                iPhone &amp; iPad (iOS)
              </a>
              <a href="#android" className="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-800 hover:bg-red-50 hover:text-red-700 transition">
                Android Phones
              </a>
              <a href="#4k-uhd" className="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-800 hover:bg-red-50 hover:text-red-700 transition">
                4K &amp; 1080p HD Downloads
              </a>
              <a href="#shorts-offline" className="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-800 hover:bg-red-50 hover:text-red-700 transition">
                Saving Shorts &amp; TikToks Offline
              </a>
              <a href="#desktop" className="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-800 hover:bg-red-50 hover:text-red-700 transition">
                Windows, Mac &amp; Linux
              </a>
            </nav>
          </header>

          {/* Section 1: Choosing the Right Tool */}
          <section aria-labelledby="select-tool-heading" className="space-y-4">
            <h2
              id="select-tool-heading"
              className="text-2xl font-bold text-slate-900 tracking-tight"
            >
              1. Pick the Right Tool for Your Media Workflow
            </h2>
            <div className="grid sm:grid-cols-2 gap-4 pt-2">
              <div className="p-5 rounded-xl border border-slate-200 bg-slate-50">
                <h3 className="font-bold text-slate-900 text-base mb-1">
                  <Link href="/" className="text-red-700 hover:underline">
                    YouTube Video Downloader
                  </Link>
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  For standard 16:9 YouTube videos in 4K (2160p), 1440p, 1080p, 720p, 480p, and 360p MP4 or WebM.
                </p>
              </div>
              <div className="p-5 rounded-xl border border-slate-200 bg-slate-50">
                <h3 className="font-bold text-slate-900 text-base mb-1">
                  <Link href="/youtube-shorts-downloader" className="text-red-700 hover:underline">
                    YouTube Shorts Downloader
                  </Link>
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  For vertical 9:16 YouTube Shorts (<code className="text-xs bg-white px-1 py-0.5 rounded">youtube.com/shorts/...</code>) in 1080×1920 Full HD MP4.
                </p>
              </div>
              <div className="p-5 rounded-xl border border-slate-200 bg-slate-50">
                <h3 className="font-bold text-slate-900 text-base mb-1">
                  <Link href="/tiktok-video-downloader" className="text-red-700 hover:underline">
                    TikTok Video Downloader
                  </Link>
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  For public TikTok videos (<code className="text-xs bg-white px-1 py-0.5 rounded">tiktok.com</code>, <code className="text-xs bg-white px-1 py-0.5 rounded">vm.tiktok.com</code>) in HD MP4 without watermarks.
                </p>
              </div>
              <div className="p-5 rounded-xl border border-slate-200 bg-slate-50">
                <h3 className="font-bold text-slate-900 text-base mb-1">
                  <Link href="/youtube-to-mp3" className="text-red-700 hover:underline">
                    YouTube to MP3 Converter
                  </Link>{" "}
                  &amp;{" "}
                  <Link href="/youtube-thumbnail-downloader" className="text-red-700 hover:underline">
                    Thumbnail Grabber
                  </Link>
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  For 192kbps LAME MP3 / native M4A audio extraction or instant <code className="text-xs bg-white px-1 py-0.5 rounded">maxresdefault.jpg</code> cover images.
                </p>
              </div>
            </div>
          </section>

          {/* Section 2: How to Download YouTube Videos on iPhone & iPad */}
          <section id="iphone-ios" aria-labelledby="iphone-heading" className="space-y-4 scroll-mt-20">
            <h2
              id="iphone-heading"
              className="text-2xl font-bold text-slate-900 tracking-tight"
            >
              2. How to Download YouTube Videos on iPhone &amp; iPad (iOS / iPadOS)
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Apple&apos;s iOS 13 and later include a built-in download manager inside <strong>Safari</strong>. To ensure your downloaded video plays natively in the iPhone Photos app and QuickTime, always choose an <strong>MP4 (1080p, 720p, or 360p)</strong> stream:
            </p>
            <div className="p-6 rounded-2xl border border-slate-200 bg-slate-50">
              <ol className="list-decimal pl-5 space-y-2.5 text-sm text-slate-700 leading-relaxed">
                <li>Open the YouTube or TikTok mobile app, tap <strong>Share</strong> below the video, and tap <strong>Copy Link</strong>.</li>
                <li>Open <strong>Safari</strong> on your iPhone or iPad, visit YTDL, and tap the <strong>Paste</strong> button inside the URL search box.</li>
                <li>Tap <strong>Download Now</strong> and select an <strong>MP4</strong> resolution (such as <code className="text-xs bg-white px-1.5 py-0.5 rounded">1080p MP4</code> or <code className="text-xs bg-white px-1.5 py-0.5 rounded">720p MP4</code>).</li>
                <li>When Safari displays the confirmation prompt (<em>Do you want to download &ldquo;...mp4&rdquo;?</em>), tap <strong>Download</strong>.</li>
                <li><strong>How to Move the Video to Your Camera Roll:</strong> Tap the blue download arrow icon in Safari&apos;s address bar → tap the finished MP4 video → tap the <strong>Share</strong> icon in the bottom-left corner → tap <strong>Save Video</strong>. The video is now in your iOS <strong>Photos</strong> app.</li>
              </ol>
            </div>
          </section>

          {/* Section 3: How to Download YouTube Videos on Android */}
          <section id="android" aria-labelledby="android-heading" className="space-y-4 scroll-mt-20">
            <h2
              id="android-heading"
              className="text-2xl font-bold text-slate-900 tracking-tight"
            >
              3. How to Download YouTube Videos on Android Smartphones &amp; Tablets
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Android natively supports both <strong>MP4 (H.264/AAC)</strong> and <strong>WebM (VP9/AV1/Opus)</strong> hardware decoding in Chrome, Firefox, and Samsung Internet:
            </p>
            <div className="p-6 rounded-2xl border border-slate-200 bg-slate-50">
              <ol className="list-decimal pl-5 space-y-2.5 text-sm text-slate-700 leading-relaxed">
                <li>Tap <strong>Share → Copy link</strong> on any public video or Short in the YouTube or TikTok Android app.</li>
                <li>Open Chrome or your preferred mobile browser, paste the link into YTDL, and tap <strong>Download Now</strong>.</li>
                <li>Tap your chosen video resolution (1080p, 720p, or 4K) or switch to <strong>Audio &amp; MP3</strong>.</li>
                <li>Once the progress bar reaches 100%, the file is saved directly to your phone&apos;s <code className="text-xs bg-white px-1.5 py-0.5 rounded">Internal Storage / Download</code> folder and appears automatically in <strong>Google Photos</strong> or your device <strong>Gallery</strong>.</li>
              </ol>
            </div>
          </section>

          {/* Section 4: How to Download YouTube Videos in 4K (2160p) & 1080p */}
          <section id="4k-uhd" aria-labelledby="4k-heading" className="space-y-4 scroll-mt-20">
            <h2
              id="4k-heading"
              className="text-2xl font-bold text-slate-900 tracking-tight"
            >
              4. How to Download YouTube Videos in 4K (2160p) &amp; 1440p Ultra HD
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Many online downloaders cap browser downloads at 720p because YouTube separates high-resolution video streams from audio streams. YTDL merges high-definition video and audio on the fly using server-side FFmpeg remuxing:
            </p>
            <ul className="list-disc pl-5 space-y-2 text-sm text-slate-600 leading-relaxed">
              <li><strong>Verify the Original Upload Resolution:</strong> A 4K (<code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded">2160p</code>) or 2K (<code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded">1440p</code>) download option will appear whenever the creator originally uploaded the video in 4K/2K.</li>
              <li><strong>Understand 4K Codecs (VP9 &amp; AV1):</strong> YouTube encodes 4K streams in VP9 or AV1. Read our{" "}
                <Link href="/mp4-vs-webm-video-formats" className="text-red-700 font-semibold hover:underline">
                  MP4 vs WebM &amp; Video Resolutions Guide
                </Link>{" "}
                to see which media players (such as VLC, IINA, or MPC-HC) and editors support 4K VP9/AV1 playback best.
              </li>
              <li><strong>Keep Your Browser Tab Open During Streaming:</strong> Because YTDL remuxes video and audio in real time as bytes stream to your browser, wait for the button progress indicator to reach 100% before closing the tab.</li>
            </ul>
          </section>

          {/* Section 5: Saving YouTube Shorts & TikTok Videos for Offline Viewing */}
          <section id="shorts-offline" aria-labelledby="shorts-offline-heading" className="space-y-4 scroll-mt-20">
            <h2
              id="shorts-offline-heading"
              className="text-2xl font-bold text-slate-900 tracking-tight"
            >
              5. How to Save YouTube Shorts &amp; TikTok Clips for Offline Viewing
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Short-form vertical videos use a <strong>9:16 portrait aspect ratio</strong> (<code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded">1080×1920</code> pixels for 1080p Full HD, or <code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded">720×1280</code> pixels for 720p HD).
            </p>
            <ul className="list-disc pl-5 space-y-2 text-sm text-slate-600 leading-relaxed">
              <li>
                For YouTube Shorts (<code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded">youtube.com/shorts/ID</code>), open our{" "}
                <Link href="/youtube-shorts-downloader" className="text-red-700 font-semibold hover:underline">
                  YouTube Shorts Downloader
                </Link>{" "}
                to save the 9:16 vertical MP4 with stereo audio.
              </li>
              <li>
                For TikTok posts (<code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded">tiktok.com/@user/video/ID</code> or <code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded">vm.tiktok.com/...</code>), use our{" "}
                <Link href="/tiktok-video-downloader" className="text-red-700 font-semibold hover:underline">
                  TikTok Video Downloader
                </Link>{" "}
                to extract the clean <code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded">play_addr</code> H.264 MP4 stream without the bouncing app watermark.
              </li>
            </ul>
          </section>

          {/* Section 6: Desktop Windows, macOS & Linux */}
          <section id="desktop" aria-labelledby="desktop-heading" className="space-y-4 scroll-mt-20">
            <h2
              id="desktop-heading"
              className="text-2xl font-bold text-slate-900 tracking-tight"
            >
              6. Downloading on Windows, macOS &amp; Linux Desktop Browsers
            </h2>
            <div className="p-6 rounded-2xl border border-slate-200 bg-white">
              <ol className="list-decimal pl-5 space-y-2 text-sm text-slate-600 leading-relaxed">
                <li>Open the public YouTube or TikTok video in Chrome, Firefox, Edge, or Safari and copy the full URL from the address bar (<kbd className="px-1.5 py-0.5 text-xs bg-slate-100 border border-slate-300 rounded">Ctrl+C</kbd> or <kbd className="px-1.5 py-0.5 text-xs bg-slate-100 border border-slate-300 rounded">Cmd+C</kbd>).</li>
                <li>Paste the link into YTDL and click <strong>Download Now</strong>.</li>
                <li>Select your desired video resolution or switch to the <strong>Audio &amp; MP3</strong> tab (see our{" "}
                  <Link href="/mp3-vs-m4a-audio-guide" className="text-red-700 font-semibold hover:underline">
                    MP3 vs M4A vs Opus Audio Quality Guide
                  </Link>{" "}
                  to compare audio formats).
                </li>
                <li>Click <strong>Download</strong>. Once the stream finishes, your browser saves the file directly to your computer&apos;s <code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded">Downloads</code> folder.</li>
              </ol>
            </div>
          </section>
        </div>
      </article>

      <FAQSection
        faqs={guideFaqs}
        title="Video Downloading Guide — Common Questions"
        subtitle="Quick answers on iOS Camera Roll saving, 4K DASH remuxing, and video editor codecs."
      />

      <RelatedTools currentPath="/how-to-download-videos" />
    </div>
  );
}

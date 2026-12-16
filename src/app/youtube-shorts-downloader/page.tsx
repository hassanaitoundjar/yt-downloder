import { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/Breadcrumbs";
import Downloader from "@/components/Downloader";
import StructuredData, { type FAQEntry } from "@/components/StructuredData";
import FAQSection from "@/components/FAQSection";
import RelatedTools from "@/components/RelatedTools";
import { buildPageMetadata, siteConfig } from "@/lib/seo-config";

export const metadata: Metadata = buildPageMetadata({
  title: "YouTube Shorts Downloader - HD 1080p MP4 Online",
  description:
    "Download public YouTube Shorts in 1080p (1080x1920) vertical MP4 with stereo audio and no added watermarks. Works on iPhone, Android, Mac, and PC.",
  path: "/youtube-shorts-downloader",
  ogTitle: "YouTube Shorts Downloader - Save HD 1080p Vertical MP4 Videos",
  ogDescription:
    "Download public YouTube Shorts in full HD 1080x1920 vertical MP4 format with synchronized audio. Free and browser-based.",
  twitterTitle: "YouTube Shorts Downloader - Free HD MP4 Download",
  twitterDescription:
    "Save vertical 9:16 YouTube Shorts in 1080p MP4 with audio directly in your browser.",
});

const shortsFaqs: FAQEntry[] = [
  {
    question: "How do I download YouTube Shorts on iPhone, Android, or PC?",
    answer:
      "Open the YouTube Shorts video, tap the Share button, and select Copy link. Paste the youtube.com/shorts/ link into the input box above, click Download Now, and choose your preferred vertical MP4 resolution (such as 1080p or 720p).",
  },
  {
    question: "Do downloaded YouTube Shorts include the original audio?",
    answer:
      "Yes. YTDL merges the vertical video stream with the highest-bitrate M4A audio stream using FFmpeg, so every downloaded Short plays with full stereo sound.",
  },
  {
    question: "Does YTDL add a watermark to downloaded YouTube Shorts?",
    answer:
      "No. YTDL extracts the raw video and audio streams directly from YouTube without superimposing any third-party logos, watermarks, or username overlays.",
  },
  {
    question: "Why is my YouTube Shorts video listed as 1080p or 720p when it is vertical?",
    answer:
      "Vertical 9:16 videos have a width of 1080 pixels and a height of 1920 pixels (Full HD), or 720×1280 pixels (HD). YTDL labels vertical videos by their standard shorthand resolution (1080p or 720p) while preserving the native 9:16 portrait aspect ratio.",
  },
  {
    question: "Can I extract just the audio or background music from a YouTube Short?",
    answer:
      "Yes. After pasting the Shorts URL and clicking Download Now, switch to the Audio & MP3 tab to download the audio track as a 192kbps MP3 or original M4A/Opus file.",
  },
];

const shortsHowToSteps = [
  {
    name: "Copy the YouTube Shorts Link",
    text: "While watching a Short in the YouTube mobile app or desktop browser, click Share and copy the youtube.com/shorts/ URL.",
  },
  {
    name: "Paste URL and Fetch Vertical Streams",
    text: "Paste the link into the Shorts Downloader field above and press Download Now to inspect available 9:16 MP4 resolutions.",
  },
  {
    name: "Download 1080p MP4 or Audio",
    text: "Select 1080p or 720p MP4 to save the vertical video with audio, or switch to the Audio tab to save the soundtrack as MP3.",
  },
];

export default function YouTubeShortsPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <StructuredData
        type="tool"
        toolName="YouTube Shorts Downloader"
        toolDescription="Download public YouTube Shorts videos in HD 1080p vertical MP4 format with synchronized audio."
        canonicalPath="/youtube-shorts-downloader"
        breadcrumbs={[
          { name: "Home", item: siteConfig.url },
          {
            name: "YouTube Shorts Downloader",
            item: `${siteConfig.url}/youtube-shorts-downloader`,
          },
        ]}
        faqs={shortsFaqs}
        howToTitle="How to Download YouTube Shorts to MP4"
        howToSteps={shortsHowToSteps}
      />

      <div className="bg-slate-50 border-b border-slate-200/70">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "YouTube Shorts Downloader", href: "/youtube-shorts-downloader" },
          ]}
        />
      </div>

      <Downloader
        platform="youtube"
        initialKind="video"
        title="YouTube Shorts Downloader"
        badge="Vertical 9:16 Video • HD 1080p MP4 • No Added Watermark"
        description="Download public YouTube Shorts in full HD 1080×1920 or 720×1280 MP4 format with synchronized stereo sound. Works in mobile and desktop browsers."
        placeholder="Paste YouTube Shorts link (e.g. https://www.youtube.com/shorts/...)..."
        chips={["Vertical 9:16 MP4", "1080p Full HD", "Original Stereo Audio", "MP3 Audio Extraction", "iPhone, Android & Desktop"]}
      />

      <section className="py-14 sm:py-16 bg-white px-4 border-b border-slate-200">
        <div className="max-w-5xl mx-auto space-y-12">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              How Our Vertical YouTube Shorts Downloader Works
            </h2>
            <p className="mt-4 text-slate-600 leading-relaxed text-sm sm:text-base">
              YouTube Shorts are encoded in a vertical 9:16 portrait aspect ratio (typically 1080×1920 pixels for Full HD or 720×1280 pixels for Standard HD) and served through the same adaptive streaming infrastructure as standard YouTube videos. Our downloader accepts both{" "}
              <code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded">youtube.com/shorts/VIDEO_ID</code> and shortened{" "}
              <code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded">youtu.be/VIDEO_ID</code> links, normalizes the vertical resolution labels, and remuxes the video and audio tracks into a single universally compatible MP4 file.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {shortsHowToSteps.map((step, idx) => (
              <div
                key={step.name}
                className="p-6 rounded-2xl border border-slate-200 bg-slate-50"
              >
                <span className="inline-flex w-8 h-8 rounded-lg bg-red-600 text-white text-xs font-bold items-center justify-center">
                  0{idx + 1}
                </span>
                <h3 className="font-bold text-slate-900 mt-3 mb-2 text-base">
                  {step.name}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {step.text}
                </p>
              </div>
            ))}
          </div>

          {/* Available Formats & Mobile Compatibility */}
          <div className="grid md:grid-cols-2 gap-8 pt-4">
            <div className="p-6 rounded-2xl border border-slate-200 bg-white">
              <h2 className="text-xl font-bold text-slate-900 mb-3">
                Supported Shorts Formats &amp; Aspect Ratios
              </h2>
              <ul className="space-y-2.5 text-sm text-slate-600 leading-relaxed">
                <li>
                  <strong className="text-slate-900">1080p Vertical MP4 (1080×1920):</strong> Full HD H.264/AVC video merged with AAC audio for crisp playback on high-DPI mobile screens.
                </li>
                <li>
                  <strong className="text-slate-900">720p &amp; 480p Vertical MP4:</strong> Lighter file sizes ideal for quick messaging shares or slower mobile data connections.
                </li>
                <li>
                  <strong className="text-slate-900">Audio Track (MP3 / M4A):</strong> Need only the spoken dialogue or sound clip? Switch to the Audio tab or use our{" "}
                  <Link href="/youtube-to-mp3" className="text-red-600 font-semibold hover:underline">
                    YouTube to MP3 Converter
                  </Link>
                  .
                </li>
                <li>
                  <strong className="text-slate-900">Shorts Thumbnail Frame:</strong> Extract the cover image using the Save Cover Image button or our dedicated{" "}
                  <Link href="/youtube-thumbnail-downloader" className="text-red-600 font-semibold hover:underline">
                    YouTube Thumbnail Downloader
                  </Link>
                  .
                </li>
              </ul>
            </div>

            <div className="p-6 rounded-2xl border border-slate-200 bg-white">
              <h2 className="text-xl font-bold text-slate-900 mb-3">
                Mobile Saving Tips (iPhone, iPad &amp; Android)
              </h2>
              <div className="space-y-3 text-sm text-slate-600 leading-relaxed">
                <p>
                  <strong className="text-slate-900">On iPhone &amp; iPad (iOS / iPadOS Safari):</strong> Tap the Download button for your chosen resolution. When Safari completes the download, tap the blue download arrow in the address bar, open the MP4 file, tap the Share icon, and choose <em>Save Video</em> to move it from the Files app into your Camera Roll.
                </p>
                <p>
                  <strong className="text-slate-900">On Android (Chrome, Firefox, Samsung Internet):</strong> Downloaded Shorts save directly to your device&apos;s <code className="text-xs bg-slate-100 px-1 py-0.5 rounded">Downloads</code> folder and appear automatically in Google Photos or your Gallery app.
                </p>
                <p>
                  Read our full{" "}
                  <Link href="/tutorials/how-to-download-youtube-shorts-in-hd" className="text-red-700 font-semibold hover:underline">
                    How to Download YouTube Shorts in HD tutorial
                  </Link>{" "}
                  for detailed portrait framing tips, or use our{" "}
                  <Link href="/tiktok-video-downloader" className="text-red-700 font-semibold hover:underline">
                    TikTok Video Downloader
                  </Link>{" "}
                  for watermark-free vertical TikTok clips and our{" "}
                  <Link href="/" className="text-red-700 font-semibold hover:underline">
                    YouTube Video Downloader
                  </Link>{" "}
                  for widescreen 4K videos.
                </p>
              </div>
            </div>
          </div>

          {/* Troubleshooting, Privacy & Copyright Guidance for YouTube Shorts */}
          <div className="grid md:grid-cols-2 gap-6">
            <div className="p-6 rounded-2xl border border-slate-200 bg-slate-50">
              <h2 className="text-xl font-bold text-slate-900 mb-3">
                Troubleshooting YouTube Shorts Downloads
              </h2>
              <ul className="space-y-2.5 text-sm text-slate-600 leading-relaxed list-disc pl-4">
                <li>
                  <strong>1080p vertical option not listed:</strong> Older Shorts or clips exported from lower-resolution phone cameras may max out at 720×1280 (720p) or 1080×1080 square framing.
                </li>
                <li>
                  <strong>Copy the specific Short link:</strong> While scrolling the Shorts feed, tap the <strong>Share</strong> icon on the right side of the player rather than copying the generic <code className="text-xs bg-white px-1 py-0.5 rounded">youtube.com/shorts</code> feed URL without an 11-character video ID.
                </li>
                <li>
                  <strong>No sound in legacy Windows players:</strong> Always download the <strong>MP4 (H.264 + AAC)</strong> option for universal audio playback across QuickTime, iOS Photos, and Windows Media Player.
                </li>
              </ul>
            </div>

            <div className="p-6 rounded-2xl border border-slate-200 bg-slate-50 space-y-4">
              <div>
                <h2 className="text-xl font-bold text-slate-900 mb-2">
                  Privacy &amp; Copyright Guidelines
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  <strong>Zero Account Tracking:</strong> Shorts streams are remuxed in real time without accounts, cookies, or permanent media storage on our servers, as detailed in our{" "}
                  <Link href="/privacy" className="text-red-700 font-semibold hover:underline">
                    Privacy Policy
                  </Link>
                  .
                </p>
              </div>
              <p className="text-sm text-slate-600 leading-relaxed pt-3 border-t border-slate-200">
                <strong>Creator Rights:</strong> Short-form videos and licensed music snippets belong to their respective creators and rights holders. Save Shorts only for personal offline viewing, archiving your own channel Shorts, or permitted fair-use analysis under our{" "}
                <Link href="/terms" className="text-red-700 font-semibold hover:underline">
                  Terms of Service
                </Link>
                .
              </p>
            </div>
          </div>
        </div>
      </section>

      <FAQSection
        faqs={shortsFaqs}
        title="YouTube Shorts Downloader — Frequently Asked Questions"
        subtitle="Everything you need to know about saving vertical 9:16 YouTube Shorts with sound."
      />

      <RelatedTools currentPath="/youtube-shorts-downloader" />
    </div>
  );
}

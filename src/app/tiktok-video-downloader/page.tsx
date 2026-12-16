import { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/Breadcrumbs";
import Downloader from "@/components/Downloader";
import StructuredData, { type FAQEntry } from "@/components/StructuredData";
import FAQSection from "@/components/FAQSection";
import RelatedTools from "@/components/RelatedTools";
import { buildPageMetadata, siteConfig } from "@/lib/seo-config";

export const metadata: Metadata = buildPageMetadata({
  title: "TikTok Video Downloader - HD MP4 No Watermark",
  description:
    "Download public TikTok videos in Full HD 1080p MP4 without watermarks or extract original MP3/M4A audio in your browser on iPhone, Android, Mac, or PC.",
  path: "/tiktok-video-downloader",
  ogTitle: "TikTok Video Downloader - Save HD MP4 Without Watermark",
  ogDescription:
    "Download public TikTok videos in HD MP4 without watermarks or extract original audio tracks as MP3 directly in your browser.",
  twitterTitle: "TikTok Video Downloader - HD MP4 Without Watermark",
  twitterDescription:
    "Save public TikTok videos in HD MP4 without watermarks and extract TikTok MP3 audio in seconds.",
});

const tiktokFaqs: FAQEntry[] = [
  {
    question: "How does YTDL download TikTok videos without a watermark?",
    answer:
      "TikTok's media servers store both a watermarked download stream (download_addr) and clean playback streams (play_addr in H.264 and HEVC at 1080p, 720p, and 540p). YTDL inspects the public video manifest via yt-dlp and prioritizes the direct unwatermarked H.264 MP4 playback streams so you get clean video with original stereo sound.",
  },
  {
    question: "What TikTok link formats are supported?",
    answer:
      "Our TikTok downloader supports standard desktop links (https://www.tiktok.com/@username/video/1234567890), shortened mobile share links (https://vm.tiktok.com/... and https://vt.tiktok.com/...), regional share links (https://www.tiktok.com/t/...), and mobile web links (https://m.tiktok.com/v/...).",
  },
  {
    question: "Can I extract just the MP3 audio or original sound from a TikTok video?",
    answer:
      "Yes. Paste the TikTok URL, click Download Now, and select the Audio & MP3 tab. You can download either a 192kbps MP3 file or the original M4A audio track.",
  },
  {
    question: "Does the TikTok Video Downloader work on iPhone (iOS) and Android?",
    answer:
      "Yes. Because YTDL runs entirely inside your mobile web browser (Safari on iOS/iPadOS or Chrome on Android), you do not need to install any third-party apps or shortcuts.",
  },
  {
    question: "Why can't a specific TikTok video be downloaded?",
    answer:
      "YTDL can only extract public TikTok videos. Videos posted by private accounts, friends-only posts, deleted clips, or posts gated behind regional age verification cannot be accessed without authentication.",
  },
];

const tiktokHowToSteps = [
  {
    name: "Copy the Public TikTok Video Link",
    text: "Open the TikTok app or website, tap the Share arrow on any public video, and tap Copy Link.",
  },
  {
    name: "Paste the Link into YTDL",
    text: "Paste the tiktok.com, vm.tiktok.com, or vt.tiktok.com URL into the downloader box above and click Download Now.",
  },
  {
    name: "Save Clean MP4 Video or MP3 Audio",
    text: "Choose your preferred unwatermarked HD MP4 resolution (1080p, 720p, or 576p) or switch to the Audio tab to download the MP3 soundtrack.",
  },
];

export default function TikTokDownloaderPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <StructuredData
        type="tool"
        toolName="TikTok Video Downloader"
        toolDescription="Download public TikTok videos in Full HD MP4 without watermarks or extract TikTok audio as MP3."
        canonicalPath="/tiktok-video-downloader"
        breadcrumbs={[
          { name: "Home", item: siteConfig.url },
          {
            name: "TikTok Video Downloader",
            item: `${siteConfig.url}/tiktok-video-downloader`,
          },
        ]}
        faqs={tiktokFaqs}
        featureList={[
          "Unwatermarked TikTok HD MP4 video extraction",
          "1080p, 720p, and 576p vertical 9:16 resolution support",
          "TikTok to MP3 (192kbps) and M4A original sound extraction",
          "Support for tiktok.com, vm.tiktok.com, and vt.tiktok.com URLs",
          "Works on iOS Safari, Android Chrome, Windows, and macOS",
        ]}
        howToTitle="How to Download TikTok Videos Without Watermark"
        howToSteps={tiktokHowToSteps}
      />

      <div className="bg-slate-50 border-b border-slate-200/70">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            {
              label: "TikTok Video Downloader",
              href: "/tiktok-video-downloader",
            },
          ]}
        />
      </div>

      <Downloader
        platform="tiktok"
        initialKind="video"
        title="TikTok Video Downloader"
        badge="No Watermark • HD 1080p & 720p MP4 • TikTok to MP3"
        description="Download public TikTok videos in crisp HD MP4 without watermarks, or save original TikTok audio tracks in MP3 format. Fast, free, and works in any browser."
        placeholder="Paste TikTok video link (e.g. https://www.tiktok.com/@user/video/...)..."
        supportedText="Supports tiktok.com/@user/video/..., vm.tiktok.com, vt.tiktok.com, and tiktok.com/t/ share links"
        chips={["No Watermark MP4", "1080p & 720p HD", "TikTok to MP3 Audio", "Cover Thumbnail Save", "iPhone, Android & PC"]}
      />

      {/* Section 1: How It Works & Supported URL Formats */}
      <section className="py-14 sm:py-16 bg-white px-4 border-b border-slate-200">
        <div className="max-w-5xl mx-auto space-y-12">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-red-700 bg-red-50 border border-red-100 rounded-full px-3 py-1">
              Clean Stream Extraction
            </span>
            <h2 className="mt-3 text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              How to Download TikTok Videos Without Watermark in HD MP4
            </h2>
            <p className="mt-4 text-slate-600 leading-relaxed text-sm sm:text-base">
              When you save a video directly inside the TikTok mobile app, TikTok encodes a bouncing username watermark over the footage. YTDL uses <code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded">yt-dlp</code> to query the public video metadata and prioritize the clean <strong>H.264 MP4 playback streams</strong> (<code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded">play_addr</code>) over watermarked download streams, giving you the original vertical video in up to 1080×1920 Full HD resolution.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {tiktokHowToSteps.map((step, idx) => (
              <div
                key={step.name}
                className="p-6 rounded-2xl border border-slate-200 bg-slate-50"
              >
                <span className="inline-flex w-8 h-8 rounded-lg bg-slate-900 text-white text-xs font-bold items-center justify-center">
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

          {/* Quality & Format Comparison Table */}
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mb-4">
              Available TikTok Download Formats &amp; Qualities
            </h2>
            <div className="overflow-x-auto border border-slate-200 rounded-2xl bg-white shadow-xs">
              <table className="w-full text-left text-sm text-slate-600">
                <thead className="bg-slate-100 text-xs uppercase font-bold text-slate-800 border-b border-slate-200">
                  <tr>
                    <th scope="col" className="px-5 py-4">Stream Type</th>
                    <th scope="col" className="px-5 py-4">Resolution / Bitrate</th>
                    <th scope="col" className="px-5 py-4">Codec &amp; Container</th>
                    <th scope="col" className="px-5 py-4">Watermark Status</th>
                    <th scope="col" className="px-5 py-4">Device Compatibility</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  <tr>
                    <td className="px-5 py-4 font-bold text-slate-900">Full HD Vertical Video</td>
                    <td className="px-5 py-4">1080p (1080 × 1920 px)</td>
                    <td className="px-5 py-4">MP4 (H.264 / HEVC + AAC)</td>
                    <td className="px-5 py-4 text-emerald-700 font-semibold">No Watermark</td>
                    <td className="px-5 py-4">iOS, Android, macOS, Windows</td>
                  </tr>
                  <tr>
                    <td className="px-5 py-4 font-bold text-slate-900">Standard HD Vertical Video</td>
                    <td className="px-5 py-4">720p (720 × 1280) / 576p (576 × 1024)</td>
                    <td className="px-5 py-4">MP4 (H.264 + AAC)</td>
                    <td className="px-5 py-4 text-emerald-700 font-semibold">No Watermark</td>
                    <td className="px-5 py-4">Universal (All Browsers &amp; Editors)</td>
                  </tr>
                  <tr>
                    <td className="px-5 py-4 font-bold text-slate-900">TikTok to MP3 Audio</td>
                    <td className="px-5 py-4">192 kbps Stereo</td>
                    <td className="px-5 py-4">MP3 (LAME Encoder)</td>
                    <td className="px-5 py-4 text-slate-600">Audio Only</td>
                    <td className="px-5 py-4">Universal Audio Players</td>
                  </tr>
                  <tr>
                    <td className="px-5 py-4 font-bold text-slate-900">Original TikTok Sound</td>
                    <td className="px-5 py-4">Source Bitrate</td>
                    <td className="px-5 py-4">M4A / AAC</td>
                    <td className="px-5 py-4 text-slate-600">Audio Only</td>
                    <td className="px-5 py-4">iPhone, Android, Desktop</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Supported TikTok URL Patterns & Device Compatibility */}
          <div className="grid md:grid-cols-2 gap-8">
            <div className="p-6 rounded-2xl border border-slate-200 bg-slate-50">
              <h2 className="text-lg font-bold text-slate-900 mb-3">
                Supported TikTok URL Formats
              </h2>
              <p className="text-sm text-slate-600 mb-3">
                You can paste any public TikTok link copied from a desktop web browser or the TikTok mobile Share menu:
              </p>
              <ul className="space-y-2 text-xs sm:text-sm text-slate-700 font-mono bg-white p-4 rounded-xl border border-slate-200">
                <li>https://www.tiktok.com/@username/video/7321098765432109876</li>
                <li>https://vm.tiktok.com/ZMxxxxxxx/</li>
                <li>https://vt.tiktok.com/ZSxxxxxxx/</li>
                <li>https://www.tiktok.com/t/ZTxxxxxxx/</li>
                <li>https://m.tiktok.com/v/7321098765432109876.html</li>
              </ul>
            </div>

            <div className="p-6 rounded-2xl border border-slate-200 bg-slate-50">
              <h2 className="text-lg font-bold text-slate-900 mb-3">
                TikTok Download Troubleshooting
              </h2>
              <ul className="space-y-2.5 text-sm text-slate-600 leading-relaxed list-disc pl-4">
                <li>
                  <strong>Private, Friends-Only, or Region-Locked Posts:</strong> Clips published under private TikTok profiles or age-gated accounts cannot be accessed without authentication.
                </li>
                <li>
                  <strong>Expired Shortened Share Links:</strong> If an old <code className="text-xs bg-white px-1 py-0.5 rounded">vm.tiktok.com</code> link fails, open the post in a browser and copy the full <code className="text-xs bg-white px-1 py-0.5 rounded">tiktok.com/@username/video/...</code> URL.
                </li>
                <li>
                  <strong>Step-by-Step Mobile &amp; Desktop Walkthrough:</strong> Follow our dedicated{" "}
                  <Link href="/tutorials/how-to-download-tiktok-videos-without-watermark" className="text-red-700 font-semibold hover:underline">
                    How to Download TikTok Videos Without Watermark tutorial
                  </Link>{" "}
                  or our{" "}
                  <Link href="/how-to-download-videos#iphone-ios" className="text-red-700 font-semibold hover:underline">
                    iOS Safari Camera Roll guide
                  </Link>
                  . For vertical YouTube clips, use our{" "}
                  <Link href="/youtube-shorts-downloader" className="text-red-700 font-semibold hover:underline">
                    YouTube Shorts Downloader
                  </Link>
                  .
                </li>
              </ul>
            </div>
          </div>

          {/* Privacy & Creator Copyright Guidance */}
          <div className="grid md:grid-cols-2 gap-6 pt-2">
            <div className="p-6 rounded-2xl border border-slate-200 bg-white">
              <h2 className="text-lg font-bold text-slate-900 mb-2">
                Privacy &amp; Anonymous Browser Processing
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                You never need to connect a TikTok account or install third-party mobile APKs. Public TikTok video streams pass directly to your browser over HTTPS without permanent server storage, and recent links stay exclusively inside your device&apos;s local browser storage. Details are documented in our{" "}
                <Link href="/privacy" className="text-red-700 font-semibold hover:underline">
                  Privacy Policy
                </Link>
                .
              </p>
            </div>
            <div className="p-6 rounded-2xl border border-slate-200 bg-white">
              <h2 className="text-lg font-bold text-slate-900 mb-2">
                Creator Copyright &amp; Fair Use Policy
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Removing the bouncing app overlay is helpful for archiving your own published TikTok portfolio or viewing permitted clips offline, not for re-uploading another creator&apos;s work without credit or consent. Always obtain creator permission for commercial reuse and follow our{" "}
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
        faqs={tiktokFaqs}
        title="TikTok Video Downloader — Frequently Asked Questions"
        subtitle="Technical details on watermark-free stream extraction, supported link formats, and MP3 sound saving."
      />

      <RelatedTools currentPath="/tiktok-video-downloader" />
    </div>
  );
}


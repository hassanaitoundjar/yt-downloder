import { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/Breadcrumbs";
import StructuredData, { type FAQEntry } from "@/components/StructuredData";
import FAQSection from "@/components/FAQSection";
import RelatedTools from "@/components/RelatedTools";
import { siteConfig } from "@/lib/seo-config";

export const metadata: Metadata = {
  title: "MP4 vs WebM & YouTube Video Resolutions Explained (144p to 4K)",
  description:
    "Compare MP4 (H.264/AVC + AAC) and WebM (VP9/AV1 + Opus) video formats, understand YouTube resolution tiers from 144p to 4K 2160p, and check video editor compatibility.",
  alternates: {
    canonical: "/mp4-vs-webm-video-formats",
  },
  openGraph: {
    title: "MP4 vs WebM & YouTube Video Resolutions Explained (144p to 4K)",
    description:
      "Technical comparison of H.264 MP4 vs VP9/AV1 WebM containers, YouTube DASH stream resolutions, and NLE video editing compatibility.",
    url: `${siteConfig.url}/mp4-vs-webm-video-formats`,
    type: "article",
  },
  twitter: {
    card: "summary_large_image",
    title: "MP4 vs WebM & YouTube Video Resolutions Guide",
    description:
      "Learn when to choose H.264 MP4 or VP9/AV1 WebM when downloading 1080p and 4K YouTube videos.",
  },
};

const formatGuideFaqs: FAQEntry[] = [
  {
    question: "Why does YouTube use WebM (VP9 or AV1) for 1440p and 4K videos instead of H.264 MP4?",
    answer:
      "H.264 (standardized in 2003) becomes bandwidth-heavy at resolutions above 1080p. Google encodes 1440p (2K) and 2160p (4K) streams primarily in VP9 and AV1 because those modern open-source codecs reduce file sizes by 25% to 50% at equivalent visual fidelity.",
  },
  {
    question: "Which video format should I download for Adobe Premiere Pro, Final Cut Pro, or DaVinci Resolve?",
    answer:
      "Always choose MP4 encoded with H.264 (avc1) video and AAC audio (available up to 1080p on YouTube and TikTok). Most non-linear video editors support H.264 MP4 with hardware-accelerated timeline scrubbing, whereas WebM (VP9/AV1) frequently requires transcoding before import.",
  },
  {
    question: "Why are vertical YouTube Shorts and TikTok videos labeled 1080p when their height is 1920 pixels?",
    answer:
      "Resolution labels (720p, 1080p, 1440p, 2160p) refer to the shorter pixel dimension of the video frame. A horizontal 16:9 Full HD video measures 1920×1080 pixels, whereas a vertical 9:16 Full HD Short or TikTok video measures 1080×1920 pixels—both contain the exact same 2,073,600 pixels per frame.",
  },
  {
    question: "Does remuxing a 1080p DASH stream into MP4 reduce video quality?",
    answer:
      "No. Remuxing (using FFmpeg's -c copy mode) copies the existing compressed H.264 video packets and AAC audio packets into an MP4 container without decoding or re-compressing a single frame, preserving 100% of the source quality.",
  },
];

export default function Mp4VsWebmGuidePage() {
  return (
    <div className="flex flex-col min-h-screen bg-white text-slate-900">
      <StructuredData
        type="guide"
        toolName="MP4 vs WebM & YouTube Video Resolutions Guide"
        toolDescription="Technical reference comparing MP4 (H.264/AAC) and WebM (VP9/AV1/Opus) containers and YouTube resolution tiers from 144p to 4K."
        canonicalPath="/mp4-vs-webm-video-formats"
        breadcrumbs={[
          { name: "Home", item: siteConfig.url },
          {
            name: "MP4 vs WebM & Video Resolutions",
            item: `${siteConfig.url}/mp4-vs-webm-video-formats`,
          },
        ]}
        faqs={formatGuideFaqs}
      />

      <div className="bg-slate-50 border-b border-slate-200/70">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            {
              label: "MP4 vs WebM & Video Resolutions",
              href: "/mp4-vs-webm-video-formats",
            },
          ]}
        />
      </div>

      <article className="py-12 sm:py-16 px-4">
        <div className="max-w-4xl mx-auto space-y-12">
          <header className="border-b border-slate-200 pb-8">
            <span className="text-xs font-bold uppercase tracking-wider text-red-700 bg-red-50 border border-red-100 rounded-full px-3 py-1">
              Video Codecs &amp; Resolution Engineering
            </span>
            <h1 className="mt-4 text-3xl sm:text-4xl md:text-5xl font-black text-slate-900 tracking-tight leading-tight">
              MP4 vs WebM: Which Video Format &amp; Resolution Should You Choose?
            </h1>
            <p className="mt-4 text-base sm:text-lg text-slate-600 leading-relaxed">
              When you inspect a public video using our{" "}
              <Link href="/" className="text-red-700 font-semibold hover:underline">
                YouTube Video Downloader
              </Link>{" "}
              or{" "}
              <Link href="/youtube-shorts-downloader" className="text-red-700 font-semibold hover:underline">
                YouTube Shorts Downloader
              </Link>
              , you are presented with multiple container formats (<strong>MP4</strong> and <strong>WebM</strong>) and resolution tiers ranging from <strong>144p</strong> up to <strong>4K (2160p)</strong>. Understanding the difference between a container and a video codec ensures you pick the exact file that plays smoothly on your hardware or video editing timeline.
            </p>
          </header>

          {/* Section 1: Container vs Codec */}
          <section aria-labelledby="container-vs-codec-heading" className="space-y-4">
            <h2
              id="container-vs-codec-heading"
              className="text-2xl font-bold text-slate-900 tracking-tight"
            >
              1. Container vs. Codec: What Is Inside an MP4 or WebM File?
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              A file extension like <code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded">.mp4</code> or <code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded">.webm</code> is a <strong>multimedia container</strong>—a wrapper that bundles a compressed video track, an audio track, and timing metadata together. Playback compatibility depends on the <strong>codecs</strong> (compression algorithms) stored inside that container:
            </p>
            <div className="grid sm:grid-cols-2 gap-5 pt-2">
              <div className="p-6 rounded-2xl border border-slate-200 bg-slate-50">
                <h3 className="font-bold text-slate-900 text-base mb-2">
                  MP4 Container (.mp4 — MPEG-4 Part 14)
                </h3>
                <ul className="space-y-2 text-xs sm:text-sm text-slate-600 leading-relaxed list-disc pl-4">
                  <li><strong>Primary Video Codec:</strong> H.264 / AVC (<code className="bg-white px-1 py-0.5 rounded">avc1</code>), or H.265 / HEVC (<code className="bg-white px-1 py-0.5 rounded">hev1</code>) on select mobile streams.</li>
                  <li><strong>Primary Audio Codec:</strong> AAC-LC (<code className="bg-white px-1 py-0.5 rounded">mp4a.40.2</code>).</li>
                  <li><strong>Strength:</strong> Hardware-decoded by virtually every CPU, GPU, smartphone, tablet, smart TV, and video editor manufactured since 2008.</li>
                </ul>
              </div>
              <div className="p-6 rounded-2xl border border-slate-200 bg-slate-50">
                <h3 className="font-bold text-slate-900 text-base mb-2">
                  WebM Container (.webm — Open Matroska Subset)
                </h3>
                <ul className="space-y-2 text-xs sm:text-sm text-slate-600 leading-relaxed list-disc pl-4">
                  <li><strong>Primary Video Codec:</strong> Google VP9 (<code className="bg-white px-1 py-0.5 rounded">vp9</code>) or AV1 (<code className="bg-white px-1 py-0.5 rounded">av01</code>).</li>
                  <li><strong>Primary Audio Codec:</strong> Xiph Opus (<code className="bg-white px-1 py-0.5 rounded">opus</code>).</li>
                  <li><strong>Strength:</strong> 25%–50% higher compression efficiency than H.264, allowing YouTube to deliver crisp 1440p (2K) and 2160p (4K) streams at smaller file sizes.</li>
                </ul>
              </div>
            </div>
          </section>

          {/* Section 2: Head-to-Head Comparison Matrix */}
          <section aria-labelledby="mp4-webm-matrix-heading" className="space-y-4">
            <h2
              id="mp4-webm-matrix-heading"
              className="text-2xl font-bold text-slate-900 tracking-tight"
            >
              2. Head-to-Head Comparison: MP4 (H.264) vs. WebM (VP9 / AV1)
            </h2>
            <div className="overflow-x-auto border border-slate-200 rounded-2xl bg-white shadow-xs">
              <table className="w-full text-left text-sm text-slate-600">
                <thead className="bg-slate-100 text-xs uppercase font-bold text-slate-800 border-b border-slate-200">
                  <tr>
                    <th scope="col" className="px-5 py-4">Technical Dimension</th>
                    <th scope="col" className="px-5 py-4">MP4 (H.264 / AVC + AAC)</th>
                    <th scope="col" className="px-5 py-4">WebM (VP9 / AV1 + Opus)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  <tr>
                    <td className="px-5 py-4 font-bold text-slate-900">Typical YouTube Resolutions</td>
                    <td className="px-5 py-4">144p, 240p, 360p, 480p, 720p, 1080p</td>
                    <td className="px-5 py-4">144p up to 1440p (2K), 2160p (4K), and 4320p (8K)</td>
                  </tr>
                  <tr>
                    <td className="px-5 py-4 font-bold text-slate-900">File Size at Equal Visual Quality</td>
                    <td className="px-5 py-4">Baseline (100% reference size)</td>
                    <td className="px-5 py-4">25% to 45% smaller than H.264</td>
                  </tr>
                  <tr>
                    <td className="px-5 py-4 font-bold text-slate-900">iPhone &amp; iPad Native Playback</td>
                    <td className="px-5 py-4 text-emerald-700 font-semibold">100% Native (Photos, Files, QuickTime)</td>
                    <td className="px-5 py-4">Requires Safari 17+ or VLC on older iOS devices</td>
                  </tr>
                  <tr>
                    <td className="px-5 py-4 font-bold text-slate-900">Windows, macOS &amp; Android</td>
                    <td className="px-5 py-4 text-emerald-700 font-semibold">100% Native Everywhere</td>
                    <td className="px-5 py-4">Native in Chrome, Firefox, Edge, Android, and VLC</td>
                  </tr>
                  <tr>
                    <td className="px-5 py-4 font-bold text-slate-900">Video Editing Software (NLEs)</td>
                    <td className="px-5 py-4 text-emerald-700 font-semibold">Instant timeline import (Premiere, Final Cut, Resolve, CapCut)</td>
                    <td className="px-5 py-4">Often requires transcoding before timeline editing</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          {/* Section 3: Complete YouTube Resolution Tiers Table */}
          <section aria-labelledby="resolution-tiers-heading" className="space-y-4">
            <h2
              id="resolution-tiers-heading"
              className="text-2xl font-bold text-slate-900 tracking-tight"
            >
              3. Understanding YouTube &amp; TikTok Video Resolution Tiers
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              YouTube assigns internal stream identifiers (known as <code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded">itag</code> numbers) to each resolution and codec rung. Above 360p, YouTube uses Dynamic Adaptive Streaming over HTTP (DASH), storing the video track without sound. YTDL automatically merges those DASH video tracks with the original M4A audio track during download:
            </p>
            <div className="overflow-x-auto border border-slate-200 rounded-2xl bg-white shadow-xs">
              <table className="w-full text-left text-sm text-slate-600">
                <thead className="bg-slate-100 text-xs uppercase font-bold text-slate-800 border-b border-slate-200">
                  <tr>
                    <th scope="col" className="px-5 py-4">Quality Label</th>
                    <th scope="col" className="px-5 py-4">16:9 Landscape Pixels</th>
                    <th scope="col" className="px-5 py-4">9:16 Vertical (Shorts / TikTok)</th>
                    <th scope="col" className="px-5 py-4">Common YouTube itags</th>
                    <th scope="col" className="px-5 py-4">Recommended Use Case</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  <tr>
                    <td className="px-5 py-4 font-bold text-slate-900">4K Ultra HD (2160p)</td>
                    <td className="px-5 py-4">3840 × 2160 px</td>
                    <td className="px-5 py-4">2160 × 3840 px</td>
                    <td className="px-5 py-4"><code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded">313</code> (VP9), <code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded">401</code> (AV1)</td>
                    <td className="px-5 py-4">4K monitors, living-room Smart TVs, master archiving</td>
                  </tr>
                  <tr>
                    <td className="px-5 py-4 font-bold text-slate-900">2K Quad HD (1440p)</td>
                    <td className="px-5 py-4">2560 × 1440 px</td>
                    <td className="px-5 py-4">1440 × 2560 px</td>
                    <td className="px-5 py-4"><code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded">271</code> (VP9), <code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded">400</code> (AV1)</td>
                    <td className="px-5 py-4">QHD desktop displays and high-DPI laptops</td>
                  </tr>
                  <tr>
                    <td className="px-5 py-4 font-bold text-slate-900">1080p Full HD</td>
                    <td className="px-5 py-4">1920 × 1080 px</td>
                    <td className="px-5 py-4">1080 × 1920 px</td>
                    <td className="px-5 py-4"><code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded">137</code> / <code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded">299</code> (H.264), <code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded">248</code> (VP9)</td>
                    <td className="px-5 py-4">Best all-around balance of sharpness, editing speed, and file size</td>
                  </tr>
                  <tr>
                    <td className="px-5 py-4 font-bold text-slate-900">720p Standard HD</td>
                    <td className="px-5 py-4">1280 × 720 px</td>
                    <td className="px-5 py-4">720 × 1280 px</td>
                    <td className="px-5 py-4"><code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded">136</code> (H.264), <code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded">247</code> (VP9)</td>
                    <td className="px-5 py-4">Smartphones, tablets, and long educational lectures</td>
                  </tr>
                  <tr>
                    <td className="px-5 py-4 font-bold text-slate-900">480p / 360p SD</td>
                    <td className="px-5 py-4">854×480 / 640×360 px</td>
                    <td className="px-5 py-4">480×854 / 360×640 px</td>
                    <td className="px-5 py-4"><code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded">135</code> (480p), <code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded">18</code> (360p muxed)</td>
                    <td className="px-5 py-4">Fast downloads on metered mobile data or low storage</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          {/* Section 4: Decision Summary & Next Steps */}
          <section aria-labelledby="format-decision-heading" className="p-6 sm:p-8 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
            <h2
              id="format-decision-heading"
              className="text-xl font-bold text-slate-900"
            >
              4. Quick Decision Checklist
            </h2>
            <ul className="space-y-2.5 text-sm text-slate-600 leading-relaxed list-disc pl-5">
              <li>
                <strong>Downloading for iPhone, iPad, QuickTime, or video editing (Premiere / CapCut / Final Cut)?</strong> Pick <strong>1080p or 720p MP4 (H.264)</strong> on our{" "}
                <Link href="/" className="text-red-700 font-semibold hover:underline">
                  YouTube Video Downloader
                </Link>
                ,{" "}
                <Link href="/youtube-shorts-downloader" className="text-red-700 font-semibold hover:underline">
                  YouTube Shorts Downloader
                </Link>
                , or{" "}
                <Link href="/tiktok-video-downloader" className="text-red-700 font-semibold hover:underline">
                  TikTok Video Downloader
                </Link>
                .
              </li>
              <li>
                <strong>Downloading 1440p (2K) or 4K (2160p) for desktop viewing in VLC or Chrome?</strong> Choose the <strong>2160p or 1440p</strong> stream, and read our{" "}
                <Link href="/how-to-download-videos" className="text-red-700 font-semibold hover:underline">
                  step-by-step 4K and mobile download tutorial
                </Link>
                .
              </li>
              <li>
                <strong>Only need the soundtrack or spoken dialogue?</strong> Compare audio codecs in our{" "}
                <Link href="/mp3-vs-m4a-audio-guide" className="text-red-700 font-semibold hover:underline">
                  MP3 vs M4A vs Opus Audio Quality Guide
                </Link>{" "}
                or open the{" "}
                <Link href="/youtube-to-mp3" className="text-red-700 font-semibold hover:underline">
                  YouTube to MP3 &amp; Audio Converter
                </Link>
                .
              </li>
            </ul>
          </section>
        </div>
      </article>

      <FAQSection
        faqs={formatGuideFaqs}
        title="MP4 vs WebM & Resolutions — Frequently Asked Questions"
        subtitle="Technical answers about VP9/AV1 4K encoding, video editor timelines, and 9:16 portrait dimensions."
      />

      <RelatedTools currentPath="/mp4-vs-webm-video-formats" />
    </div>
  );
}


import { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/Breadcrumbs";
import StructuredData, { type FAQEntry } from "@/components/StructuredData";
import FAQSection from "@/components/FAQSection";
import RelatedTools from "@/components/RelatedTools";
import { siteConfig } from "@/lib/seo-config";

export const metadata: Metadata = {
  title: "MP3 vs M4A (AAC) vs Opus: YouTube Audio Quality & Bitrates Explained",
  description:
    "Compare MP3, M4A (AAC-LC), and WebM (Opus) audio formats when extracting audio from YouTube. Learn how YouTube encodes 160kbps Opus and 128kbps AAC streams.",
  alternates: {
    canonical: "/mp3-vs-m4a-audio-guide",
  },
  openGraph: {
    title: "MP3 vs M4A (AAC) vs Opus: YouTube Audio Quality & Bitrates Explained",
    description:
      "Technical breakdown of YouTube audio bitrates (itag 251 Opus vs itag 140 M4A vs 192kbps LAME MP3) and how to avoid transcoding generation loss.",
    url: `${siteConfig.url}/mp3-vs-m4a-audio-guide`,
    type: "article",
  },
  twitter: {
    card: "summary_large_image",
    title: "MP3 vs M4A vs Opus: YouTube Audio Bitrate Guide",
    description:
      "Understand real YouTube audio bitrates and choose between native M4A/Opus and 192kbps LAME MP3.",
  },
};

const audioGuideFaqs: FAQEntry[] = [
  {
    question: "Does YouTube store 320kbps MP3 audio files on its servers?",
    answer:
      "No. YouTube never stores or streams native MP3 files. Public YouTube videos store audio in two primary formats: ~140–160kbps Variable Bitrate (VBR) Opus inside a WebM container (itag 251) and ~128kbps AAC-LC inside an M4A container (itag 140). Websites claiming '320kbps lossless YouTube MP3s' are simply re-encoding a 128kbps or 160kbps stream at a padded bitrate.",
  },
  {
    question: "Which audio format has the highest sound quality when downloading from YouTube?",
    answer:
      "The native WebM (Opus, itag 251) and M4A (AAC-LC, itag 140) options preserve 100% of the exact compressed audio packets hosted on YouTube's servers with zero second-generation transcoding loss. Opus at ~160kbps VBR achieves acoustic transparency comparable to a 256kbps–320kbps MP3.",
  },
  {
    question: "When should I choose the 192kbps MP3 option instead of M4A or Opus?",
    answer:
      "Choose MP3 Audio (192kbps) when your playback device or software strictly requires an .mp3 file extension—such as older automotive USB head units, hardware MP3 players, or legacy DJ/broadcast platters. YTDL encodes this stream on the fly using FFmpeg's libmp3lame encoder at 192kbps so the conversion introduces minimal audible loss.",
  },
  {
    question: "Which audio format is best for Apple iPhone, iPad, and macOS?",
    answer:
      "M4A (AAC-LC) is Apple's native audio format. Downloaded .m4a files open directly in the iOS Files app, Apple Music, GarageBand, Logic Pro, and QuickTime with zero transcoding required.",
  },
];

export default function Mp3VsM4aAudioGuidePage() {
  return (
    <div className="flex flex-col min-h-screen bg-white text-slate-900">
      <StructuredData
        type="guide"
        toolName="MP3 vs M4A vs Opus Audio Quality Guide"
        toolDescription="Engineering guide comparing Opus, M4A (AAC-LC), and LAME MP3 audio formats, bitrates, and frequency response for online audio extraction."
        canonicalPath="/mp3-vs-m4a-audio-guide"
        breadcrumbs={[
          { name: "Home", item: siteConfig.url },
          {
            name: "MP3 vs M4A vs Opus Audio Guide",
            item: `${siteConfig.url}/mp3-vs-m4a-audio-guide`,
          },
        ]}
        faqs={audioGuideFaqs}
      />

      <div className="bg-slate-50 border-b border-slate-200/70">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            {
              label: "MP3 vs M4A vs Opus Audio Guide",
              href: "/mp3-vs-m4a-audio-guide",
            },
          ]}
        />
      </div>

      <article className="py-12 sm:py-16 px-4">
        <div className="max-w-4xl mx-auto space-y-12">
          <header className="border-b border-slate-200 pb-8">
            <span className="text-xs font-bold uppercase tracking-wider text-red-700 bg-red-50 border border-red-100 rounded-full px-3 py-1">
              Audio Engineering &amp; Bitrate Reference
            </span>
            <h1 className="mt-4 text-3xl sm:text-4xl md:text-5xl font-black text-slate-900 tracking-tight leading-tight">
              MP3 vs M4A (AAC) vs Opus: Audio Quality &amp; Bitrates Explained
            </h1>
            <p className="mt-4 text-base sm:text-lg text-slate-600 leading-relaxed">
              When extracting audio with our{" "}
              <Link href="/youtube-to-mp3" className="text-red-700 font-semibold hover:underline">
                YouTube to MP3 &amp; Audio Converter
              </Link>{" "}
              or{" "}
              <Link href="/tiktok-video-downloader" className="text-red-700 font-semibold hover:underline">
                TikTok Video Downloader
              </Link>
              , you can download either a <strong>192kbps LAME MP3</strong> or the platform&apos;s native <strong>M4A (AAC)</strong> and <strong>WebM (Opus)</strong> audio streams. This guide explains how modern psychoacoustic audio codecs work, why bitrate numbers cannot be compared across different codecs, and how to pick the highest-fidelity option for your device.
            </p>
          </header>

          {/* Section 1: How YouTube Actually Stores Audio */}
          <section aria-labelledby="native-streams-heading" className="space-y-4">
            <h2
              id="native-streams-heading"
              className="text-2xl font-bold text-slate-900 tracking-tight"
            >
              1. How YouTube Actually Encodes &amp; Delivers Audio Streams
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              YouTube does not store or stream audio in the 1993 MP3 format. When a creator uploads a video, YouTube transcodes the master audio track into two modern adaptive streaming families:
            </p>
            <div className="grid sm:grid-cols-2 gap-5 pt-2">
              <div className="p-6 rounded-2xl border border-slate-200 bg-slate-50">
                <span className="text-xs font-bold text-red-700 uppercase">Highest Acoustic Efficiency</span>
                <h3 className="font-bold text-slate-900 text-base mt-1 mb-2">
                  Opus in WebM (Format itag 251 / 250 / 249)
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Standardized by the IETF (RFC 6716), <strong>Opus</strong> is YouTube&apos;s flagship audio codec for modern web browsers and Android. Format <code className="bg-white px-1 py-0.5 rounded">251</code> streams at <strong>~140–160 kbps Variable Bitrate (VBR)</strong> with full 20 kHz high-frequency retention, matching or outperforming a 256–320 kbps MP3 in double-blind listening tests.
                </p>
              </div>
              <div className="p-6 rounded-2xl border border-slate-200 bg-slate-50">
                <span className="text-xs font-bold text-red-700 uppercase">Universal Hardware Standard</span>
                <h3 className="font-bold text-slate-900 text-base mt-1 mb-2">
                  AAC-LC in M4A (Format itag 140 / 139)
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  <strong>Advanced Audio Coding (AAC-LC)</strong> inside an MPEG-4 (<code className="bg-white px-1 py-0.5 rounded">.m4a</code>) container is YouTube&apos;s primary stream for Apple Safari, iOS/iPadOS, and smart TVs. Format <code className="bg-white px-1 py-0.5 rounded">140</code> is encoded at <strong>128 kbps AAC</strong> (44.1 kHz stereo) and plays natively on almost every smartphone and media player.
                </p>
              </div>
            </div>
          </section>

          {/* Section 2: Audio Codec Comparison Matrix */}
          <section aria-labelledby="audio-matrix-heading" className="space-y-4">
            <h2
              id="audio-matrix-heading"
              className="text-2xl font-bold text-slate-900 tracking-tight"
            >
              2. Technical Comparison: Opus vs. M4A (AAC) vs. MP3
            </h2>
            <div className="overflow-x-auto border border-slate-200 rounded-2xl bg-white shadow-xs">
              <table className="w-full text-left text-sm text-slate-600">
                <thead className="bg-slate-100 text-xs uppercase font-bold text-slate-800 border-b border-slate-200">
                  <tr>
                    <th scope="col" className="px-5 py-4">Audio Format</th>
                    <th scope="col" className="px-5 py-4">YTDL Stream Type</th>
                    <th scope="col" className="px-5 py-4">Typical Bitrate</th>
                    <th scope="col" className="px-5 py-4">Generation Loss</th>
                    <th scope="col" className="px-5 py-4">Best Device &amp; App Fit</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  <tr>
                    <td className="px-5 py-4 font-bold text-slate-900">Audio (M4A / AAC-LC)</td>
                    <td className="px-5 py-4">Direct Native Stream Copy</td>
                    <td className="px-5 py-4">~128 kbps ABR</td>
                    <td className="px-5 py-4 text-emerald-700 font-semibold">Zero (1:1 Original Bytes)</td>
                    <td className="px-5 py-4">iPhone, iPad, Mac, Apple Music, Android, Premiere, CapCut</td>
                  </tr>
                  <tr>
                    <td className="px-5 py-4 font-bold text-slate-900">Audio (WEBM / Opus)</td>
                    <td className="px-5 py-4">Direct Native Stream Copy</td>
                    <td className="px-5 py-4">~140–160 kbps VBR</td>
                    <td className="px-5 py-4 text-emerald-700 font-semibold">Zero (Highest Source Fidelity)</td>
                    <td className="px-5 py-4">Android, VLC, Foobar2000, Windows/Linux PCs, Archiving</td>
                  </tr>
                  <tr>
                    <td className="px-5 py-4 font-bold text-slate-900">MP3 Audio (192kbps)</td>
                    <td className="px-5 py-4">On-the-Fly FFmpeg LAME Transcode</td>
                    <td className="px-5 py-4">192 kbps CBR</td>
                    <td className="px-5 py-4 text-slate-700">Single transcode pass from best native stream</td>
                    <td className="px-5 py-4">Car USB stereos, hardware MP3 players, legacy audio software</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          {/* Section 3: Understanding Bitrate & Why "320kbps YouTube MP3" Is a Myth */}
          <section aria-labelledby="bitrate-myth-heading" className="space-y-4">
            <h2
              id="bitrate-myth-heading"
              className="text-2xl font-bold text-slate-900 tracking-tight"
            >
              3. Understanding Audio Bitrate &amp; Avoiding Transcoding Loss
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              When audio is compressed with a lossy codec (like AAC or Opus), acoustic data masked by louder frequencies is discarded permanently. If you take a 128 kbps AAC stream and re-encode it into a 320 kbps MP3, <strong>no discarded frequencies are restored</strong>. Instead:
            </p>
            <ul className="list-disc pl-5 space-y-2 text-sm text-slate-600 leading-relaxed">
              <li><strong>File Size Bloat:</strong> A 320 kbps MP3 takes roughly <strong>2.5× more disk space</strong> than a 128 kbps M4A file while containing slightly less acoustic accuracy due to second-generation re-compression.</li>
              <li><strong>Why YTDL Uses 192 kbps LAME for MP3 Output:</strong> When you specifically need an <code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded">.mp3</code> file, encoding the source M4A/Opus track at <strong>192 kbps via FFmpeg&apos;s <code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded">libmp3lame</code></strong> provides enough bitrate headroom to avoid audible MP3 quantization artifacts without artificially inflating the download size.</li>
              <li><strong>When to Skip MP3 Entirely:</strong> If you are listening on an iPhone, Android phone, Mac, or modern PC, select <strong>Audio (M4A)</strong> or <strong>Audio (WEBM)</strong> on our{" "}
                <Link href="/youtube-to-mp3" className="text-red-700 font-semibold hover:underline">
                  YouTube Audio &amp; MP3 Converter
                </Link>{" "}
                to save the exact native stream with zero generation loss.
              </li>
            </ul>
          </section>

          {/* Section 4: Recommended Format by Listening Scenario */}
          <section aria-labelledby="audio-use-case-heading" className="p-6 sm:p-8 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
            <h2
              id="audio-use-case-heading"
              className="text-xl font-bold text-slate-900"
            >
              4. Which Audio Format Should You Pick?
            </h2>
            <div className="grid sm:grid-cols-3 gap-4 text-xs sm:text-sm text-slate-600">
              <div className="p-4 rounded-xl bg-white border border-slate-200">
                <h3 className="font-bold text-slate-900 mb-1">Podcasts &amp; Lectures</h3>
                <p className="leading-relaxed">
                  Pick <strong>Audio (M4A)</strong> or lower-bitrate <strong>Opus</strong>. Human speech concentrates between 85 Hz and 8 kHz, where AAC and Opus are crystal clear at compact file sizes.
                </p>
              </div>
              <div className="p-4 rounded-xl bg-white border border-slate-200">
                <h3 className="font-bold text-slate-900 mb-1">Music &amp; Soundtracks</h3>
                <p className="leading-relaxed">
                  Pick <strong>Audio (WEBM / Opus 160k)</strong> on Android/PC or <strong>Audio (M4A)</strong> on Apple devices to keep the un-reencoded master stream.
                </p>
              </div>
              <div className="p-4 rounded-xl bg-white border border-slate-200">
                <h3 className="font-bold text-slate-900 mb-1">Car USB &amp; Hardware Players</h3>
                <p className="leading-relaxed">
                  Pick <strong>MP3 Audio (192kbps)</strong> on our{" "}
                  <Link href="/youtube-to-mp3" className="text-red-700 font-semibold hover:underline">
                    YouTube to MP3 tool
                  </Link>{" "}
                  for 100% legacy hardware recognition.
                </p>
              </div>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 pt-2">
              Want to compare video containers too? Read our companion guide on{" "}
              <Link href="/mp4-vs-webm-video-formats" className="text-red-700 font-semibold hover:underline">
                MP4 vs WebM &amp; YouTube Video Resolutions (144p to 4K)
              </Link>{" "}
              or follow the{" "}
              <Link href="/how-to-download-videos" className="text-red-700 font-semibold hover:underline">
                device-specific downloading guide
              </Link>
              .
            </p>
          </section>
        </div>
      </article>

      <FAQSection
        faqs={audioGuideFaqs}
        title="MP3 vs M4A vs Opus — Frequently Asked Questions"
        subtitle="Technical facts about YouTube audio itags, psychoacoustic compression, and transcoding."
      />

      <RelatedTools currentPath="/mp3-vs-m4a-audio-guide" />
    </div>
  );
}


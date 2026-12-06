import { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/Breadcrumbs";
import Downloader from "@/components/Downloader";
import StructuredData, { type FAQEntry } from "@/components/StructuredData";
import FAQSection from "@/components/FAQSection";
import RelatedTools from "@/components/RelatedTools";
import { buildPageMetadata, siteConfig } from "@/lib/seo-config";

export const metadata: Metadata = buildPageMetadata({
  title: "YouTube to MP3 Converter - Free MP3 & M4A Audio",
  description:
    "Convert public YouTube videos to 192kbps LAME MP3 or extract native M4A (AAC) and Opus audio in your browser. Free online audio extractor, no sign-up.",
  path: "/youtube-to-mp3",
  ogTitle: "YouTube to MP3 Converter - Extract MP3 & M4A Audio Online",
  ogDescription:
    "Convert public YouTube videos to 192kbps MP3 or download native M4A and Opus audio streams in your browser.",
  twitterTitle: "YouTube to MP3 Converter - Free Audio Extractor",
  twitterDescription:
    "Extract 192kbps MP3, M4A, and Opus audio tracks from public YouTube videos directly in your browser.",
});

const mp3Faqs: FAQEntry[] = [
  {
    question: "How do I convert a YouTube video to an MP3 file?",
    answer:
      "Paste any public YouTube video or Shorts URL into the converter above and click Download Now. The Audio & MP3 tab opens automatically, offering a 192kbps MP3 file (encoded in real time via FFmpeg LAME) alongside the original M4A and WebM audio streams.",
  },
  {
    question: "Should I choose MP3, M4A (AAC), or WebM (Opus) audio?",
    answer:
      "Choose MP3 (192kbps) if you need universal compatibility with older car stereos, hardware MP3 players, or legacy audio software. Choose M4A (AAC) or WebM (Opus) if you want the exact native audio stream stored on YouTube's servers with zero transcoding generation loss.",
  },
  {
    question: "What is the real audio bitrate of YouTube videos?",
    answer:
      "YouTube stores native audio streams primarily at ~128kbps AAC (in M4A containers) and ~160kbps Opus (in WebM containers). When you select our MP3 option, YTDL transcodes the highest-bitrate source stream into a 192kbps constant-bitrate MP3 using libmp3lame so no audible detail from the source stream is lost.",
  },
  {
    question: "Can I extract audio from long lectures, interviews, or podcasts?",
    answer:
      "Yes. Because YTDL streams the audio conversion directly through an HTTP pipe without buffering the entire file to disk first, long talks, lectures, and public-domain interviews begin downloading immediately.",
  },
  {
    question: "Are there daily conversion limits or mandatory sign-ups?",
    answer:
      "No. Our YouTube to MP3 and audio extractor is free to use without accounts, email verification, or artificial download queues.",
  },
];

const mp3HowToSteps = [
  {
    name: "Paste the YouTube Video Link",
    text: "Copy the URL of the public YouTube video, lecture, podcast, or Short and paste it into the input box above.",
  },
  {
    name: "Inspect Audio & MP3 Formats",
    text: "Click Download Now. The tool defaults to the Audio & MP3 tab and lists the 192kbps MP3 option plus native M4A and WebM audio tracks.",
  },
  {
    name: "Download Your Audio File",
    text: "Click Download on your preferred audio format to stream the .mp3, .m4a, or .webm file directly to your device.",
  },
];

export default function YouTubeToMp3Page() {
  return (
    <div className="flex flex-col min-h-screen">
      <StructuredData
        type="tool"
        toolName="YouTube to MP3 Converter"
        toolDescription="Convert public YouTube videos to 192kbps MP3 audio or extract native M4A (AAC) and WebM (Opus) audio streams."
        canonicalPath="/youtube-to-mp3"
        breadcrumbs={[
          { name: "Home", item: siteConfig.url },
          { name: "YouTube to MP3", item: `${siteConfig.url}/youtube-to-mp3` },
        ]}
        faqs={mp3Faqs}
        howToTitle="How to Convert YouTube Videos to MP3 Audio"
        howToSteps={mp3HowToSteps}
      />

      <div className="bg-slate-50 border-b border-slate-200/70">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "YouTube to MP3 Converter", href: "/youtube-to-mp3" },
          ]}
        />
      </div>

      <Downloader
        platform="youtube"
        initialKind="audio"
        title="YouTube to MP3 & Audio Converter"
        badge="192kbps LAME MP3 • Native M4A & Opus • Instant Stream"
        description="Extract clean audio from public YouTube videos and Shorts. Download universal 192kbps MP3 files or un-reencoded native M4A (AAC) and WebM (Opus) audio tracks."
        chips={["MP3 (192kbps LAME)", "Native M4A (AAC)", "Native WebM (Opus)", "Zero Queue Time", "Podcasts & Lectures"]}
      />

      <section className="py-14 sm:py-16 bg-white px-4 border-b border-slate-200">
        <div className="max-w-5xl mx-auto space-y-12">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Direct Audio Extraction vs. Real-Time MP3 Encoding
            </h2>
            <p className="mt-4 text-slate-600 leading-relaxed text-sm sm:text-base">
              Many online converters make misleading claims about &ldquo;320kbps lossless YouTube MP3s.&rdquo; In reality, YouTube encodes its highest-quality public audio streams in <strong>Opus (~160kbps VBR)</strong> and <strong>AAC-LC (~128kbps M4A)</strong>. YTDL gives you transparent access to both: you can download the <strong>native M4A or WebM audio stream</strong> with zero generation loss, or select <strong>MP3 Audio (192kbps)</strong> to transcode the best source stream on the fly via FFmpeg&apos;s <code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded">libmp3lame</code> encoder for maximum hardware compatibility. Read our in-depth{" "}
              <Link href="/mp3-vs-m4a-audio-guide" className="text-red-700 font-semibold underline-offset-2 hover:underline">
                MP3 vs M4A (AAC) vs Opus Audio Bitrate Guide
              </Link>{" "}
              for a full technical comparison.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {mp3HowToSteps.map((step, idx) => (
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

          {/* Audio Format Comparison Table */}
          <div className="overflow-x-auto border border-slate-200 rounded-2xl bg-white shadow-xs">
            <table className="w-full text-left text-sm text-slate-600">
              <thead className="bg-slate-100 text-xs uppercase font-bold text-slate-800 border-b border-slate-200">
                <tr>
                  <th scope="col" className="px-5 py-4">Audio Option</th>
                  <th scope="col" className="px-5 py-4">Codec &amp; Container</th>
                  <th scope="col" className="px-5 py-4">Processing Method</th>
                  <th scope="col" className="px-5 py-4">Recommended For</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                <tr>
                  <td className="px-5 py-4 font-bold text-slate-900">MP3 Audio (192kbps)</td>
                  <td className="px-5 py-4">LAME MP3 (.mp3)</td>
                  <td className="px-5 py-4">On-the-fly FFmpeg transcode from best audio stream</td>
                  <td className="px-5 py-4">Car USB players, legacy MP3 players, DJ software, universal sharing</td>
                </tr>
                <tr>
                  <td className="px-5 py-4 font-bold text-slate-900">Audio (M4A)</td>
                  <td className="px-5 py-4">AAC-LC (.m4a)</td>
                  <td className="px-5 py-4">Direct stream copy (zero re-encoding)</td>
                  <td className="px-5 py-4">Apple iPhone, iPad, macOS, iTunes, modern Android players</td>
                </tr>
                <tr>
                  <td className="px-5 py-4 font-bold text-slate-900">Audio (WEBM)</td>
                  <td className="px-5 py-4">Opus (.webm)</td>
                  <td className="px-5 py-4">Direct stream copy (highest psychoacoustic efficiency)</td>
                  <td className="px-5 py-4">VLC, Foobar2000, Android, desktop web browsers, archiving</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="p-6 rounded-2xl border border-slate-200 bg-slate-50/70 text-sm text-slate-600 leading-relaxed">
            <h2 className="text-lg font-bold text-slate-900 mb-2">
              Need Video Alongside Audio?
            </h2>
            <p>
              You can switch from the <strong>Audio &amp; MP3</strong> tab to the <strong>Video Streams</strong> tab at any time without re-pasting your link, or use our{" "}
              <Link href="/" className="text-red-600 font-semibold hover:underline">
                YouTube Video Downloader
              </Link>{" "}
              for 4K and 1080p MP4 downloads. To extract audio from TikTok clips, visit our{" "}
              <Link href="/tiktok-video-downloader" className="text-red-600 font-semibold hover:underline">
                TikTok Video &amp; Audio Downloader
              </Link>
              , or follow our{" "}
              <Link href="/how-to-download-videos" className="text-red-600 font-semibold hover:underline">
                iPhone, Android &amp; Desktop Saving Guide
              </Link>
              .
            </p>
          </div>
        </div>
      </section>

      <FAQSection
        faqs={mp3Faqs}
        title="YouTube to MP3 Converter — Frequently Asked Questions"
        subtitle="Technical facts about audio codecs, bitrates, and browser-based extraction."
      />

      <RelatedTools currentPath="/youtube-to-mp3" />
    </div>
  );
}

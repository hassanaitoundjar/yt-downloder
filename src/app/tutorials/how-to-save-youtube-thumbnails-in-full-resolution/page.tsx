import { Metadata } from "next";
import Link from "next/link";
import TutorialLayout from "@/components/TutorialLayout";
import type { FAQEntry, HowToStepEntry } from "@/components/StructuredData";
import { buildPageMetadata } from "@/lib/seo-config";

export const metadata: Metadata = buildPageMetadata({
  title: "How to Save YouTube Thumbnails in Full Resolution",
  description:
    "Learn how to save full-resolution 1280x720 maxresdefault YouTube thumbnails without black letterbox bars and handle missing HD cover tiers.",
  path: "/tutorials/how-to-save-youtube-thumbnails-in-full-resolution",
  ogType: "article",
  ogTitle: "How to Save YouTube Thumbnails in Full Resolution (1280x720 HD)",
  ogDescription:
    "Complete guide to YouTube's four CDN JPEG cover tiers, avoiding 4:3 black bars, and grabbing uncompressed maxresdefault thumbnails.",
  twitterTitle: "How to Save YouTube Thumbnails in Full Resolution",
  twitterDescription:
    "Save native 1280x720 maxresdefault YouTube cover images without black letterbox bars.",
});

const steps: HowToStepEntry[] = [
  {
    name: "Copy the YouTube Video or Shorts URL",
    text: "Copy the public watch URL (youtube.com/watch?v=...), short link (youtu.be/...), or Shorts URL containing the 11-character video ID.",
  },
  {
    name: "Load All Four CDN Cover Tiers",
    text: "Paste the URL into the YouTube Thumbnail Downloader to immediately preview maxresdefault, sddefault, hqdefault, and mqdefault with live pixel detection.",
  },
  {
    name: "Save the Un-Letterboxed 16:9 JPEG",
    text: "Click Download maxresdefault.jpg for the full 1280x720 HD widescreen image, or select mqdefault.jpg if an older SD video lacks an HD cover.",
  },
];

const faqs: FAQEntry[] = [
  {
    question: "Why can't I right-click and save a full-resolution thumbnail directly on YouTube's homepage?",
    answer:
      "On YouTube's browse grids and search pages, the web player serves downscaled WebP thumbnails (often 360x202 or 720x404) tailored to your screen density, and clicking the card opens the video rather than the raw image file. Querying the i.ytimg.com/vi/VIDEO_ID/maxresdefault.jpg endpoint retrieves the full-size master JPEG.",
  },
  {
    question: "Are YouTube thumbnails ever stored in 4K (3840x2160) on YouTube's image servers?",
    answer:
      "No. YouTube Studio enforces a 2 MB maximum upload limit and recommends 1280x720 pixels (16:9). Even on 4K video uploads, YouTube's CDN downscales custom cover artwork to 1280x720 (or occasionally 1920x1080 on auto-captured frames).",
  },
  {
    question: "How do I avoid black bars at the top and bottom of a saved thumbnail?",
    answer:
      "Only download maxresdefault.jpg (1280x720) or mqdefault.jpg (320x180). Both sddefault.jpg (640x480) and hqdefault.jpg (480x360) use a legacy 4:3 frame ratio that pads 16:9 artwork with black letterbox bars.",
  },
  {
    question: "What happens when a YouTube creator runs a thumbnail A/B test?",
    answer:
      "When a channel uses YouTube Studio's Test & Compare feature, the public CDN serves whichever active variant is currently winning or assigned to unauthenticated cache edges. Browser caches may hold an older cover for several minutes after a creator swaps artwork.",
  },
];

export default function SaveYouTubeThumbnailsFullResTutorial() {
  return (
    <TutorialLayout
      canonicalPath="/tutorials/how-to-save-youtube-thumbnails-in-full-resolution"
      breadcrumbLabel="Save Full-Res Thumbnails"
      badge="Thumbnail Resolution Tutorial"
      title="How to Save YouTube Thumbnails in Full Resolution (1280×720 HD)"
      lead="Taking a screenshot of a paused YouTube player captures progress bars, timestamp badges, and heavy video compression—while saving thumbnails from YouTube search results gives you tiny downscaled WebP snippets. This guide explains how YouTube's static JPEG CDN works and how to grab the exact original cover image in seconds."
      schemaHeadline="How to Save YouTube Thumbnails in Full Resolution"
      schemaDescription="Practical guide to extracting native 1280x720 maxresdefault YouTube JPEG thumbnails without black letterbox bars and handling older SD uploads."
      readTime="4 min read"
      primaryToolHref="/youtube-thumbnail-downloader"
      primaryToolLabel="YouTube Thumbnail Downloader"
      primaryToolNote="Paste any video link for instant live-dimension previews of all 4 JPEG tiers."
      toc={[
        { id: "cdn-tiers", label: "The 4 Official CDN Tiers" },
        { id: "step-by-step-save", label: "3-Step Extraction Guide" },
        { id: "letterboxing-placeholders", label: "Black Bars & Missing HD Tiers" },
        { id: "shorts-and-copyright", label: "Shorts Covers & Copyright" },
      ]}
      howToTitle="How to Save Full-Resolution YouTube Thumbnails"
      howToDescription="Preview and save original 1280x720 maxresdefault YouTube thumbnails in three steps."
      howToSteps={steps}
      faqs={faqs}
      faqTitle="Saving Full-Resolution YouTube Thumbnails — FAQ"
      faqSubtitle="Facts about 1280×720 vs 1920×1080 CDN limits, WebP downscaling, and A/B thumbnail tests."
    >
      <section id="cdn-tiers" className="space-y-4 scroll-mt-20">
        <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
          1. How YouTube&apos;s Image CDN Stores Cover Artwork
        </h2>
        <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
          Every public video on YouTube is assigned an 11-character alphanumeric identifier (for example, the characters after <code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded">v=</code> or <code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded">youtu.be/</code>). YouTube&apos;s static image network (<code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded">i.ytimg.com</code>) stores four predictable JPEG variants for that ID:
        </p>
        <div className="overflow-x-auto border border-slate-200 rounded-2xl bg-white shadow-xs">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-100 text-xs uppercase font-bold text-slate-800 border-b border-slate-200">
              <tr>
                <th scope="col" className="px-5 py-3.5">Filename</th>
                <th scope="col" className="px-5 py-3.5">Pixel Resolution</th>
                <th scope="col" className="px-5 py-3.5">Frame Ratio</th>
                <th scope="col" className="px-5 py-3.5">Best Practical Use</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              <tr>
                <td className="px-5 py-3.5 font-mono text-xs font-bold text-slate-900">maxresdefault.jpg</td>
                <td className="px-5 py-3.5">1280 × 720 px (up to 1920 × 1080)</td>
                <td className="px-5 py-3.5 text-emerald-700 font-semibold">16:9 Clean</td>
                <td className="px-5 py-3.5">Channel backups, presentations, full-size embeds</td>
              </tr>
              <tr>
                <td className="px-5 py-3.5 font-mono text-xs font-bold text-slate-900">sddefault.jpg</td>
                <td className="px-5 py-3.5">640 × 480 px</td>
                <td className="px-5 py-3.5">4:3 Letterboxed</td>
                <td className="px-5 py-3.5">Legacy 4:3 player embeds</td>
              </tr>
              <tr>
                <td className="px-5 py-3.5 font-mono text-xs font-bold text-slate-900">hqdefault.jpg</td>
                <td className="px-5 py-3.5">480 × 360 px</td>
                <td className="px-5 py-3.5">4:3 Letterboxed</td>
                <td className="px-5 py-3.5">Universal fallback present on every upload since 2005</td>
              </tr>
              <tr>
                <td className="px-5 py-3.5 font-mono text-xs font-bold text-slate-900">mqdefault.jpg</td>
                <td className="px-5 py-3.5">320 × 180 px</td>
                <td className="px-5 py-3.5 text-emerald-700 font-semibold">16:9 Clean</td>
                <td className="px-5 py-3.5">Compact cards &amp; un-letterboxed fallback for old SD videos</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section id="step-by-step-save" className="space-y-4 scroll-mt-20">
        <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
          2. Step-by-Step: Grabbing the Full-Resolution Cover Image
        </h2>
        <div className="grid md:grid-cols-3 gap-5">
          {steps.map((step, idx) => (
            <div
              key={step.name}
              className="p-5 rounded-2xl border border-slate-200 bg-slate-50"
            >
              <span className="inline-flex w-8 h-8 rounded-lg bg-slate-900 text-white text-xs font-bold items-center justify-center">
                0{idx + 1}
              </span>
              <h3 className="font-bold text-slate-900 text-base mt-3 mb-1.5">
                {step.name}
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                {step.text}
              </p>
            </div>
          ))}
        </div>
        <p className="text-sm text-slate-600 leading-relaxed">
          Unlike video extraction, our{" "}
          <Link href="/youtube-thumbnail-downloader" className="text-red-700 font-semibold hover:underline">
            YouTube Thumbnail Downloader
          </Link>{" "}
          renders all four JPEG cards the instant you paste a valid link—before you even press the submit button.
        </p>
      </section>

      <section id="letterboxing-placeholders" className="space-y-4 scroll-mt-20">
        <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
          3. Solving Black Letterbox Bars &amp; Gray 120×90 Placeholders
        </h2>
        <div className="grid md:grid-cols-2 gap-6">
          <div className="p-6 rounded-2xl border border-slate-200 bg-white space-y-2">
            <h3 className="font-bold text-slate-900 text-base">
              Why Black Bars Appear on 480×360 &amp; 640×480 Files
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              In YouTube&apos;s early years, CRT monitors used a 4:3 aspect ratio. To preserve backward compatibility with old RSS readers and embeds, YouTube still pads 16:9 artwork with horizontal black bars inside <code className="text-xs bg-slate-100 px-1 py-0.5 rounded">hqdefault.jpg</code> and <code className="text-xs bg-slate-100 px-1 py-0.5 rounded">sddefault.jpg</code>. Stick to <code className="text-xs bg-slate-100 px-1 py-0.5 rounded">maxresdefault.jpg</code> for clean edge-to-edge 16:9 artwork.
            </p>
          </div>
          <div className="p-6 rounded-2xl border border-slate-200 bg-white space-y-2">
            <h3 className="font-bold text-slate-900 text-base">
              When Older Videos Lack an HD Cover
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              If an archival video was uploaded at 360p or 480p without a custom cover, YouTube returns a tiny 120×90 gray three-dot icon at the <code className="text-xs bg-slate-100 px-1 py-0.5 rounded">maxresdefault</code> URL. Our preview grid inspects <code className="text-xs bg-slate-100 px-1 py-0.5 rounded">naturalWidth</code> in real time and flags missing tiers so you never save a broken placeholder.
            </p>
          </div>
        </div>
      </section>

      <section id="shorts-and-copyright" className="p-6 rounded-2xl border border-slate-200 bg-slate-50 space-y-3 scroll-mt-20">
        <h2 className="text-xl font-bold text-slate-900">
          4. YouTube Shorts Thumbnails &amp; Responsible Design Use
        </h2>
        <p className="text-sm text-slate-600 leading-relaxed">
          You can paste <code className="text-xs bg-white px-1.5 py-0.5 rounded">youtube.com/shorts/...</code> links into the{" "}
          <Link href="/youtube-thumbnail-downloader" className="text-red-700 font-semibold hover:underline">
            YouTube Thumbnail Downloader
          </Link>{" "}
          as well. Note that YouTube stores auto-captured Shorts frames centered inside a 16:9 JPEG canvas on <code className="text-xs bg-white px-1.5 py-0.5 rounded">i.ytimg.com</code> unless a custom frame was uploaded via desktop Studio. If you need the actual vertical video file, use our{" "}
          <Link href="/youtube-shorts-downloader" className="text-red-700 font-semibold hover:underline">
            YouTube Shorts Downloader
          </Link>{" "}
          or our main{" "}
          <Link href="/" className="text-red-700 font-semibold hover:underline">
            YouTube Video Downloader
          </Link>
          . Always respect creator copyright—never reuse another channel&apos;s custom thumbnail design on your own uploads.
        </p>
      </section>
    </TutorialLayout>
  );
}

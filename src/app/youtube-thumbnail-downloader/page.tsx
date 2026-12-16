import { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/Breadcrumbs";
import Downloader from "@/components/Downloader";
import StructuredData, { type FAQEntry } from "@/components/StructuredData";
import FAQSection from "@/components/FAQSection";
import RelatedTools from "@/components/RelatedTools";
import { buildPageMetadata, siteConfig } from "@/lib/seo-config";

export const metadata: Metadata = buildPageMetadata({
  title: "YouTube Thumbnail Downloader - HD Cover Images",
  description:
    "Preview and download original YouTube video and Shorts thumbnails in HD 1280x720 (maxresdefault), SD 640x480, HQ 480x360, and MQ 320x180 JPEG formats.",
  path: "/youtube-thumbnail-downloader",
  ogTitle: "YouTube Thumbnail Downloader - Save HD maxresdefault Cover Images",
  ogDescription:
    "Instant YouTube thumbnail grabber for all four official JPEG resolution tiers (maxresdefault 1280x720 HD, sddefault, hqdefault, mqdefault).",
  twitterTitle: "YouTube Thumbnail Downloader - HD Cover Grabber",
  twitterDescription:
    "Preview and save high-resolution YouTube video thumbnails in native 1280x720 maxresdefault JPEG format.",
});

const thumbnailFaqs: FAQEntry[] = [
  {
    question: "How do I download a YouTube thumbnail in maximum HD resolution?",
    answer:
      "Paste any public YouTube video or Shorts URL into the input box above. As soon as the 11-character video ID is detected, all four official JPEG tiers (starting with maxresdefault.jpg) render immediately with live pixel dimension detection so you can preview and save the source image.",
  },
  {
    question: "What are the real native pixel dimensions of YouTube's maxresdefault.jpg?",
    answer:
      "YouTube recommends creators upload custom 16:9 thumbnails at 1280×720 pixels (minimum width 640px) and caps file sizes at 2MB. Therefore, maxresdefault.jpg is most commonly 1280×720 pixels, or 1920×1080 pixels when an auto-generated frame or 1080p custom frame is stored. Any website advertising '4K YouTube thumbnails' is simply upscaling a 720p or 1080p source JPEG.",
  },
  {
    question: "Why do hqdefault (480×360) and sddefault (640×480) have black bars on the top and bottom?",
    answer:
      "Both sddefault.jpg (640×480) and hqdefault.jpg (480×360) use a legacy 4:3 container ratio, so YouTube adds top and bottom black letterbox bars to 16:9 widescreen artwork. If you need a clean 16:9 widescreen image without black bars, always download maxresdefault.jpg (HD 16:9) or mqdefault.jpg (320×180 16:9).",
  },
  {
    question: "Why does maxresdefault.jpg sometimes show a small gray placeholder?",
    answer:
      "YouTube only generates a maxresdefault.jpg file if the creator uploaded a high-definition custom image or if the video itself was uploaded in at least 720p HD. When maxresdefault does not exist, YouTube returns a 120×90 gray placeholder. Our tool detects this automatically and alerts you to download hqdefault.jpg (480×360) or mqdefault.jpg (320×180) instead.",
  },
  {
    question: "Can I use downloaded YouTube thumbnails in my own projects?",
    answer:
      "Video thumbnails are protected by copyright owned by the creator or channel. Downloading thumbnails is useful for archiving your own channel artwork, design moodboards, research, or fair-use commentary, but you should never re-upload another creator's thumbnail as your own without permission.",
  },
];

const thumbnailHowToSteps = [
  {
    name: "Paste Any YouTube Video or Shorts Link",
    text: "Copy the URL of a public YouTube video or Short and paste it into the search field above.",
  },
  {
    name: "Compare All 4 Resolution Tiers & Live Dimensions",
    text: "Preview the Maximum Resolution (16:9 HD), SD (640×480), HQ (480×360), and MQ (320×180 16:9) thumbnails side by side with automatic missing-tier detection.",
  },
  {
    name: "Save the Original JPEG File",
    text: "Click the download button under your chosen resolution to open or save the uncompressed source JPEG.",
  },
];

export default function YouTubeThumbnailPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <StructuredData
        type="tool"
        toolName="YouTube Thumbnail Downloader"
        toolDescription="Preview and download YouTube video and Shorts thumbnails in HD 1280x720 (maxresdefault), 640x480, 480x360, and 320x180 JPEG formats."
        canonicalPath="/youtube-thumbnail-downloader"
        breadcrumbs={[
          { name: "Home", item: siteConfig.url },
          {
            name: "YouTube Thumbnail Downloader",
            item: `${siteConfig.url}/youtube-thumbnail-downloader`,
          },
        ]}
        faqs={thumbnailFaqs}
        howToTitle="How to Download Full-Resolution YouTube Thumbnails"
        howToSteps={thumbnailHowToSteps}
      />

      <div className="bg-slate-50 border-b border-slate-200/70">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            {
              label: "YouTube Thumbnail Downloader",
              href: "/youtube-thumbnail-downloader",
            },
          ]}
        />
      </div>

      <Downloader
        platform="youtube"
        initialKind="video"
        showThumbnailGrid={true}
        title="YouTube Thumbnail Downloader"
        badge="HD maxresdefault • All 4 Official JPEG Tiers • Live Dimension Check"
        description="Paste any YouTube video or Shorts URL to immediately preview and download all 4 official thumbnail resolutions (16:9 HD maxresdefault, SD, HQ, and 16:9 MQ)."
        chips={["1280×720 HD (maxresdefault)", "640×480 (sddefault)", "480×360 (hqdefault)", "320×180 (mqdefault 16:9)", "Original CDN JPEG"]}
      />

      <section className="py-14 sm:py-16 bg-white px-4 border-b border-slate-200">
        <div className="max-w-5xl mx-auto space-y-12">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Technical Reference: YouTube Thumbnail Resolutions &amp; Aspect Ratios
            </h2>
            <p className="mt-4 text-slate-600 leading-relaxed text-sm sm:text-base">
              Every public YouTube video generates four static JPEG cover images hosted on YouTube&apos;s <code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded">i.ytimg.com/vi/VIDEO_ID/</code> content delivery network. Our thumbnail grabber extracts the 11-character video ID as soon as you paste a link, inspects the actual pixel dimensions returned by the CDN, and warns you if an older standard-definition video lacks the <code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded">maxresdefault.jpg</code> tier.
            </p>
          </div>

          <div className="overflow-x-auto border border-slate-200 rounded-2xl bg-white shadow-xs">
            <table className="w-full text-left text-sm text-slate-600">
              <thead className="bg-slate-100 text-xs uppercase font-bold text-slate-800 border-b border-slate-200">
                <tr>
                  <th scope="col" className="px-5 py-4">Thumbnail Tier</th>
                  <th scope="col" className="px-5 py-4">CDN Filename</th>
                  <th scope="col" className="px-5 py-4">Native Dimensions</th>
                  <th scope="col" className="px-5 py-4">Aspect Ratio</th>
                  <th scope="col" className="px-5 py-4">Letterboxing &amp; Availability</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                <tr>
                  <td className="px-5 py-4 font-bold text-slate-900">Maximum Resolution</td>
                  <td className="px-5 py-4"><code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded">maxresdefault.jpg</code></td>
                  <td className="px-5 py-4">1280 × 720 px (standard 16:9 HD)</td>
                  <td className="px-5 py-4">16:9 Widescreen</td>
                  <td className="px-5 py-4">No black bars; present on HD uploads &amp; custom thumbnails</td>
                </tr>
                <tr>
                  <td className="px-5 py-4 font-bold text-slate-900">Standard Definition</td>
                  <td className="px-5 py-4"><code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded">sddefault.jpg</code></td>
                  <td className="px-5 py-4">640 × 480 px</td>
                  <td className="px-5 py-4">4:3 Container</td>
                  <td className="px-5 py-4">Includes top/bottom black letterbox bars on 16:9 videos</td>
                </tr>
                <tr>
                  <td className="px-5 py-4 font-bold text-slate-900">High Quality</td>
                  <td className="px-5 py-4"><code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded">hqdefault.jpg</code></td>
                  <td className="px-5 py-4">480 × 360 px</td>
                  <td className="px-5 py-4">4:3 Container</td>
                  <td className="px-5 py-4">Guaranteed to exist on 100% of public YouTube videos</td>
                </tr>
                <tr>
                  <td className="px-5 py-4 font-bold text-slate-900">Medium Quality</td>
                  <td className="px-5 py-4"><code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded">mqdefault.jpg</code></td>
                  <td className="px-5 py-4">320 × 180 px</td>
                  <td className="px-5 py-4">16:9 Widescreen</td>
                  <td className="px-5 py-4">No black bars; best un-letterboxed fallback when MaxRes is absent</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {thumbnailHowToSteps.map((step, idx) => (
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

          <div className="grid md:grid-cols-2 gap-6">
            <div className="p-6 rounded-2xl border border-slate-200 bg-slate-50/70 text-sm text-slate-600 leading-relaxed">
              <h2 className="text-lg font-bold text-slate-900 mb-2.5">
                Troubleshooting Missing HD Covers &amp; Black Bars
              </h2>
              <ul className="space-y-2 list-disc pl-4">
                <li>
                  <strong>Gray 120×90 placeholder on MaxRes:</strong> Videos uploaded below 720p without custom cover art do not generate <code className="text-xs bg-white px-1 py-0.5 rounded">maxresdefault.jpg</code>. Select <code className="text-xs bg-white px-1 py-0.5 rounded">hqdefault.jpg</code> or <code className="text-xs bg-white px-1 py-0.5 rounded">mqdefault.jpg</code> instead.
                </li>
                <li>
                  <strong>Removing top &amp; bottom letterbox bars:</strong> Avoid the 4:3 <code className="text-xs bg-white px-1 py-0.5 rounded">sddefault</code> and <code className="text-xs bg-white px-1 py-0.5 rounded">hqdefault</code> files when you need clean 16:9 framing. Read our{" "}
                  <Link href="/tutorials/how-to-save-youtube-thumbnails-in-full-resolution" className="text-red-700 font-semibold hover:underline">
                    How to Save YouTube Thumbnails in Full Resolution tutorial
                  </Link>{" "}
                  for full CDN details.
                </li>
                <li>
                  <strong>Need the actual video or Short too?</strong> Click <strong>Fetch Thumbnails</strong> above or switch to our{" "}
                  <Link href="/" className="text-red-700 font-semibold hover:underline">
                    YouTube Video Downloader
                  </Link>{" "}
                  and{" "}
                  <Link href="/youtube-shorts-downloader" className="text-red-700 font-semibold hover:underline">
                    YouTube Shorts Downloader
                  </Link>
                  .
                </li>
              </ul>
            </div>

            <div className="p-6 rounded-2xl border border-slate-200 bg-slate-50/70 text-sm text-slate-600 leading-relaxed space-y-3">
              <h2 className="text-lg font-bold text-slate-900">
                Browser Privacy &amp; Artwork Copyright Rules
              </h2>
              <p>
                <strong>Client-Side Previewing:</strong> Thumbnail previews render directly in your browser from YouTube&apos;s public <code className="text-xs bg-white px-1 py-0.5 rounded">i.ytimg.com</code> CDN once the 11-character video ID is parsed, with zero server tracking or registration. Review our{" "}
                <Link href="/privacy" className="text-red-700 font-semibold hover:underline">
                  Privacy Policy
                </Link>
                .
              </p>
              <p>
                <strong>Artwork Ownership:</strong> Custom channel thumbnails, illustrations, and photography remain copyrighted by the creator. Use saved cover images only to recover your own channel assets, assemble internal design reference boards, or conduct lawful fair-use commentary under our{" "}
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
        faqs={thumbnailFaqs}
        title="YouTube Thumbnail Downloader — Frequently Asked Questions"
        subtitle="Answers about native 1280×720 vs 1920×1080 dimensions, 4:3 letterboxing, and missing maxresdefault files."
      />

      <RelatedTools currentPath="/youtube-thumbnail-downloader" />
    </div>
  );
}

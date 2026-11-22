import { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/Breadcrumbs";
import StructuredData from "@/components/StructuredData";
import { siteConfig } from "@/lib/seo-config";

export const metadata: Metadata = {
  title: "Privacy Policy - Data Handling & Streaming Security",
  description:
    "Review the YTDL Privacy Policy. Learn how video and audio URLs are streamed in real time, how temporary metadata caching works, and how we protect your privacy.",
  alternates: {
    canonical: "/privacy",
  },
  openGraph: {
    title: "Privacy Policy - YTDL Video & Audio Downloader",
    description:
      "Transparent privacy documentation covering real-time media streaming, temporary cache expiration, and zero account requirements.",
    url: `${siteConfig.url}/privacy`,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Privacy Policy - YTDL",
    description: "Learn how YTDL handles video URLs and protects user privacy.",
  },
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-white text-slate-900 pb-16">
      <StructuredData
        type="page"
        canonicalPath="/privacy"
        toolName="Privacy Policy"
        toolDescription="Privacy policy and data handling documentation for YTDL."
        breadcrumbs={[
          { name: "Home", item: siteConfig.url },
          { name: "Privacy Policy", item: `${siteConfig.url}/privacy` },
        ]}
      />

      <div className="bg-slate-50 border-b border-slate-200/70">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Privacy Policy", href: "/privacy" },
          ]}
        />
      </div>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mb-4">
          Privacy Policy
        </h1>
        <p className="text-slate-600 leading-relaxed mb-8">
          Last updated: October 15, 2026. At YTDL, your privacy and digital security are core engineering priorities. This policy explains what data is processed when you use our{" "}
          <Link href="/" className="text-red-600 font-semibold hover:underline">
            YouTube Video Downloader
          </Link>
          ,{" "}
          <Link href="/tiktok-video-downloader" className="text-red-600 font-semibold hover:underline">
            TikTok Video Downloader
          </Link>
          , and related tools.
        </p>

        <section className="space-y-6 text-slate-700 leading-relaxed">
          <div>
            <h2 className="text-xl font-bold text-slate-900 mb-2">
              1. No Account Registration or Personal Identity Tracking
            </h2>
            <p className="text-slate-600 text-sm leading-relaxed">
              We do not require user accounts, email addresses, payment information, or third-party advertising cookies to use our downloader tools.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-slate-900 mb-2">
              2. Real-Time Processing of Media URLs &amp; Ephemeral Caching
            </h2>
            <p className="text-slate-600 text-sm leading-relaxed">
              When you paste a public YouTube or TikTok URL, our server inspects the stream metadata using <code className="text-xs bg-slate-100 px-1 py-0.5 rounded">yt-dlp</code> and caches the stream manifest in temporary storage (<code className="text-xs bg-slate-100 px-1 py-0.5 rounded">/tmp/ytdl-info-cache</code>) for up to 20 minutes so your subsequent download request starts immediately. Downloaded video and audio streams are piped directly through <code className="text-xs bg-slate-100 px-1 py-0.5 rounded">FFmpeg</code> to your browser and are never permanently stored on our disk drives.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-slate-900 mb-2">
              3. Browser-Local Download History (localStorage)
            </h2>
            <p className="text-slate-600 text-sm leading-relaxed">
              For your convenience, YTDL can display a list of your recent downloads using your web browser&apos;s local storage (<code className="text-xs bg-slate-100 px-1 py-0.5 rounded">localStorage</code>). This history stays exclusively inside your own browser on your device, is never transmitted to or stored in any server database, and can be cleared with one click at any time.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-slate-900 mb-2">
              4. Third-Party Media Platforms
            </h2>
            <p className="text-slate-600 text-sm leading-relaxed">
              Our service fetches public stream manifests from YouTube and TikTok when requested by a user. When you preview thumbnails directly from <code className="text-xs bg-slate-100 px-1 py-0.5 rounded">i.ytimg.com</code> or TikTok CDNs, those platforms&apos; respective privacy policies apply.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-slate-900 mb-2">
              5. Contact Information
            </h2>
            <p className="text-slate-600 text-sm leading-relaxed">
              If you have any questions about this Privacy Policy, please visit our{" "}
              <Link href="/contact" className="text-red-600 font-semibold hover:underline">
                Contact page
              </Link>{" "}
              or email us at{" "}
              <a
                href={`mailto:${siteConfig.contactEmail}`}
                className="text-red-600 font-semibold hover:underline"
              >
                {siteConfig.contactEmail}
              </a>
              .
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}

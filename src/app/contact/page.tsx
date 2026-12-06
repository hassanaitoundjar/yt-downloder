import { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/Breadcrumbs";
import StructuredData from "@/components/StructuredData";
import { buildPageMetadata, siteConfig } from "@/lib/seo-config";

export const metadata: Metadata = buildPageMetadata({
  title: "Contact Us - Technical Support & Bug Reports",
  description:
    "Contact the YTDL team for technical support, stream extraction bug reports, feedback, or copyright inquiries about our video and audio tools.",
  path: "/contact",
  ogTitle: "Contact Us - YTDL Support & Feedback",
  ogDescription:
    "Get in touch with the YTDL team for technical support, bug reports, or copyright inquiries.",
  twitterTitle: "Contact YTDL Support",
  twitterDescription:
    "Reach out to the YTDL team for download troubleshooting and feedback.",
  useDefaultSocialImages: true,
  socialImageAlt: "Contact YTDL Technical Support",
});

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-white text-slate-900 pb-16">
      <StructuredData
        type="page"
        canonicalPath="/contact"
        toolName="Contact Us"
        toolDescription="Contact the YTDL team for technical support, troubleshooting, or inquiries."
        breadcrumbs={[
          { name: "Home", item: siteConfig.url },
          { name: "Contact Us", item: `${siteConfig.url}/contact` },
        ]}
      />

      <div className="bg-slate-50 border-b border-slate-200/70">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Contact Us", href: "/contact" },
          ]}
        />
      </div>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mb-4">
          Contact Us
        </h1>
        <p className="text-slate-600 leading-relaxed mb-8">
          Have questions, suggestions, or experiencing an issue with a YouTube or TikTok download? Check our{" "}
          <Link href="/faq" className="text-red-600 font-semibold hover:underline">
            Frequently Asked Questions
          </Link>{" "}
          and{" "}
          <Link href="/how-to-download-videos" className="text-red-600 font-semibold hover:underline">
            How-To Guide
          </Link>
          , or reach out to our team directly below.
        </p>

        <div className="bg-slate-50 p-6 md:p-8 rounded-2xl border border-slate-200 space-y-6">
          <div>
            <h2 className="text-lg font-bold text-slate-900 mb-1">Email Support</h2>
            <p className="text-slate-600 text-sm">
              You can reach our technical and legal support team directly at{" "}
              <a
                href={`mailto:${siteConfig.contactEmail}`}
                className="text-red-600 font-semibold hover:underline"
              >
                {siteConfig.contactEmail}
              </a>
              .
            </p>
          </div>

          <div className="pt-4 border-t border-slate-200">
            <h2 className="text-lg font-bold text-slate-900 mb-1">
              Download Troubleshooting Checklist
            </h2>
            <p className="text-slate-600 text-sm leading-relaxed">
              When reporting a stream extraction or download issue, please include:
            </p>
            <ul className="list-disc pl-5 mt-2 space-y-1.5 text-sm text-slate-600">
              <li>The public YouTube or TikTok URL that encountered an error</li>
              <li>Which tool page you used (e.g.,{" "}
                <Link href="/" className="text-red-600 hover:underline">YouTube Downloader</Link>,{" "}
                <Link href="/youtube-shorts-downloader" className="text-red-600 hover:underline">Shorts Downloader</Link>,{" "}
                <Link href="/youtube-to-mp3" className="text-red-600 hover:underline">YouTube to MP3</Link>, or{" "}
                <Link href="/tiktok-video-downloader" className="text-red-600 hover:underline">TikTok Downloader</Link>)
              </li>
              <li>Your operating system and browser version (e.g., Chrome on Windows, Safari on iOS)</li>
              <li>The selected video resolution or audio format and any error toast displayed</li>
            </ul>
          </div>

          <div className="pt-4 border-t border-slate-200">
            <h2 className="text-lg font-bold text-slate-900 mb-1">
              Copyright, Fair Use &amp; Privacy Inquiries
            </h2>
            <p className="text-slate-600 text-sm leading-relaxed">
              YTDL operates as a stateless browser streaming utility and stores zero permanent media files on its servers. For intellectual property questions or data-handling details, please review our{" "}
              <Link href="/terms" className="text-red-600 font-semibold hover:underline">
                Terms of Service
              </Link>{" "}
              and{" "}
              <Link href="/privacy" className="text-red-600 font-semibold hover:underline">
                Privacy Policy
              </Link>{" "}
              before emailing our team.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

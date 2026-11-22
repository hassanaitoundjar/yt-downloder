import { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/Breadcrumbs";
import StructuredData from "@/components/StructuredData";
import { siteConfig } from "@/lib/seo-config";

export const metadata: Metadata = {
  title: "Terms of Service - Copyright, Fair Use & Legal Guidelines",
  description:
    "Terms and conditions for using the YTDL YouTube and TikTok video, audio, and thumbnail download tools. Review permitted personal and fair-use guidelines.",
  alternates: {
    canonical: "/terms",
  },
  openGraph: {
    title: "Terms of Service - YTDL",
    description:
      "Terms and conditions governing the use of YTDL online video and audio downloader tools.",
    url: `${siteConfig.url}/terms`,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Terms of Service - YTDL",
    description: "Copyright, fair use, and permitted usage terms for YTDL.",
  },
};

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-white text-slate-900 pb-16">
      <StructuredData
        type="page"
        canonicalPath="/terms"
        toolName="Terms of Service"
        toolDescription="Terms of Service and copyright compliance rules for YTDL."
        breadcrumbs={[
          { name: "Home", item: siteConfig.url },
          { name: "Terms of Service", item: `${siteConfig.url}/terms` },
        ]}
      />

      <div className="bg-slate-50 border-b border-slate-200/70">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Terms of Service", href: "/terms" },
          ]}
        />
      </div>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mb-4">
          Terms of Service
        </h1>
        <p className="text-slate-600 leading-relaxed mb-8">
          Last updated: October 15, 2026. By accessing and using YTDL (including our{" "}
          <Link href="/" className="text-red-600 font-semibold hover:underline">
            YouTube Video Downloader
          </Link>
          ,{" "}
          <Link href="/youtube-shorts-downloader" className="text-red-600 font-semibold hover:underline">
            YouTube Shorts Downloader
          </Link>
          ,{" "}
          <Link href="/youtube-to-mp3" className="text-red-600 font-semibold hover:underline">
            YouTube to MP3 Converter
          </Link>
          ,{" "}
          <Link href="/youtube-thumbnail-downloader" className="text-red-600 font-semibold hover:underline">
            Thumbnail Downloader
          </Link>
          , and{" "}
          <Link href="/tiktok-video-downloader" className="text-red-600 font-semibold hover:underline">
            TikTok Video Downloader
          </Link>
          ), you agree to comply with the terms set forth below.
        </p>

        <section className="space-y-6 text-slate-700 leading-relaxed">
          <div>
            <h2 className="text-xl font-bold text-slate-900 mb-2">
              1. Permitted Personal &amp; Educational Use
            </h2>
            <p className="text-slate-600 text-sm leading-relaxed">
              YTDL is a technical utility provided for archiving your own uploaded content, downloading public-domain or Creative Commons licensed videos, and personal, non-commercial educational or fair-use research. You agree not to use YTDL to infringe upon the copyright or intellectual property rights of content creators.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-slate-900 mb-2">
              2. User Responsibility for Copyright Compliance
            </h2>
            <p className="text-slate-600 text-sm leading-relaxed">
              Users are solely responsible for checking the license status of any media they download and ensuring compliance with applicable local and international copyright laws, as well as the Terms of Service of the source platform (such as YouTube or TikTok). Do not redistribute, re-upload, or monetize third-party content without explicit authorization from the copyright owner.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-slate-900 mb-2">
              3. No Circumvention of Access Controls
            </h2>
            <p className="text-slate-600 text-sm leading-relaxed">
              YTDL only inspects publicly accessible URLs. You may not use this software to attempt to access private videos, subscriber-only content, or DRM-encrypted media streams.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-slate-900 mb-2">
              4. Disclaimer of Warranties &amp; Independence
            </h2>
            <p className="text-slate-600 text-sm leading-relaxed">
              The service is provided on an &ldquo;AS IS&rdquo; and &ldquo;AS AVAILABLE&rdquo; basis without warranties of any kind. YTDL is an independent project and is not affiliated with, endorsed by, or sponsored by YouTube, Google LLC, TikTok, or ByteDance Ltd.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-slate-900 mb-2">
              5. Contact &amp; Legal Inquiries
            </h2>
            <p className="text-slate-600 text-sm leading-relaxed">
              For copyright or legal inquiries, please contact us via our{" "}
              <Link href="/contact" className="text-red-600 font-semibold hover:underline">
                Contact page
              </Link>{" "}
              or email{" "}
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

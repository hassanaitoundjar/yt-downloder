import { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/Breadcrumbs";
import StructuredData from "@/components/StructuredData";
import RelatedTools from "@/components/RelatedTools";
import {
  buildPageMetadata,
  educationalGuides,
  siteConfig,
  tutorialArticles,
} from "@/lib/seo-config";

export const metadata: Metadata = buildPageMetadata({
  title: "Video & Audio Download Tutorials - HD Guides",
  description:
    "Step-by-step tutorials for downloading YouTube Shorts in HD, saving TikTok videos without watermarks, grabbing full-res thumbnails, and extracting MP3 audio.",
  path: "/tutorials",
  ogTitle: "Video & Audio Download Tutorials - Shorts, TikTok, Thumbnails & MP3",
  ogDescription:
    "Practical guides for saving 1080p YouTube Shorts, unwatermarked TikTok videos, 1280x720 thumbnails, and high-fidelity MP3/M4A audio.",
  twitterTitle: "Video & Audio Download Tutorials - Step-by-Step Guides",
  twitterDescription:
    "Practical tutorials on HD video extraction, watermark-free TikTok streams, full-resolution thumbnails, and audio codecs.",
});

export default function TutorialsHubPage() {
  return (
    <div className="flex flex-col min-h-screen bg-white text-slate-900">
      <StructuredData
        type="page"
        toolName="Video & Audio Download Tutorials"
        toolDescription="Practical tutorials and codec references for downloading YouTube Shorts, TikTok videos without watermarks, HD thumbnails, and MP3/M4A audio."
        canonicalPath="/tutorials"
        breadcrumbs={[
          { name: "Home", item: siteConfig.url },
          { name: "Tutorials", item: `${siteConfig.url}/tutorials` },
        ]}
      />

      <div className="bg-slate-50 border-b border-slate-200/70">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Tutorials", href: "/tutorials" },
          ]}
        />
      </div>

      <section className="py-12 sm:py-16 px-4">
        <div className="max-w-5xl mx-auto space-y-14">
          <header className="border-b border-slate-200 pb-8 max-w-3xl">
            <span className="text-xs font-bold uppercase tracking-wider text-red-700 bg-red-50 border border-red-100 rounded-full px-3 py-1">
              Tutorials &amp; Format Documentation
            </span>
            <h1 className="mt-4 text-3xl sm:text-4xl md:text-5xl font-black text-slate-900 tracking-tight leading-tight">
              Video &amp; Audio Download Tutorials
            </h1>
            <p className="mt-4 text-base sm:text-lg text-slate-600 leading-relaxed">
              Clear, step-by-step guides explaining how browser-based media extraction works across YouTube, YouTube Shorts, and TikTok—from preserving 9:16 portrait resolution and clean playback streams to choosing lossless-remuxed containers and native audio codecs.
            </p>
          </header>

          {/* Featured Step-by-Step Tool Tutorials */}
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
                Step-by-Step Tool Walkthroughs
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Practical instructions paired directly with each specialized downloader utility.
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              {tutorialArticles.map((article) => (
                <article
                  key={article.href}
                  className="flex flex-col justify-between p-6 rounded-2xl border border-slate-200 bg-slate-50/70 hover:bg-white hover:border-red-500 transition-all"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-red-700 bg-red-50 border border-red-100 rounded-full px-2.5 py-0.5">
                        {article.badge}
                      </span>
                      {article.readTime && (
                        <span className="text-xs text-slate-500 font-medium">
                          {article.readTime}
                        </span>
                      )}
                    </div>
                    <h3 className="text-lg sm:text-xl font-bold text-slate-900 mb-2">
                      <Link
                        href={article.href}
                        className="hover:text-red-600 transition-colors"
                      >
                        {article.title}
                      </Link>
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {article.description}
                    </p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-slate-200/80 flex flex-wrap items-center justify-between gap-3 text-xs font-bold">
                    <Link
                      href={article.href}
                      className="text-slate-900 hover:text-red-600 transition-colors"
                    >
                      Read Tutorial →
                    </Link>
                    {article.targetToolHref && article.targetToolLabel && (
                      <Link
                        href={article.targetToolHref}
                        className="text-red-700 hover:underline"
                      >
                        Use {article.targetToolLabel}
                      </Link>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </div>

          {/* Deep Technical & Cross-Device References */}
          <div className="space-y-6 pt-4 border-t border-slate-200">
            <div>
              <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
                Codec &amp; Cross-Device Engineering Guides
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Reference tables covering DASH stream remuxing, video editing timelines, iOS Safari file transfers, and psychoacoustic audio bitrates.
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-5">
              {educationalGuides.map((guide) => (
                <article
                  key={guide.href}
                  className="flex flex-col justify-between p-5 rounded-2xl border border-slate-200 bg-white hover:border-red-500 transition-all"
                >
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-red-700">
                      {guide.badge}
                    </span>
                    <h3 className="text-base font-bold text-slate-900 mt-1.5 mb-2">
                      <Link
                        href={guide.href}
                        className="hover:text-red-600 transition-colors"
                      >
                        {guide.title}
                      </Link>
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {guide.description}
                    </p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-slate-100">
                    <Link
                      href={guide.href}
                      className="text-xs font-bold text-red-700 hover:underline"
                    >
                      Open Reference Guide →
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      <RelatedTools currentPath="/tutorials" />
    </div>
  );
}

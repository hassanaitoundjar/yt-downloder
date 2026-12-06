import { Metadata } from "next";
import Link from "next/link";
import { coreTools } from "@/lib/seo-config";

export const metadata: Metadata = {
  title: "404 - Page Not Found",
  description:
    "The requested page could not be found. Explore our free YouTube and TikTok video, audio, and thumbnail downloader tools.",
  openGraph: {
    title: "404 - Page Not Found | YTDL",
    description:
      "The requested page could not be found. Explore our free YouTube and TikTok video, audio, and thumbnail downloader tools.",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "404 - Page Not Found | YTDL",
    description:
      "The requested page could not be found. Explore our free YouTube and TikTok downloader tools.",
  },
};

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex flex-col justify-center py-16 px-4 bg-white text-slate-900">
      <div className="max-w-3xl mx-auto text-center">
        <span className="inline-block text-xs font-bold uppercase tracking-wider text-red-600 bg-red-50 border border-red-100 rounded-full px-3.5 py-1">
          HTTP 404 Error
        </span>
        <h1 className="mt-4 text-3xl sm:text-5xl font-black text-slate-900 tracking-tight">
          Page Not Found
        </h1>
        <p className="mt-4 text-base text-slate-600 max-w-xl mx-auto leading-relaxed">
          The URL you visited does not exist or may have been moved. Choose one of our active video or audio downloader tools below to continue.
        </p>

        <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-3 gap-4 text-left">
          {coreTools.map((tool) => (
            <Link
              key={tool.href}
              href={tool.href}
              className="p-5 rounded-2xl border border-slate-200 bg-slate-50 hover:bg-white hover:border-red-500 transition-all"
            >
              <div className="text-xs font-bold text-red-600 mb-1">{tool.badge}</div>
              <h2 className="font-bold text-slate-900 text-base mb-1">
                {tool.shortTitle}
              </h2>
              <p className="text-xs text-slate-600 leading-relaxed">
                {tool.description}
              </p>
            </Link>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <Link
            href="/"
            className="px-6 py-3 rounded-xl bg-slate-900 text-white text-sm font-bold hover:bg-slate-800 transition"
          >
            Back to Homepage
          </Link>
          <Link
            href="/how-to-download-videos"
            className="px-6 py-3 rounded-xl border border-slate-200 text-slate-700 text-sm font-bold hover:bg-slate-50 transition"
          >
            Read How-To Guide
          </Link>
        </div>
      </div>
    </div>
  );
}


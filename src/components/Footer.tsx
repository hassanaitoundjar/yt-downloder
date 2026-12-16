import Link from "next/link";
import { siteConfig } from "@/lib/seo-config";

export default function Footer() {
  return (
    <footer
      role="contentinfo"
      className="border-t border-slate-200 bg-slate-900 text-slate-400 mt-auto"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 lg:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-8 lg:gap-8">
          {/* Column 1: Brand Info */}
          <div className="sm:col-span-2 space-y-4">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 rounded"
              aria-label={`${siteConfig.name} Home`}
            >
              <span className="font-black text-2xl tracking-tight text-white">
                YTDL<span className="text-red-500">.</span>
              </span>
            </Link>
            <p className="text-sm text-slate-400 leading-relaxed max-w-sm">
              Free browser-based video and audio downloader on VideoGrabNow for public YouTube videos, YouTube Shorts,
              TikTok videos without watermarks, MP3/M4A/Opus audio tracks, and full-resolution cover thumbnails.
            </p>
            <div className="flex items-center gap-2 text-xs text-slate-400 pt-2">
              <span
                className="inline-block w-2 h-2 rounded-full bg-emerald-500"
                aria-hidden="true"
              />
              <span>On-the-fly streaming &amp; FFmpeg remuxing active</span>
            </div>
          </div>

          {/* Column 2: Downloader Tools */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-white mb-4">
              Downloader Tools
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/" className="hover:text-white transition-colors">
                  YouTube Video Downloader
                </Link>
              </li>
              <li>
                <Link
                  href="/youtube-shorts-downloader"
                  className="hover:text-white transition-colors"
                >
                  YouTube Shorts Downloader
                </Link>
              </li>
              <li>
                <Link
                  href="/youtube-to-mp3"
                  className="hover:text-white transition-colors"
                >
                  YouTube to MP3 Converter
                </Link>
              </li>
              <li>
                <Link
                  href="/youtube-thumbnail-downloader"
                  className="hover:text-white transition-colors"
                >
                  YouTube Thumbnail Downloader
                </Link>
              </li>
              <li>
                <Link
                  href="/tiktok-video-downloader"
                  className="hover:text-white transition-colors"
                >
                  TikTok Video Downloader
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Step-by-Step Tutorials */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-white mb-4">
              Tutorials
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link
                  href="/tutorials"
                  className="hover:text-white transition-colors"
                >
                  All Tutorials Hub
                </Link>
              </li>
              <li>
                <Link
                  href="/tutorials/how-to-download-youtube-shorts-in-hd"
                  className="hover:text-white transition-colors"
                >
                  Download YouTube Shorts in HD
                </Link>
              </li>
              <li>
                <Link
                  href="/tutorials/how-to-download-tiktok-videos-without-watermark"
                  className="hover:text-white transition-colors"
                >
                  TikTok Without Watermark Guide
                </Link>
              </li>
              <li>
                <Link
                  href="/tutorials/how-to-save-youtube-thumbnails-in-full-resolution"
                  className="hover:text-white transition-colors"
                >
                  Save Full-Res Thumbnails
                </Link>
              </li>
              <li>
                <Link
                  href="/tutorials/youtube-to-mp3-audio-quality-and-format-guide"
                  className="hover:text-white transition-colors"
                >
                  YouTube to MP3 Quality Guide
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Technical Format References */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-white mb-4">
              Format References
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link
                  href="/how-to-download-videos"
                  className="hover:text-white transition-colors"
                >
                  4K &amp; Mobile Saving Guide
                </Link>
              </li>
              <li>
                <Link
                  href="/mp4-vs-webm-video-formats"
                  className="hover:text-white transition-colors"
                >
                  MP4 vs WebM Resolutions
                </Link>
              </li>
              <li>
                <Link
                  href="/mp3-vs-m4a-audio-guide"
                  className="hover:text-white transition-colors"
                >
                  MP3 vs M4A vs Opus Codecs
                </Link>
              </li>
              <li>
                <Link href="/faq" className="hover:text-white transition-colors">
                  Frequently Asked Questions
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-white transition-colors">
                  About YTDL Architecture
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 5: Legal & Support */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-white mb-4">
              Legal &amp; Support
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/contact" className="hover:text-white transition-colors">
                  Contact Support
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-white transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-white transition-colors">
                  Terms of Service
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-slate-800 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>© 2026 {siteConfig.name} (VideoGrabNow). All rights reserved.</p>
          <p className="max-w-xl text-center md:text-right leading-relaxed text-slate-400">
            Disclaimer: {siteConfig.name} is an independent web utility and is not affiliated with, endorsed by,
            or officially connected with YouTube, Google LLC, TikTok, or ByteDance Ltd. Users are responsible for
            complying with copyright and fair-use laws.
          </p>
        </div>
      </div>
    </footer>
  );
}

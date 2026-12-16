"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { siteConfig } from "@/lib/seo-config";

export default function Header() {
  const pathname = usePathname();
  const [openForPath, setOpenForPath] = useState<string | null>(null);
  const mobileMenuOpen = openForPath === pathname;
  const setMobileMenuOpen = (open: boolean) =>
    setOpenForPath(open ? pathname : null);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenForPath(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileMenuOpen]);

  const navLinks = [
    { label: "YouTube Downloader", href: "/" },
    { label: "Shorts Downloader", href: "/youtube-shorts-downloader" },
    { label: "YouTube to MP3", href: "/youtube-to-mp3" },
    { label: "Thumbnail Grabber", href: "/youtube-thumbnail-downloader" },
    { label: "TikTok Downloader", href: "/tiktok-video-downloader" },
  ];

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-slate-900 focus:text-white focus:rounded-lg focus:shadow-xl focus:ring-2 focus:ring-red-500"
      >
        Skip to main content
      </a>

      <header
        role="banner"
        className="sticky top-0 z-40 w-full border-b border-slate-200/80 bg-white/95 backdrop-blur-md transition-colors"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-6">
              <Link
                href="/"
                className="flex items-center gap-1.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 rounded-lg py-1"
                aria-label={`${siteConfig.name} Home - Online Video Downloader`}
              >
                <span className="font-black text-2xl tracking-tight text-slate-900">
                  YTDL<span className="text-red-600">.</span>
                </span>
                <span className="hidden sm:inline-block text-[11px] font-semibold text-red-700 bg-red-50 border border-red-100 rounded-full px-2 py-0.5 ml-1">
                  FREE
                </span>
              </Link>
            </div>

            <nav
              aria-label="Primary navigation"
              className="hidden lg:flex items-center gap-1"
            >
              {navLinks.map((link) => {
                const active = isActive(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    aria-current={active ? "page" : undefined}
                    className={`px-3 py-2 rounded-lg text-sm font-medium transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 ${
                      active
                        ? "text-red-700 bg-red-50/80 font-semibold"
                        : "text-slate-700 hover:text-slate-900 hover:bg-slate-100/70"
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>

            <div className="hidden sm:flex items-center gap-2">
              <Link
                href="/tutorials"
                aria-current={isActive("/tutorials") ? "page" : undefined}
                className={`text-xs font-semibold px-3 py-1.5 rounded-lg transition focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 ${
                  isActive("/tutorials")
                    ? "text-red-700 bg-red-50"
                    : "text-slate-700 hover:text-slate-900 hover:bg-slate-100"
                }`}
              >
                Tutorials
              </Link>
              <Link
                href="/faq"
                aria-current={isActive("/faq") ? "page" : undefined}
                className={`text-xs font-semibold px-3 py-1.5 rounded-lg transition focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 ${
                  isActive("/faq")
                    ? "text-red-700 bg-red-50"
                    : "text-slate-700 hover:text-slate-900 hover:bg-slate-100"
                }`}
              >
                FAQ
              </Link>
            </div>

            <div className="flex items-center lg:hidden">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                aria-expanded={mobileMenuOpen}
                aria-controls="mobile-menu"
                aria-label={mobileMenuOpen ? "Close menu" : "Open main menu"}
                className="p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 transition min-h-[44px] min-w-[44px] flex items-center justify-center"
              >
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  {mobileMenuOpen ? (
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M6 18L18 6M6 6l12 12"
                    />
                  ) : (
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M4 6h16M4 12h16M4 18h16"
                    />
                  )}
                </svg>
              </button>
            </div>
          </div>
        </div>

        {mobileMenuOpen && (
          <div
            className="fixed inset-0 top-16 bg-slate-900/30 backdrop-blur-xs z-30 lg:hidden"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
        )}

        <nav
          id="mobile-menu"
          aria-label="Mobile navigation"
          className={`${
            mobileMenuOpen ? "block" : "hidden"
          } relative z-40 lg:hidden border-b border-slate-200 bg-white px-4 pt-3 pb-6 shadow-2xl space-y-2`}
        >
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-3 py-1">
            Download Tools
          </div>
          <div className="space-y-1">
            {navLinks.map((link) => {
              const active = isActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={`px-3.5 py-2.5 rounded-xl text-sm font-semibold transition min-h-[44px] flex items-center ${
                    active
                      ? "text-red-600 bg-red-50"
                      : "text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>

          <div className="pt-3 border-t border-slate-100 space-y-1">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-3 py-1">
              Tutorials &amp; Support
            </div>
            <Link
              href="/tutorials"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-100 min-h-[44px] flex items-center"
            >
              All Tutorials &amp; Format Guides
            </Link>
            <Link
              href="/how-to-download-videos"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-100 min-h-[44px] flex items-center"
            >
              How to Download Videos (4K &amp; Mobile)
            </Link>
            <Link
              href="/faq"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-100 min-h-[44px] flex items-center"
            >
              Frequently Asked Questions
            </Link>
            <Link
              href="/about"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-100 min-h-[44px] flex items-center"
            >
              About YTDL
            </Link>
            <Link
              href="/contact"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:text-slate-900 min-h-[44px] flex items-center"
            >
              Contact Support
            </Link>
          </div>
        </nav>
      </header>
    </>
  );
}

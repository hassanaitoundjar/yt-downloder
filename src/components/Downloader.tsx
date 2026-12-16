"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { coreTools } from "@/lib/seo-config";
import {
  isYouTubeUrl,
  isTikTokUrl,
  isSupportedVideoUrl,
  getYouTubeId,
  formatBytes,
  formatDuration,
} from "@/lib/utils";

type VideoFormat = {
  format_id: string;
  ext: string;
  resolution: string;
  height: number;
  fps: number;
  vcodec: string;
  acodec: string;
  filesize: number;
  tbr: number;
  hasAudio: boolean;
  hasVideo: boolean;
  note?: string;
};

type VideoInfo = {
  id: string;
  title: string;
  thumbnail: string | null;
  duration: number | null;
  uploader: string | null;
  view_count: number | null;
  platform?: "youtube" | "tiktok";
  webpage_url?: string;
  formats: { video: VideoFormat[]; audio: VideoFormat[] };
};

type LocalDownloadHistoryItem = {
  id: string;
  title: string;
  url: string;
  format_id: string | null;
  resolution: string | null;
  ext: string | null;
  file_size: number | null;
  created_at: number;
};

const HISTORY_STORAGE_KEY = "ytdl_download_history_v1";
const MAX_LOCAL_HISTORY = 25;

function readBrowserHistory(): LocalDownloadHistoryItem[] {
  try {
    if (typeof window === "undefined") return [];
    const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return (parsed as LocalDownloadHistoryItem[]).slice(0, MAX_LOCAL_HISTORY);
    }
  } catch {
    // ignore localStorage read errors
  }
  return [];
}

function saveBrowserHistoryItem(
  current: LocalDownloadHistoryItem[],
  entry: Omit<LocalDownloadHistoryItem, "id" | "created_at">,
): LocalDownloadHistoryItem[] {
  const nowMs = Date.now();
  const item: LocalDownloadHistoryItem = {
    ...entry,
    id: `${nowMs}-${current.length}`,
    created_at: Math.floor(nowMs / 1000),
  };
  const updated = [item, ...current].slice(0, MAX_LOCAL_HISTORY);
  try {
    if (typeof window !== "undefined") {
      window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(updated));
    }
  } catch {
    // ignore quota errors
  }
  return updated;
}

export interface DownloaderProps {
  platform?: "youtube" | "tiktok" | "any";
  initialKind?: "video" | "audio";
  title?: string;
  badge?: string;
  description?: string;
  placeholder?: string;
  supportedText?: string;
  chips?: string[];
  showThumbnailGrid?: boolean;
}

export default function Downloader({
  platform = "youtube",
  initialKind = "video",
  title = "YouTube Video Downloader",
  badge = "Free Online Tool • No Sign-Up Required",
  description = "Download public YouTube videos in 4K, 1080p, 720p MP4, WebM, or extract MP3 audio directly in your browser.",
  placeholder,
  supportedText,
  chips,
  showThumbnailGrid = false,
}: DownloaderProps = {}) {
  const pathname = usePathname();
  const [url, setUrl] = useState("");
  const [info, setInfo] = useState<VideoInfo | null>(null);
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [downloading, setDownloading] = useState<string | null>(null);
  const [downloadProgress, setDownloadProgress] = useState(0);
  const [toast, setToast] = useState<{ message: string; type: string } | null>(null);
  const [activeKind, setActiveKind] = useState<"video" | "audio">(initialKind);
  const [history, setHistory] = useState<LocalDownloadHistoryItem[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [thumbDimensions, setThumbDimensions] = useState<
    Record<string, { w: number; h: number; placeholder: boolean }>
  >({});
  const abortControllerRef = useRef<AbortController | null>(null);

  const defaultPlaceholder =
    platform === "tiktok"
      ? "Paste TikTok video link (e.g. https://www.tiktok.com/@user/video/...)..."
      : "Paste YouTube video or Shorts link (e.g. https://www.youtube.com/watch?v=...)...";

  const defaultSupportedText =
    platform === "tiktok"
      ? "Supports tiktok.com/@user/video/..., vm.tiktok.com, vt.tiktok.com, and tiktok.com/t/ links"
      : "Supports youtube.com/watch?v=..., youtu.be/..., and youtube.com/shorts/... links";

  const defaultChips =
    platform === "tiktok"
      ? ["HD MP4", "No Watermark", "1080p / 720p", "Original Audio (MP3 / M4A)", "iOS, Android & Desktop"]
      : ["4K / 1080p / 720p", "MP4 (H.264 + AAC)", "WebM (VP9 / AV1)", "MP3 & M4A Audio", "HD Thumbnails"];

  const validateUrl = (u: string): string | null => {
    if (!u) {
      return platform === "tiktok"
        ? "Please paste a TikTok video link"
        : "Please paste a YouTube video link";
    }
    if (platform === "tiktok" && !isTikTokUrl(u)) {
      if (isYouTubeUrl(u)) {
        return "That looks like a YouTube URL. Switch to the YouTube Video or Shorts tool tab above, or paste a TikTok link.";
      }
      return "Please enter a valid TikTok video URL (e.g. tiktok.com/@user/video/... or vm.tiktok.com/...)";
    }
    if (platform === "youtube" && !isYouTubeUrl(u)) {
      if (isTikTokUrl(u)) {
        return "That looks like a TikTok URL. Switch to the TikTok No Watermark tool tab above, or paste a YouTube link.";
      }
      return "Please enter a valid YouTube video or Shorts URL";
    }
    if (!isSupportedVideoUrl(u)) {
      return "Please enter a valid YouTube or TikTok video URL";
    }
    return null;
  };

  const fetchInfo = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const u = url.trim();
    const validationError = validateUrl(u);
    if (validationError) {
      setFormError(validationError);
      showToast(validationError, "error");
      return;
    }
    setFormError(null);
    setLoading(true);
    try {
      const res = await fetch(`/api/info?url=${encodeURIComponent(u)}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to fetch video info");
      setInfo(data);
      setActiveKind(initialKind);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Something went wrong";
      setFormError(message);
      showToast(message, "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const id = window.setTimeout(() => {
      setHistory(readBrowserHistory());
    }, 0);
    return () => {
      window.clearTimeout(id);
      abortControllerRef.current?.abort();
    };
  }, []);

  const recordLocalHistory = (entry: Omit<LocalDownloadHistoryItem, "id" | "created_at">) => {
    setHistory((prev) => saveBrowserHistoryItem(prev, entry));
  };

  const clearLocalHistory = () => {
    try {
      if (typeof window !== "undefined") {
        window.localStorage.removeItem(HISTORY_STORAGE_KEY);
      }
    } catch {
      // ignore
    }
    setHistory([]);
    showToast("Browser download history cleared", "success");
  };

  const showToast = (message: string, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const handlePaste = async () => {
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard?.readText) {
        const text = await navigator.clipboard.readText();
        if (text) {
          setUrl(text.trim());
          setFormError(null);
          showToast("Link pasted from clipboard", "success");
          return;
        }
      }
      const input = document.getElementById("urlInput") as HTMLInputElement | null;
      input?.focus();
    } catch {
      const input = document.getElementById("urlInput") as HTMLInputElement | null;
      input?.focus();
    }
  };

  const cancelActiveDownload = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
  };

  const handleDownload = async (btn: HTMLButtonElement, f: VideoFormat) => {
    const trimmed = url.trim();
    const videoUrl =
      isYouTubeUrl(trimmed) && info?.id
        ? `https://youtu.be/${info.id}`
        : info?.webpage_url || trimmed;

    if (!videoUrl) {
      showToast("No download URL available", "error");
      return;
    }

    cancelActiveDownload();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setDownloading(f.format_id);
    setDownloadProgress(0);
    btn.disabled = true;

    try {
      const res = await fetch(
        `/api/download?url=${encodeURIComponent(videoUrl)}&f=${encodeURIComponent(f.format_id)}`,
        { signal: controller.signal }
      );
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error || "Download failed");
      }

      const reader = res.body?.getReader();
      if (!reader) throw new Error("No response body");

      const chunks: Uint8Array[] = [];
      let received = 0;
      const total =
        parseInt(res.headers.get("content-length") || "0", 10) ||
        parseInt(res.headers.get("x-expected-size") || "0", 10) ||
        f.filesize ||
        0;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        if (value) {
          chunks.push(value);
          received += value.length;
          if (total > 0) {
            setDownloadProgress(Math.min(99, Math.round((received / total) * 100)));
          }
        }
      }
      reader.releaseLock();
      setDownloadProgress(100);

      const blob = new Blob(chunks as BlobPart[]);
      const downloadUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = downloadUrl;
      a.download = `${(info?.title || "video")
        .replace(/[^a-z0-9]+/gi, "-")
        .replace(/^-|-$/g, "")
        .slice(0, 80)}.${f.ext}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(downloadUrl);

      recordLocalHistory({
        title: info?.title || "Downloaded Media",
        url: videoUrl,
        format_id: f.format_id,
        resolution: f.resolution,
        ext: f.ext,
        file_size: f.filesize || received,
      });

      showToast("Download complete");
    } catch (err: unknown) {
      if (err instanceof Error && err.name === "AbortError") {
        showToast("Download cancelled", "error");
      } else {
        const message = err instanceof Error ? err.message : "Download failed";
        setFormError(message);
        showToast(message, "error");
      }
    } finally {
      abortControllerRef.current = null;
      setDownloading(null);
      setDownloadProgress(0);
      btn.disabled = false;
    }
  };

  const formats =
    activeKind === "video" ? info?.formats.video : info?.formats.audio;

  // Instant YouTube thumbnail variants when on Thumbnail Downloader or when YouTube ID is available
  const ytId = getYouTubeId(url) || (info?.platform !== "tiktok" && info?.id?.length === 11 ? info.id : null);
  const thumbnailVariants =
    showThumbnailGrid && ytId
      ? [
          {
            label: "Maximum Resolution (HD 16:9)",
            code: "maxresdefault",
            dimensions: "1280 × 720 or 1920 × 1080 px (16:9)",
            url: `https://i.ytimg.com/vi/${ytId}/maxresdefault.jpg`,
            width: 1280,
            height: 720,
          },
          {
            label: "Standard Definition (SD 4:3)",
            code: "sddefault",
            dimensions: "640 × 480 px (4:3 Letterboxed)",
            url: `https://i.ytimg.com/vi/${ytId}/sddefault.jpg`,
            width: 640,
            height: 480,
          },
          {
            label: "High Quality (HQ 4:3 — Always Available)",
            code: "hqdefault",
            dimensions: "480 × 360 px (4:3 Letterboxed)",
            url: `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg`,
            width: 480,
            height: 360,
          },
          {
            label: "Medium Quality (MQ 16:9 — Un-letterboxed)",
            code: "mqdefault",
            dimensions: "320 × 180 px (16:9 Widescreen)",
            url: `https://i.ytimg.com/vi/${ytId}/mqdefault.jpg`,
            width: 320,
            height: 180,
          },
        ]
      : null;

  return (
    <div className="bg-white text-slate-900">
      <section
        aria-labelledby="hero-heading"
        className="bg-slate-50 border-b border-slate-200 py-8 sm:py-12 lg:py-14 px-4 text-center"
      >
        <div className="max-w-4xl mx-auto">
          {/* Crawl-visible above-the-fold HTML tool switcher (Mobile & Desktop) */}
          <nav
            aria-label="Media downloader tools"
            className="mb-5 sm:mb-6 flex flex-wrap items-center justify-center gap-1.5 sm:gap-2"
          >
            {coreTools.map((tool) => {
              const active = pathname === tool.href;
              return (
                <Link
                  key={tool.href}
                  href={tool.href}
                  aria-current={active ? "page" : undefined}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all min-h-[36px] inline-flex items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 ${
                    active
                      ? "bg-slate-900 text-white shadow-xs"
                      : "bg-white text-slate-700 border border-slate-200 hover:border-red-400 hover:text-red-700"
                  }`}
                >
                  {tool.navLabel}
                </Link>
              );
            })}
          </nav>

          <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-red-700 bg-red-50 border border-red-100 rounded-full px-3.5 py-1">
            <span className="w-1.5 h-1.5 rounded-full bg-red-600" aria-hidden="true" />
            {badge}
          </span>
          <h1
            id="hero-heading"
            className="mt-4 sm:mt-5 text-2xl sm:text-4xl md:text-5xl font-black tracking-tight text-slate-900 leading-tight"
          >
            {title}
          </h1>
          <p className="mt-3 sm:mt-4 text-sm sm:text-base md:text-lg text-slate-600 max-w-2xl mx-auto px-2 leading-relaxed">
            {description}
          </p>

          <form
            onSubmit={fetchInfo}
            className="mt-6 sm:mt-8 max-w-2xl mx-auto"
            aria-label={`${title} URL input form`}
          >
            <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 p-1.5 sm:p-2 bg-white rounded-2xl border border-slate-300 shadow-sm focus-within:border-red-500 focus-within:ring-2 focus-within:ring-red-500/20 transition-all">
              <div className="relative flex-1 flex items-center">
                <span
                  className="absolute left-3.5 text-slate-400 pointer-events-none"
                  aria-hidden="true"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"
                    />
                  </svg>
                </span>
                <label htmlFor="urlInput" className="sr-only">
                  {platform === "tiktok" ? "TikTok video URL" : "YouTube video URL"}
                </label>
                <input
                  id="urlInput"
                  type="url"
                  value={url}
                  onChange={(e) => {
                    setUrl(e.target.value);
                    if (formError) setFormError(null);
                  }}
                  placeholder={placeholder || defaultPlaceholder}
                  spellCheck={false}
                  autoComplete="off"
                  aria-invalid={Boolean(formError)}
                  aria-describedby={formError ? "url-form-error" : "url-supported-hint"}
                  className={`w-full pl-11 ${
                    !url ? "pr-20" : "pr-11"
                  } py-3 sm:py-3.5 text-base text-slate-900 rounded-xl outline-none bg-transparent placeholder:text-slate-400`}
                  disabled={loading}
                  required
                />
                {!url ? (
                  <button
                    type="button"
                    onClick={handlePaste}
                    aria-label="Paste video URL from clipboard"
                    className="absolute right-2 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 active:bg-slate-300 rounded-lg transition min-h-[36px] focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                    title="Paste link from clipboard"
                  >
                    Paste
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setUrl("");
                      setFormError(null);
                    }}
                    aria-label="Clear URL input"
                    className="absolute right-2 p-2 text-slate-400 hover:text-slate-600 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                    title="Clear input"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                )}
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full sm:w-auto px-7 py-3.5 text-base font-bold bg-slate-900 text-white rounded-xl hover:bg-slate-800 active:scale-[0.99] transition disabled:opacity-70 disabled:cursor-not-allowed shadow-md sm:shadow-none flex items-center justify-center gap-2 whitespace-nowrap min-h-[48px] focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
              >
                {loading ? (
                  <>
                    <svg className="w-4 h-4 animate-spin text-white" fill="none" viewBox="0 0 24 24" aria-hidden="true">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                    </svg>
                    <span>Fetching Streams...</span>
                  </>
                ) : (
                  <>
                    <svg className="w-4 h-4 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2.5"
                        d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                      />
                    </svg>
                    <span>{showThumbnailGrid ? "Fetch Thumbnails" : "Download Now"}</span>
                  </>
                )}
              </button>
            </div>

            {formError && (
              <div
                id="url-form-error"
                role="alert"
                className="mt-3 flex items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-left text-xs sm:text-sm text-red-800"
              >
                <span>{formError}</span>
                <button
                  type="button"
                  onClick={() => setFormError(null)}
                  aria-label="Dismiss error message"
                  className="font-bold text-red-700 hover:text-red-900 shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 rounded px-1"
                >
                  ✕
                </button>
              </div>
            )}

            <p id="url-supported-hint" className="mt-2.5 text-xs text-slate-600">
              {supportedText || defaultSupportedText}
            </p>
          </form>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
            {(chips || defaultChips).map((chip) => (
              <span
                key={chip}
                className="px-3 py-1 rounded-full border border-slate-200 bg-white text-xs text-slate-700 font-medium"
              >
                {chip}
              </span>
            ))}
          </div>
        </div>
      </section>

      {loading && !info && (
        <section
          aria-live="polite"
          aria-busy="true"
          className="py-8 sm:py-10 px-4 border-b border-slate-200 bg-white"
        >
          <div className="max-w-5xl mx-auto">
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 animate-pulse flex flex-col sm:flex-row items-center gap-5">
              <div className="w-full sm:w-48 aspect-video rounded-xl bg-slate-200" />
              <div className="flex-1 w-full space-y-3">
                <div className="h-4 w-28 bg-slate-200 rounded" />
                <div className="h-6 w-3/4 bg-slate-200 rounded" />
                <div className="h-4 w-1/2 bg-slate-200 rounded" />
              </div>
            </div>
            <p className="sr-only">Inspecting media streams, please wait...</p>
          </div>
        </section>
      )}

      {thumbnailVariants && (
        <section
          aria-labelledby="thumbnail-resolutions-heading"
          className="py-8 sm:py-10 px-4 border-b border-slate-200 bg-white"
        >
          <div className="max-w-5xl mx-auto">
            <h2
              id="thumbnail-resolutions-heading"
              className="text-xl sm:text-2xl font-bold text-slate-900 mb-2"
            >
              Available YouTube Thumbnail Resolutions (Video ID: {ytId})
            </h2>
            <p className="text-sm text-slate-600 mb-6">
              Right-click or tap any resolution button below to open and save the original JPEG cover image directly from YouTube&apos;s image servers.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {thumbnailVariants.map((variant) => {
                const detected = thumbDimensions[`${ytId}-${variant.code}`];
                return (
                  <article
                    key={variant.code}
                    className="border border-slate-200 rounded-2xl p-4 bg-slate-50 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <h3 className="font-bold text-slate-900 text-sm sm:text-base">
                          {variant.label}
                        </h3>
                        <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-red-50 text-red-700 border border-red-100">
                          {detected && !detected.placeholder
                            ? `${detected.w} × ${detected.h} px`
                            : variant.dimensions}
                        </span>
                      </div>
                      <img
                        src={variant.url}
                        alt={`${variant.label} (${variant.dimensions}) YouTube thumbnail preview for video ${ytId}`}
                        width={variant.width}
                        height={variant.height}
                        loading="lazy"
                        onLoad={(e) => {
                          const img = e.currentTarget;
                          if (img.naturalWidth > 0) {
                            setThumbDimensions((prev) => ({
                              ...prev,
                              [`${ytId}-${variant.code}`]: {
                                w: img.naturalWidth,
                                h: img.naturalHeight,
                                placeholder: img.naturalWidth <= 120,
                              },
                            }));
                          }
                        }}
                        className="w-full aspect-video object-cover rounded-xl bg-slate-200 border border-slate-200 mb-3"
                      />
                      {detected?.placeholder && (
                        <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 mb-3">
                          Note: This video was uploaded without a custom {variant.code} tier. Use <strong>hqdefault.jpg (480×360)</strong> or <strong>mqdefault.jpg (320×180)</strong> below.
                        </p>
                      )}
                    </div>
                    <a
                      href={variant.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      download={`youtube-thumbnail-${ytId}-${variant.code}.jpg`}
                      className="w-full text-center py-2.5 px-4 rounded-xl bg-slate-900 text-white text-sm font-bold hover:bg-slate-800 transition min-h-[44px] flex items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                    >
                      Download {variant.code}.jpg
                    </a>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {info && (
        <section
          id="results"
          aria-labelledby="results-heading"
          className="py-8 sm:py-12 px-4 border-b border-slate-200"
        >
          <div className="max-w-5xl mx-auto">
            <h2 id="results-heading" className="sr-only">
              Download options for {info.title}
            </h2>
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-6 mb-8 p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200">
              {info.thumbnail && (
                <img
                  src={info.thumbnail}
                  alt={`Video cover thumbnail for ${info.title}`}
                  width={320}
                  height={180}
                  className="w-full sm:w-48 md:w-56 aspect-video rounded-xl object-cover bg-slate-200 shadow-sm"
                  loading="lazy"
                />
              )}
              <div className="flex-1 min-w-0">
                <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-red-700 bg-red-50 border border-red-100 rounded-full px-2.5 py-0.5 mb-1.5">
                  {info.platform === "tiktok" ? "TikTok Media" : "YouTube Media"}
                </span>
                <h3 className="text-base sm:text-lg md:text-xl font-bold text-slate-900 line-clamp-2">
                  {info.title}
                </h3>
                <p className="mt-1 text-xs sm:text-sm text-slate-600 flex flex-wrap items-center gap-2">
                  {[
                    info.duration ? `Duration: ${formatDuration(info.duration)}` : null,
                    info.uploader ? `Creator: ${info.uploader}` : null,
                    info.view_count ? `${info.view_count.toLocaleString()} views` : null,
                  ]
                    .filter(Boolean)
                    .map((item, idx) => (
                      <span key={idx} className="inline-flex items-center gap-1.5">
                        {idx > 0 && <span className="text-slate-300">•</span>}
                        {item}
                      </span>
                    ))}
                </p>
              </div>
              <div className="w-full sm:w-auto flex sm:flex-col gap-2 pt-2 sm:pt-0">
                {info.thumbnail && (
                  <a
                    href={info.thumbnail}
                    target="_blank"
                    rel="noopener noreferrer"
                    download={`thumbnail-${info.id}.jpg`}
                    className="flex-1 sm:flex-initial text-center px-4 py-2.5 text-xs sm:text-sm font-semibold bg-red-600 text-white rounded-xl hover:bg-red-700 transition min-h-[42px] flex items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                  >
                    Save Cover Image
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => {
                    cancelActiveDownload();
                    setInfo(null);
                    setUrl("");
                    setFormError(null);
                  }}
                  className="flex-1 sm:flex-initial text-center px-4 py-2.5 text-xs sm:text-sm font-semibold bg-white border border-slate-200 text-slate-700 rounded-xl hover:bg-slate-100 transition min-h-[42px] focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                >
                  Change URL
                </button>
              </div>
            </div>

            <div
              role="tablist"
              aria-label="Media stream categories"
              onKeyDown={(e) => {
                if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
                  e.preventDefault();
                  const nextKind = activeKind === "video" ? "audio" : "video";
                  setActiveKind(nextKind);
                  const nextId =
                    nextKind === "video" ? "tab-video-streams" : "tab-audio-streams";
                  document.getElementById(nextId)?.focus();
                }
              }}
              className="flex gap-2 mb-6 border-b border-slate-200 pb-2 overflow-x-auto"
            >
              <button
                type="button"
                role="tab"
                id="tab-video-streams"
                tabIndex={activeKind === "video" ? 0 : -1}
                aria-selected={activeKind === "video"}
                aria-controls="panel-media-streams"
                onClick={() => setActiveKind("video")}
                className={`px-4 sm:px-5 py-2.5 text-sm font-bold rounded-xl transition whitespace-nowrap min-h-[44px] focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 ${
                  activeKind === "video"
                    ? "bg-red-50 text-red-700 border border-red-200"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                Video Streams ({info.formats.video.length})
              </button>
              <button
                type="button"
                role="tab"
                id="tab-audio-streams"
                tabIndex={activeKind === "audio" ? 0 : -1}
                aria-selected={activeKind === "audio"}
                aria-controls="panel-media-streams"
                onClick={() => setActiveKind("audio")}
                className={`px-4 sm:px-5 py-2.5 text-sm font-bold rounded-xl transition whitespace-nowrap min-h-[44px] focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 ${
                  activeKind === "audio"
                    ? "bg-red-50 text-red-700 border border-red-200"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                Audio &amp; MP3 ({info.formats.audio.length})
              </button>
            </div>

            <div
              id="panel-media-streams"
              role="tabpanel"
              aria-labelledby={
                activeKind === "video" ? "tab-video-streams" : "tab-audio-streams"
              }
            >
              {formats && formats.length === 0 && (
                <p className="text-center text-slate-600 py-12">
                  No downloadable {activeKind} formats found for this media item.
                </p>
              )}

              {formats && formats.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-5">
                  {formats.map((f) => {
                    const isAudio = !f.hasVideo;
                    const recommended = f === formats[0];
                    return (
                      <article
                        key={f.format_id}
                        className={`border rounded-xl p-4 sm:p-5 bg-white transition hover:shadow-md ${
                          recommended ? "border-red-500 bg-red-50/30" : "border-slate-200"
                        }`}
                      >
                        <div className="flex justify-between items-start mb-2 gap-2">
                          <span
                            className={`text-xs font-bold px-2.5 py-1 rounded ${
                              recommended ? "bg-red-600 text-white" : "bg-slate-100 text-slate-800"
                            }`}
                          >
                            {f.resolution}
                          </span>
                          <span className="text-xs text-slate-600 font-medium">
                            {f.ext.toUpperCase()}
                            {!isAudio && f.fps ? ` • ${f.fps}fps` : ""}
                            {f.note ? ` • ${f.note}` : ""}
                          </span>
                        </div>
                        <div className="text-sm font-semibold text-slate-600 mb-3">
                          {formatBytes(f.filesize)}
                        </div>
                        <div className="flex flex-col gap-2">
                          <button
                            type="button"
                            disabled={downloading === f.format_id}
                            onClick={(e) => {
                              e.preventDefault();
                              handleDownload(e.currentTarget, f);
                            }}
                            className={`w-full min-h-[46px] py-2.5 sm:py-3 rounded-xl font-bold text-sm sm:text-base transition active:scale-[0.99] focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 ${
                              downloading === f.format_id
                                ? "bg-slate-300 text-slate-700 cursor-not-allowed"
                                : "bg-slate-900 text-white hover:bg-slate-800"
                            }`}
                          >
                            {downloading === f.format_id
                              ? `Downloading ${downloadProgress}%`
                              : `Download ${f.resolution}`}
                          </button>
                          {downloading === f.format_id && (
                            <div className="flex items-center gap-2">
                              <div className="flex-1 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-red-600 transition-all duration-100"
                                  style={{ width: `${downloadProgress}%` }}
                                  role="progressbar"
                                  aria-valuenow={downloadProgress}
                                  aria-valuemin={0}
                                  aria-valuemax={100}
                                  aria-label="Download progress"
                                />
                              </div>
                              <button
                                type="button"
                                onClick={cancelActiveDownload}
                                className="text-xs font-semibold text-red-600 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 rounded px-1"
                              >
                                Cancel
                              </button>
                            </div>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Browser-Local Download History (localStorage only — zero server database) */}
      <section
        id="history"
        aria-labelledby="history-heading"
        className="py-6 px-4 bg-white border-b border-slate-200"
      >
        <div className="max-w-4xl mx-auto">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="history-heading" className="text-sm font-bold text-slate-700">
              Your Browser Download History ({history.length})
            </h2>
            <div className="flex items-center gap-2">
              {history.length > 0 && (
                <>
                  <button
                    type="button"
                    onClick={() => setShowHistory(!showHistory)}
                    aria-expanded={showHistory}
                    className="text-xs font-semibold text-red-700 hover:text-red-800 px-3 py-1.5 rounded-lg hover:bg-red-50 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                  >
                    {showHistory ? "Hide History" : "View Downloads"}
                  </button>
                  <button
                    type="button"
                    onClick={clearLocalHistory}
                    className="text-xs font-semibold text-slate-600 hover:text-slate-900 px-3 py-1.5 rounded-lg hover:bg-slate-100 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                  >
                    Clear History
                  </button>
                </>
              )}
            </div>
          </div>
          {history.length === 0 ? (
            <p className="mt-1 text-xs text-slate-600">
              No recent downloads saved in this browser. Completed downloads are listed locally on your device and never stored on our servers.
            </p>
          ) : (
            showHistory && (
              <div className="mt-4 space-y-2.5 max-h-80 overflow-y-auto pr-1">
                {history.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3.5 rounded-xl border border-slate-200 bg-slate-50 text-xs"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-slate-900 truncate">
                        {item.title}
                      </div>
                      <div className="text-slate-600 truncate mt-0.5">{item.url}</div>
                    </div>
                    <div className="text-slate-700 font-medium flex flex-wrap gap-2 shrink-0">
                      {[
                        item.resolution,
                        item.ext ? item.ext.toUpperCase() : null,
                        item.file_size ? formatBytes(item.file_size) : null,
                      ]
                        .filter(Boolean)
                        .join(" • ")}
                    </div>
                  </div>
                ))}
              </div>
            )
          )}
        </div>
      </section>

      {toast && !(toast.type === "error" && formError === toast.message) && (
        <div
          className={`fixed bottom-6 left-1/2 -translate-x-1/2 px-4 py-3 rounded-xl text-sm font-semibold text-white shadow-2xl transition z-50 max-w-[90vw] text-center ${
            toast.type === "error" ? "bg-red-600" : "bg-slate-900"
          }`}
          role="status"
          aria-live="polite"
        >
          {toast.message}
        </div>
      )}
    </div>
  );
}

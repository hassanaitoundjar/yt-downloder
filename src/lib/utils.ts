const YOUTUBE_REGEX =
  /^(https?:\/\/)?(www\.|m\.)?(youtube\.com\/watch\?(?:.*&)?v=|youtu\.be\/|youtube\.com\/shorts\/|youtube\.com\/embed\/)[A-Za-z0-9_-]{11}(\S*)$/;

const TIKTOK_REGEX =
  /^(https?:\/\/)?((www|m|vm|vt)\.)?tiktok\.com\/(@[A-Za-z0-9_.-]+\/(video|photo)\/\d+|t\/[A-Za-z0-9_-]+|v\/\d+(\.html)?|[A-Za-z0-9_-]+\/?)(\?\S*)?$/i;

export function isYouTubeUrl(url: string): boolean {
  return YOUTUBE_REGEX.test(url.trim());
}

export function isTikTokUrl(url: string): boolean {
  return TIKTOK_REGEX.test(url.trim());
}

export function isSupportedVideoUrl(url: string): boolean {
  return isYouTubeUrl(url) || isTikTokUrl(url);
}

/** Extracts the 11-character video ID from any supported YouTube URL form. */
export function getYouTubeId(url: string): string | null {
  const m = url
    .trim()
    .match(
      /(?:youtube\.com\/watch\?(?:.*&)?v=|youtu\.be\/|youtube\.com\/shorts\/|youtube\.com\/embed\/)([A-Za-z0-9_-]{11})/,
    );
  return m ? m[1] : null;
}

/** Extracts a deterministic cache key / ID from a TikTok URL when possible. */
export function getTikTokId(url: string): string | null {
  const trimmed = url.trim();
  const videoMatch = trimmed.match(/tiktok\.com\/@[A-Za-z0-9_.-]+\/(?:video|photo)\/(\d+)/i);
  if (videoMatch) return `tt-${videoMatch[1]}`;
  const mobileMatch = trimmed.match(/tiktok\.com\/v\/(\d+)/i);
  if (mobileMatch) return `tt-${mobileMatch[1]}`;
  const shortMatch = trimmed.match(/(?:(?:vm|vt)\.tiktok\.com|tiktok\.com\/t)\/([A-Za-z0-9_-]+)/i);
  if (shortMatch) return `tt-short-${shortMatch[1]}`;
  return null;
}

export function formatBytes(bytes: number): string {
  if (!bytes) return "Size estimated on download";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
}

export function formatDuration(sec: number | null): string {
  if (!sec) return "0:00";
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = Math.floor(sec % 60);
  return h
    ? `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`
    : `${m}:${String(s).padStart(2, "0")}`;
}

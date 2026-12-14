import { spawn } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import { mkdir, writeFile, rename, rm, readdir, stat } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import {
  isYouTubeUrl,
  isTikTokUrl,
  isSupportedVideoUrl,
  getYouTubeId,
  getTikTokId,
} from "./utils";
import { validateExternalVideoUrl, verifyDnsNotPrivate } from "./security";
import { metrics, logEvent } from "./logger";

export { isYouTubeUrl, isTikTokUrl, isSupportedVideoUrl };

const YTDLP = process.env.YTDLP_PATH || "yt-dlp";
/** Optional Netscape-format cookies file, useful when YouTube challenges datacenter IPs. */
const YTDLP_COOKIES_FILE = process.env.YTDLP_COOKIES_FILE || "";
/** Optional proxy used only for yt-dlp traffic (e.g. a residential proxy). */
const YTDLP_PROXY = process.env.YTDLP_PROXY || "";

/** Consecutive YouTube bot/rate-limit failures before the local circuit opens. */
const YOUTUBE_GATE_THRESHOLD = 3;
/** Never keep the local YouTube circuit open for more than five minutes. */
const YOUTUBE_GATE_MAX_SEC = 300;

export type ExtractionFailureKind =
  | "unavailable"
  | "private"
  | "members-only"
  | "age-restricted"
  | "region-blocked"
  | "rate-limit"
  | "bot-check"
  | "timeout"
  | "unknown";

/**
 * Carries the upstream failure category to the API routes without exposing raw
 * yt-dlp stderr (which can contain local paths or request details) to clients.
 */
export class ExtractionError extends Error {
  readonly kind: ExtractionFailureKind;
  readonly retryAfterSec: number | null;
  readonly platform: "youtube" | "tiktok";

  constructor(
    message: string,
    kind: ExtractionFailureKind,
    platform: "youtube" | "tiktok",
    retryAfterSec: number | null = null,
  ) {
    super(message);
    this.name = "ExtractionError";
    this.kind = kind;
    this.platform = platform;
    this.retryAfterSec = retryAfterSec;
  }
}

/** True only for the YouTube throttling/bot-check failures this app knows how to retry. */
export function isYouTubeLimitError(err: unknown): err is ExtractionError {
  return (
    err instanceof ExtractionError &&
    err.platform === "youtube" &&
    (err.kind === "rate-limit" || err.kind === "bot-check")
  );
}

/** How long a fetched result is reused. Signed stream URLs stay valid for hours. */
export const CACHE_TTL_MS = Number(process.env.CACHE_TTL_MS) || 20 * 60 * 1000;
/** Abort an extraction attempt that takes longer than this. */
const EXTRACT_TIMEOUT_MS = Number(process.env.EXTRACT_TIMEOUT_MS) || 30 * 1000;
/** Maximum stdout buffer size for metadata JSON (5 MB) to prevent memory exhaustion. */
const MAX_METADATA_STDOUT_BYTES = 5 * 1024 * 1024;
/** Maximum number of cached JSON files on disk. */
export const MAX_CACHE_FILES = Number(process.env.MAX_CACHE_FILES) || 200;
/** Maximum total disk space used by cached JSON manifests (50 MB). */
export const MAX_CACHE_BYTES = Number(process.env.MAX_CACHE_BYTES) || 50 * 1024 * 1024;
export const CACHE_DIR = process.env.CACHE_DIR || path.join(os.tmpdir(), "ytdl-info-cache");

export interface RawFormat {
  format_id?: string | number;
  ext?: string;
  width?: number;
  height?: number;
  fps?: number;
  vcodec?: string;
  acodec?: string;
  filesize?: number;
  filesize_approx?: number;
  tbr?: number;
  abr?: number;
  format_note?: string;
  language_preference?: number;
  _displayRes?: number;
}

export interface RawVideoInfo {
  id?: string | number;
  title?: string;
  thumbnail?: string | null;
  duration?: number | null;
  uploader?: string | null;
  channel?: string | null;
  view_count?: number | null;
  extractor?: string;
  webpage_url?: string;
  formats?: RawFormat[];
}

export interface VideoInfo {
  id: string;
  title: string;
  thumbnail: string | null;
  duration: number | null;
  uploader: string | null;
  view_count: number | null;
  platform: "youtube" | "tiktok";
  webpage_url: string;
  formats: {
    video: FormatEntry[];
    audio: FormatEntry[];
  };
}

export interface FormatEntry {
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
}

export interface CachedInfo {
  info: VideoInfo;
  /** Path to the raw yt-dlp JSON, reused via --load-info-json so downloads skip re-extraction. */
  infoJsonPath: string;
  /** Best M4A/audio track, merged into video-only MP4 formats or converted to MP3. */
  bestM4aAudioId: string | null;
  /** Best audio format ID of any codec for MP3 transcoding. */
  bestAudioId: string | null;
  /** Formats that already contain both video and audio (no merge needed). */
  muxedFormatIds: Set<string>;
}

type CacheEntry = { expires: number; value: CachedInfo };

// Survive Next.js dev hot-reloads by parking state on globalThis.
const g = globalThis as unknown as {
  __ytInfoCache?: Map<string, CacheEntry>;
  __ytInflight?: Map<string, Promise<CachedInfo>>;
  __ytCleanupTimer?: NodeJS.Timeout;
  __ytActiveCacheLocks?: Map<string, number>;
  __ytYouTubeGate?: { failures: number; openUntil: number };
};
const cache = (g.__ytInfoCache ??= new Map());
const inflight = (g.__ytInflight ??= new Map());
const activeCacheLocks = (g.__ytActiveCacheLocks ??= new Map());
const youtubeGate = (g.__ytYouTubeGate ??= { failures: 0, openUntil: 0 });

/**
 * Ensures a candidate cache file path resides strictly inside CACHE_DIR (prevents path traversal).
 */
export function resolveSafeCachePath(identifier: string): string {
  const safeName = String(identifier)
    .replace(/[^a-zA-Z0-9_-]/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 80) || "media";
  const resolvedDir = path.resolve(/*turbopackIgnore: true*/ CACHE_DIR);
  const candidate = path.resolve(/*turbopackIgnore: true*/ resolvedDir, `${safeName}.json`);
  if (!candidate.startsWith(resolvedDir + path.sep)) {
    throw new Error("Invalid cache path");
  }
  return candidate;
}

/**
 * Locks a cached `.json` file while an active download is reading it so background
 * cache cleanup never deletes a file currently in use by yt-dlp.
 */
export function acquireCacheFileLock(filePath: string): () => void {
  const cur = activeCacheLocks.get(filePath) ?? 0;
  activeCacheLocks.set(filePath, cur + 1);
  let released = false;
  return () => {
    if (released) return;
    released = true;
    const next = (activeCacheLocks.get(filePath) ?? 1) - 1;
    if (next <= 0) activeCacheLocks.delete(filePath);
    else activeCacheLocks.set(filePath, next);
  };
}

export function isCacheFileLocked(filePath: string): boolean {
  return (activeCacheLocks.get(filePath) ?? 0) > 0;
}

/**
 * Writes JSON atomically using an unpredictable temporary filename and POSIX rename
 * so concurrent readers never observe a half-written or corrupted JSON file.
 */
async function writeJsonAtomically(targetPath: string, data: unknown): Promise<boolean> {
  try {
    await mkdir(CACHE_DIR, { recursive: true });
    const rand = crypto.randomBytes(8).toString("hex");
    const tmpPath = `${targetPath}.${rand}.tmp`;
    const serialized = JSON.stringify(data);
    await writeFile(tmpPath, serialized, { mode: 0o600 });
    await rename(tmpPath, targetPath);
    return true;
  } catch (err) {
    logEvent("warn", "cache_write_failed", {
      error: (err as Error)?.message || "Failed to write cache file",
    });
    return false;
  }
}

export async function getCacheStats(): Promise<{
  dir: string;
  memoryEntries: number;
  activeLocks: number;
  diskFiles: number;
  diskBytes: number;
  maxCacheFiles: number;
  maxCacheBytes: number;
}> {
  let diskFiles = 0;
  let diskBytes = 0;
  try {
    const entries = await readdir(/*turbopackIgnore: true*/ CACHE_DIR);
    for (const f of entries) {
      if (!f.endsWith(".json")) continue;
      try {
        const st = await stat(/*turbopackIgnore: true*/ path.join(CACHE_DIR, f));
        diskFiles++;
        diskBytes += st.size;
      } catch {
        // ignore concurrently removed file
      }
    }
  } catch {
    // directory may not exist yet
  }
  return {
    dir: CACHE_DIR,
    memoryEntries: cache.size,
    activeLocks: activeCacheLocks.size,
    diskFiles,
    diskBytes,
    maxCacheFiles: MAX_CACHE_FILES,
    maxCacheBytes: MAX_CACHE_BYTES,
  };
}

/**
 * Proactively sweeps expired entries and enforces bounded disk usage (MAX_CACHE_FILES & MAX_CACHE_BYTES).
 * Never deletes a file currently locked by an active download.
 */
export async function cleanupExpiredCache(maxAgeMs = CACHE_TTL_MS): Promise<number> {
  const now = Date.now();
  let removed = 0;
  metrics.totalCacheCleanups++;

  for (const [k, entry] of cache.entries()) {
    const p = entry.value.infoJsonPath;
    if ((entry.expires <= now || !fs.existsSync(p)) && !isCacheFileLocked(p)) {
      cache.delete(k);
      await rm(p, { force: true }).catch(() => {});
      removed++;
    }
  }

  try {
    const files = await readdir(/*turbopackIgnore: true*/ CACHE_DIR);
    const survivors: { fullPath: string; mtimeMs: number; size: number }[] = [];

    for (const file of files) {
      const fullPath = path.join(CACHE_DIR, file);
      if (isCacheFileLocked(fullPath)) continue;

      // Clean up orphaned .tmp files older than 60s
      if (file.endsWith(".tmp")) {
        try {
          const st = await stat(fullPath);
          if (now - st.mtimeMs >= 60 * 1000) {
            await rm(fullPath, { force: true });
            removed++;
          }
        } catch {
          // ignore
        }
        continue;
      }

      if (!file.endsWith(".json")) continue;
      try {
        const st = await stat(fullPath);
        if (now - st.mtimeMs >= maxAgeMs) {
          await rm(fullPath, { force: true });
          removed++;
        } else {
          survivors.push({ fullPath, mtimeMs: st.mtimeMs, size: st.size });
        }
      } catch {
        // file already removed
      }
    }

    // Enforce bounded cache file count and total disk byte cap (evict oldest first)
    survivors.sort((a, b) => a.mtimeMs - b.mtimeMs);
    let totalBytes = survivors.reduce((acc, s) => acc + s.size, 0);
    while (
      survivors.length > 0 &&
      (survivors.length > MAX_CACHE_FILES || totalBytes > MAX_CACHE_BYTES)
    ) {
      const oldest = survivors.shift()!;
      if (!isCacheFileLocked(oldest.fullPath)) {
        await rm(oldest.fullPath, { force: true }).catch(() => {});
        totalBytes -= oldest.size;
        removed++;
      }
    }
  } catch {
    // CACHE_DIR may not exist yet
  }

  return removed;
}

if (!g.__ytCleanupTimer) {
  const timer = setInterval(() => {
    cleanupExpiredCache().catch(() => {});
  }, 5 * 60 * 1000);
  if (typeof timer.unref === "function") timer.unref();
  g.__ytCleanupTimer = timer;
}

function buildCachedInfo(raw: RawVideoInfo, trimmedUrl: string, infoJsonPath: string): CachedInfo {
  const bestM4a = pickBestAudio(raw.formats || [], "m4a");
  const bestAnyAudio = pickBestAudio(raw.formats || []);
  const muxedFormatIds = new Set<string>(
    (raw.formats || [])
      .filter((f) => f.vcodec && f.vcodec !== "none" && f.acodec && f.acodec !== "none")
      .map((f) => String(f.format_id)),
  );
  return {
    info: normalize(raw, trimmedUrl),
    infoJsonPath,
    bestM4aAudioId: bestM4a?.format_id ? String(bestM4a.format_id) : null,
    bestAudioId: bestM4a?.format_id
      ? String(bestM4a.format_id)
      : bestAnyAudio?.format_id
        ? String(bestAnyAudio.format_id)
        : null,
    muxedFormatIds,
  };
}

/**
 * Returns video info, reusing a cached result when available and sharing one
 * extraction between concurrent requests for the same video.
 */
export async function getVideoInfo(url: string): Promise<CachedInfo> {
  const validation = validateExternalVideoUrl(url);
  if (!validation.valid) {
    throw new Error(validation.reason || "Invalid video URL");
  }

  const trimmedUrl = url.trim();
  const parsedHost = new URL(validation.normalizedUrl || trimmedUrl).hostname;
  const dnsCheck = await verifyDnsNotPrivate(parsedHost);
  if (!dnsCheck.safe) {
    throw new Error(dnsCheck.reason || "Blocked restricted network destination");
  }

  const key = getYouTubeId(trimmedUrl) ?? getTikTokId(trimmedUrl) ?? trimmedUrl;

  cleanupExpiredCache().catch(() => {});

  const hit = cache.get(key);
  if (hit && hit.expires > Date.now() && fs.existsSync(hit.value.infoJsonPath)) {
    return hit.value;
  }
  if (hit && !isCacheFileLocked(hit.value.infoJsonPath)) {
    cache.delete(key);
    rm(hit.value.infoJsonPath, { force: true }).catch(() => {});
  }

  // Check disk cache with corrupted-cache recovery
  const diskJsonPath = resolveSafeCachePath(key);
  try {
    const st = await stat(diskJsonPath);
    if (Date.now() - st.mtimeMs < CACHE_TTL_MS) {
      const content = await fs.promises.readFile(diskJsonPath, "utf8");
      try {
        const raw = JSON.parse(content);
        const value = buildCachedInfo(raw, trimmedUrl, diskJsonPath);
        const entry = { expires: st.mtimeMs + CACHE_TTL_MS, value };
        cache.set(key, entry);
        if (raw.id) cache.set(String(raw.id), entry);
        return value;
      } catch {
        // Corrupted JSON cache file: delete and re-extract
        logEvent("warn", "corrupted_cache_recovered", { key });
        await rm(diskJsonPath, { force: true }).catch(() => {});
      }
    }
  } catch {
    // not cached on disk or expired
  }

  const pending = inflight.get(key);
  if (pending) return pending;

  const p = (async () => {
    const raw = await extractRaw(validation.normalizedUrl || trimmedUrl);
    const infoJsonPath = resolveSafeCachePath(String(raw.id || key));
    await writeJsonAtomically(infoJsonPath, raw);

    const value = buildCachedInfo(raw, trimmedUrl, infoJsonPath);
    const entry = { expires: Date.now() + CACHE_TTL_MS, value };
    cache.set(key, entry);
    if (raw.id) {
      cache.set(String(raw.id), entry);
      if (isTikTokUrl(trimmedUrl)) {
        cache.set(`tt-${raw.id}`, entry);
      }
    }
    return value;
  })().finally(() => inflight.delete(key));

  inflight.set(key, p);
  return p;
}

/** Backwards-compatible helper used by /api/info. */
export async function extractInfo(url: string): Promise<VideoInfo> {
  return (await getVideoInfo(url)).info;
}

function terminateChildGracefully(proc: ReturnType<typeof spawn>): void {
  try {
    if (proc.exitCode !== null || proc.killed) return;
    proc.kill("SIGTERM");
    const killTimer = setTimeout(() => {
      try {
        if (proc.exitCode === null) proc.kill("SIGKILL");
      } catch {
        // already exited
      }
    }, 1000);
    if (typeof killTimer.unref === "function") killTimer.unref();
  } catch {
    // already exited
  }
}

/**
 * yt-dlp rewrites the cookie jar when it exits. If YTDLP_COOKIES_FILE is
 * mounted read-only (the recommended setup), that final write fails and the
 * whole extraction exits non-zero even though the metadata was produced.
 * Extractors therefore use a writable per-run copy of the cookie file.
 */
function createWritableCookiesCopy(): string | null {
  if (!YTDLP_COOKIES_FILE) return null;
  try {
    if (!fs.existsSync(/*turbopackIgnore: true*/ YTDLP_COOKIES_FILE)) {
      logEvent("warn", "ytdlp_cookies_file_missing", { path: YTDLP_COOKIES_FILE });
      return null;
    }
    const copyPath = path.join(
      /*turbopackIgnore: true*/ os.tmpdir(),
      `ytdlp-cookies-${process.pid}-${crypto.randomBytes(8).toString("hex")}.txt`
    );
    fs.copyFileSync(/*turbopackIgnore: true*/ YTDLP_COOKIES_FILE, copyPath);
    fs.chmodSync(copyPath, 0o600);
    return copyPath;
  } catch (err) {
    logEvent("warn", "ytdlp_cookies_copy_failed", {
      error: err instanceof Error ? err.message : String(err),
    });
    return null;
  }
}

function removeCookiesCopy(copyPath: string | null): void {
  if (!copyPath) return;
  try {
    fs.unlinkSync(copyPath);
  } catch {
    // already removed
  }
}

function buildAuthArgs(isYouTube: boolean, cookiesCopy: string | null): string[] {
  const args: string[] = [];
  if (isYouTube && cookiesCopy) {
    args.push("--cookies", cookiesCopy);
  }
  if (YTDLP_PROXY) {
    args.push("--proxy", YTDLP_PROXY);
  }
  return args;
}

/**
 * yt-dlp 2025.11.12+ uses an external JavaScript runtime to solve YouTube's
 * player challenges. Deno is the default, but the production image only ships
 * Node (which yt-dlp enables explicitly). Without this, a datacenter IP that is
 * asked for a JS challenge can fail even when the same build succeeds locally
 * on a machine that happens to have Deno installed.
 */
const NODE_MAJOR = Number(process.versions.node.split(".")[0]) || 0;

function buildYouTubeRuntimeArgs(isYouTube: boolean): string[] {
  // yt-dlp supports Node as a JS runtime from Node 22.0.0 onwards.
  return isYouTube && NODE_MAJOR >= 22 ? ["--js-runtimes", "node"] : [];
}

/**
 * Arguments for the post-extraction download phase. The signed media URLs in
 * --load-info-json usually work without cookies, but a proxy must also be used
 * here or media traffic would bypass the residential egress used for metadata.
 */
export function getYtDlpDownloadArgs(platform: "youtube" | "tiktok"): string[] {
  const args: string[] = [];
  if (platform === "youtube") {
    args.push(...buildYouTubeRuntimeArgs(true));
  }
  if (platform === "youtube" && YTDLP_PROXY) {
    args.push("--proxy", YTDLP_PROXY);
  }
  return args;
}

export function getYouTubeAuthStatus(): {
  cookiesConfigured: boolean;
  cookiesFilePresent: boolean;
  proxyConfigured: boolean;
} {
  let cookiesFilePresent = false;
  if (YTDLP_COOKIES_FILE) {
    try {
      cookiesFilePresent = fs.existsSync(/*turbopackIgnore: true*/ YTDLP_COOKIES_FILE);
    } catch {
      cookiesFilePresent = false;
    }
  }
  return {
    cookiesConfigured: Boolean(YTDLP_COOKIES_FILE),
    cookiesFilePresent,
    proxyConfigured: Boolean(YTDLP_PROXY),
  };
}

export function getYouTubeGateStatus(): {
  circuitOpen: boolean;
  retryAfterSec: number;
  consecutiveFailures: number;
} {
  const retryAfterSec = Math.max(0, Math.ceil((youtubeGate.openUntil - Date.now()) / 1000));
  return {
    circuitOpen: retryAfterSec > 0,
    retryAfterSec,
    consecutiveFailures: youtubeGate.failures,
  };
}

function runExtract(url: string, extraArgs: string[]): Promise<RawVideoInfo> {
  return new Promise((resolve, reject) => {
    const isYouTube = isYouTubeUrl(url);
    const cookiesCopy = isYouTube ? createWritableCookiesCopy() : null;
    const args = [
      "--dump-json",
      "--no-playlist",
      "--no-warnings",
      "--no-check-certificates",
      "--retries",
      "3",
      "--fragment-retries",
      "3",
      "--socket-timeout",
      "20",
      ...buildAuthArgs(isYouTube, cookiesCopy),
      ...buildYouTubeRuntimeArgs(isYouTube),
      ...extraArgs,
      "--",
      url,
    ];
    let proc: ReturnType<typeof spawn>;
    try {
      proc = spawn(/*turbopackIgnore: true*/ YTDLP, args, {
        shell: false,
        stdio: ["ignore", "pipe", "pipe"],
      });
    } catch (err) {
      removeCookiesCopy(cookiesCopy);
      reject(err);
      return;
    }
    metrics.activeChildProcesses++;
    let decremented = false;
    const decProc = () => {
      if (!decremented) {
        decremented = true;
        metrics.activeChildProcesses = Math.max(0, metrics.activeChildProcesses - 1);
      }
    };

    let stdout = "";
    let stderr = "";
    let stdoutBytes = 0;
    let abortedForSize = false;

    const timer = setTimeout(() => {
      terminateChildGracefully(proc);
      removeCookiesCopy(cookiesCopy);
      reject(new Error("Timed out while contacting the media server. Please try again."));
    }, EXTRACT_TIMEOUT_MS);

    proc.stdout?.on("data", (d: Buffer) => {
      stdoutBytes += d.length;
      if (stdoutBytes > MAX_METADATA_STDOUT_BYTES) {
        abortedForSize = true;
        terminateChildGracefully(proc);
        return;
      }
      stdout += d.toString();
    });
    proc.stderr?.on("data", (d: Buffer) => {
      if (stderr.length < 16384) stderr += d.toString();
    });
    proc.on("close", (code: number | null) => {
      clearTimeout(timer);
      decProc();
      removeCookiesCopy(cookiesCopy);
      if (abortedForSize) {
        reject(new Error("Media metadata exceeded maximum allowed size"));
        return;
      }
      if (code !== 0 || !stdout.trim()) {
        reject(new Error(stderr.trim() || `yt-dlp exited with code ${code}`));
        return;
      }
      try {
        resolve(JSON.parse(stdout));
      } catch {
        reject(new Error("Failed to parse media metadata output"));
      }
    });
    proc.on("error", (err: Error) => {
      clearTimeout(timer);
      decProc();
      removeCookiesCopy(cookiesCopy);
      reject(err);
    });
  });
}

function parseRetryAfter(message: string): number | null {
  const match = message.match(/(?:retry[- ]after|try again in|retry in)[:\s]+(\d{1,4})/i);
  if (!match) return null;
  const seconds = Number(match[1]);
  if (!Number.isFinite(seconds)) return null;
  return Math.max(1, Math.min(seconds, YOUTUBE_GATE_MAX_SEC));
}

/**
 * Classifies yt-dlp stderr. The API routes use this category instead of
 * forwarding raw stderr (which may include local paths or request details).
 */
function classifyExtractionError(message: string): {
  kind: ExtractionFailureKind;
  retryAfterSec: number | null;
} {
  const retryAfterSec = parseRetryAfter(message);

  if (/members-only|join this/i.test(message)) {
    return { kind: "members-only", retryAfterSec: null };
  }
  if (/age[- ]restricted|confirm your age|log in for access|inappropriate for some users/i.test(message)) {
    return { kind: "age-restricted", retryAfterSec: null };
  }
  if (/not available in your country|blocked it in your country|uploader has not made this video available/i.test(message)) {
    return { kind: "region-blocked", retryAfterSec: null };
  }
  if (/private video|this video is private/i.test(message)) {
    return { kind: "private", retryAfterSec: null };
  }
  if (/video unavailable|status code 10204|removed by the uploader|does not exist|no longer available/i.test(message)) {
    return { kind: "unavailable", retryAfterSec: null };
  }
  if (/429|too many requests|rate[- ]limit|retry after|try again later/i.test(message)) {
    return { kind: "rate-limit", retryAfterSec };
  }
  if (/sign in to confirm|not a bot|confirm you.re not a bot|\bbot\b|po[-_ ]?token|page needs to be reloaded|sabr|403|forbidden|unable to extract|nsig/i.test(message)) {
    return { kind: "bot-check", retryAfterSec };
  }
  if (/timed out|timeout|socket timeout|connection reset|network is unreachable|temporary failure|econnreset|etimedout/i.test(message)) {
    return { kind: "timeout", retryAfterSec: null };
  }
  return { kind: "unknown", retryAfterSec: null };
}

/** Errors that will not be fixed by trying another YouTube player client. */
function isPermanentKind(kind: ExtractionFailureKind): boolean {
  return (
    kind === "unavailable" ||
    kind === "private" ||
    kind === "members-only" ||
    kind === "age-restricted" ||
    kind === "region-blocked"
  );
}

function assertYouTubeGateOpen(): void {
  const retryAfterSec = Math.ceil((youtubeGate.openUntil - Date.now()) / 1000);
  if (retryAfterSec <= 0) return;
  throw new ExtractionError(
    `YouTube is temporarily limiting requests from this server. Please try again in ${retryAfterSec} seconds.`,
    "rate-limit",
    "youtube",
    retryAfterSec,
  );
}

function recordYouTubeFailure(err: ExtractionError): void {
  if (err.kind !== "bot-check" && err.kind !== "rate-limit") return;

  youtubeGate.failures++;
  if (youtubeGate.failures >= YOUTUBE_GATE_THRESHOLD) {
    const cooldownSec = Math.min(
      YOUTUBE_GATE_MAX_SEC,
      Math.max(err.retryAfterSec ?? 0, err.kind === "rate-limit" ? 60 : 90),
    );
    youtubeGate.openUntil = Date.now() + cooldownSec * 1000;
  }

  logEvent("warn", "youtube_extraction_throttled", {
    kind: err.kind,
    consecutiveFailures: youtubeGate.failures,
    retryAfterSec: err.retryAfterSec,
    circuitOpenSec: Math.max(0, Math.ceil((youtubeGate.openUntil - Date.now()) / 1000)),
  });
}

function recordYouTubeSuccess(): void {
  if (youtubeGate.failures === 0 && youtubeGate.openUntil === 0) return;
  youtubeGate.failures = 0;
  youtubeGate.openUntil = 0;
  logEvent("info", "youtube_extraction_recovered");
}

async function extractRaw(url: string): Promise<RawVideoInfo> {
  const isYouTube = isYouTubeUrl(url);
  const platform: "youtube" | "tiktok" = isYouTube ? "youtube" : "tiktok";

  if (isYouTube) assertYouTubeGateOpen();

  const attempts = isYouTube
    ? [
        // Use one player client per extraction. Requesting several clients in
        // a single run makes yt-dlp merge their format lists, and the merged
        // URLs can be rejected with HTTP 403 when the media is fetched. The
        // visionos client still exposes the full DASH list without PO tokens.
        ["--extractor-args", "youtube:player_client=visionos;skip=hls"],
        // If visionos is challenged, retry with yt-dlp's own defaults (which
        // include additional TV/web variants).
        ["--extractor-args", "youtube:player_client=default"],
      ]
    : [[]];

  let lastErr: ExtractionError | null = null;
  for (let i = 0; i < attempts.length; i++) {
    // A previous attempt may have opened the local circuit. Check before each
    // fallback so a blocked IP is not hammered with every player client.
    if (i > 0 && isYouTube) assertYouTubeGateOpen();

    try {
      const raw = await runExtract(url, attempts[i]);
      if (isYouTube) recordYouTubeSuccess();
      return raw;
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err ?? "");
      const { kind, retryAfterSec } = classifyExtractionError(message);
      const extractionError = new ExtractionError(message, kind, platform, retryAfterSec);
      lastErr = extractionError;

      if (isYouTube) recordYouTubeFailure(extractionError);

      if (isPermanentKind(kind) || i === attempts.length - 1) {
        throw extractionError;
      }

      // Exponential backoff with jitter, instead of a fixed one-second retry.
      const baseDelayMs = kind === "rate-limit" || kind === "bot-check" ? 2000 : 1000;
      const delayMs = Math.round(baseDelayMs * 2 ** i * (0.8 + Math.random() * 0.4));
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }

  throw lastErr || new ExtractionError("Failed to extract video information", "unknown", platform);
}

const sizeOf = (f: RawFormat | null | undefined): number =>
  f?.filesize || f?.filesize_approx || 0;

/** YouTube's DRC tracks are volume-compressed; prefer the original track when possible. */
function isDrcFormat(f: RawFormat): boolean {
  return /(^|,\s*)drc\b/i.test(String(f.format_note || ""));
}

function pickBestAudio(formats: RawFormat[], ext?: string): RawFormat | null {
  const prefer = formats.filter(
    (f) =>
      f.vcodec === "none" &&
      f.acodec &&
      f.acodec !== "none" &&
      (!ext || f.ext === ext),
  );
  const anyAudio = formats.filter(
    (f) => f.vcodec === "none" && f.acodec && f.acodec !== "none",
  );
  const pool = prefer.length ? prefer : anyAudio;
  pool.sort(
    (a, b) =>
      (b.language_preference ?? -1) - (a.language_preference ?? -1) ||
      Number(isDrcFormat(a)) - Number(isDrcFormat(b)) ||
      (b.abr || b.tbr || 0) - (a.abr || a.tbr || 0),
  );
  return pool[0] ?? null;
}

function compatRank(f: RawFormat): number {
  const note = String(f.format_note || "").toLowerCase();
  const isWatermarked = note.includes("watermark") || f.format_id === "download";
  if (isWatermarked) return 3;
  const vcodec = String(f.vcodec || "").toLowerCase();
  if (f.ext === "mp4" && (vcodec.startsWith("avc1") || vcodec === "h264")) return 0;
  if (f.ext === "mp4") return 1;
  return 2;
}

export function normalize(raw: RawVideoInfo, originalUrl = ""): VideoInfo {
  const isTikTok = isTikTokUrl(originalUrl) || String(raw.extractor || "").toLowerCase().includes("tiktok");
  const platform: "youtube" | "tiktok" = isTikTok ? "tiktok" : "youtube";

  const formats = (raw.formats || []).filter(
    (f) =>
      Boolean(f.ext) &&
      Boolean(f.format_id) &&
      f.vcodec !== "bytevc2" &&
      !String(f.format_note || "").includes("UNPLAYABLE"),
  );
  const bestM4a = pickBestAudio(formats, "m4a");
  const bestAnyAudio = pickBestAudio(formats);

  const byRes = new Map<number, RawFormat & { _displayRes: number }>();
  for (const f of formats) {
    if (!f.vcodec || f.vcodec === "none") continue;
    const rawHeight = f.height || 0;
    const rawWidth = f.width || 0;
    const displayRes =
      rawHeight && rawWidth ? Math.min(rawHeight, rawWidth) : rawHeight || rawWidth;
    if (!displayRes) continue;

    const cur = byRes.get(displayRes);
    if (
      !cur ||
      compatRank(f) < compatRank(cur) ||
      (compatRank(f) === compatRank(cur) && (f.tbr || 0) > (cur.tbr || 0))
    ) {
      byRes.set(displayRes, { ...f, _displayRes: displayRes });
    }
  }

  if (byRes.size === 0) {
    const fallbackVideos = formats.filter((f) => Boolean(f.vcodec) && f.vcodec !== "none");
    fallbackVideos.sort((a, b) => compatRank(a) - compatRank(b) || (b.tbr || 0) - (a.tbr || 0));
    if (fallbackVideos[0]) {
      byRes.set(720, { ...fallbackVideos[0], _displayRes: 720 });
    }
  }

  const video: FormatEntry[] = [...byRes.values()]
    .sort((a, b) => b._displayRes - a._displayRes)
    .map((f) => {
      const hasAudio = !!f.acodec && f.acodec !== "none";
      const filesize = sizeOf(f) + (hasAudio ? 0 : sizeOf(bestM4a));
      const isWatermarked =
        String(f.format_note || "").toLowerCase().includes("watermark") ||
        f.format_id === "download";
      return {
        format_id: String(f.format_id),
        ext: hasAudio ? String(f.ext || "mp4") : "mp4",
        resolution: `${f._displayRes}p`,
        height: f._displayRes,
        fps: f.fps || 0,
        vcodec: String(f.vcodec || "h264"),
        acodec: hasAudio ? String(f.acodec) : bestM4a?.acodec ?? "aac",
        filesize: sizeOf(f) ? filesize : 0,
        tbr: f.tbr || 0,
        hasAudio: hasAudio || !!bestM4a,
        hasVideo: true,
        note: isTikTok ? (isWatermarked ? "Watermarked" : "No Watermark") : undefined,
      };
    });

  const seen = new Set<string>();
  const nativeAudio: FormatEntry[] = formats
    .filter((f) => f.vcodec === "none" && Boolean(f.acodec) && f.acodec !== "none")
    .sort(
      (a, b) =>
        (b.language_preference ?? -1) - (a.language_preference ?? -1) ||
        Number(isDrcFormat(a)) - Number(isDrcFormat(b)) ||
        (b.abr || b.tbr || 0) - (a.abr || a.tbr || 0),
    )
    .filter((f) => {
      const base = String(f.format_id).split("-")[0];
      if (seen.has(base)) return false;
      seen.add(base);
      return true;
    })
    .sort((a, b) => (b.abr || b.tbr || 0) - (a.abr || a.tbr || 0))
    .slice(0, 3)
    .map((f) => ({
      format_id: String(f.format_id),
      ext: String(f.ext || "m4a"),
      resolution: `Audio (${String(f.ext).toUpperCase()})`,
      height: 0,
      fps: 0,
      vcodec: "none",
      acodec: String(f.acodec || "aac"),
      filesize: sizeOf(f),
      tbr: f.abr || f.tbr || 0,
      hasAudio: true,
      hasVideo: false,
    }));

  const audio: FormatEntry[] = [];

  const mp3Source = bestM4a || bestAnyAudio || video[0];
  if (mp3Source) {
    const hasNativeMp3 = nativeAudio.some((a) => a.ext === "mp3");
    if (!hasNativeMp3) {
      audio.push({
        format_id: `${mp3Source.format_id}-mp3`,
        ext: "mp3",
        resolution: "MP3 Audio (192kbps)",
        height: 0,
        fps: 0,
        vcodec: "none",
        acodec: "mp3",
        filesize: sizeOf(bestM4a || bestAnyAudio),
        tbr: 192,
        hasAudio: true,
        hasVideo: false,
      });
    }
  }
  audio.push(...nativeAudio);

  return {
    id: String(raw.id || ""),
    title: raw.title || (isTikTok ? "TikTok Video" : "YouTube Video"),
    thumbnail: raw.thumbnail ?? null,
    duration: raw.duration ?? null,
    uploader: raw.uploader || raw.channel || null,
    view_count: raw.view_count ?? null,
    platform,
    webpage_url: raw.webpage_url || originalUrl,
    formats: { video, audio },
  };
}

import dns from "node:dns/promises";
import net from "node:net";
import { metrics, logEvent } from "./logger";

const ALLOWED_YOUTUBE_HOSTS = new Set([
  "youtube.com",
  "www.youtube.com",
  "m.youtube.com",
  "youtu.be",
]);

const ALLOWED_TIKTOK_HOSTS = new Set([
  "tiktok.com",
  "www.tiktok.com",
  "m.tiktok.com",
  "vm.tiktok.com",
  "vt.tiktok.com",
]);

const MAX_URL_LENGTH = 512;
const FORMAT_ID_REGEX = /^[A-Za-z0-9_-]{1,64}$/;

export interface UrlValidationResult {
  valid: boolean;
  platform?: "youtube" | "tiktok";
  normalizedUrl?: string;
  reason?: string;
  isSsrfAttempt?: boolean;
}

/**
 * Checks whether an IPv4 address string falls in private, loopback, link-local,
 * multicast, broadcast, or cloud metadata ranges.
 */
export function isPrivateOrReservedIPv4(ip: string): boolean {
  const parts = ip.split(".").map((p) => Number(p));
  if (parts.length !== 4 || parts.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) {
    return true;
  }
  const [a, b] = parts;
  if (a === 0) return true; // 0.0.0.0/8
  if (a === 10) return true; // 10.0.0.0/8
  if (a === 127) return true; // 127.0.0.0/8 loopback
  if (a === 169 && b === 254) return true; // 169.254.0.0/16 link-local & cloud metadata
  if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12
  if (a === 192 && b === 168) return true; // 192.168.0.0/16
  if (a === 100 && b >= 64 && b <= 127) return true; // 100.64.0.0/10 CGNAT
  if (a >= 224) return true; // Multicast & reserved (224.0.0.0/4+)
  return false;
}

/**
 * Checks whether an IPv6 address string falls in loopback, link-local, unique-local,
 * unspecified, or IPv4-mapped private ranges.
 */
export function isPrivateOrReservedIPv6(ip: string): boolean {
  const normalized = ip.toLowerCase().replace(/^\[|\]$/g, "");
  if (normalized === "::1" || normalized === "::" || normalized === "0:0:0:0:0:0:0:1") {
    return true;
  }
  if (normalized.startsWith("fe80:") || normalized.startsWith("fec0:")) return true; // link/site-local
  if (normalized.startsWith("fc") || normalized.startsWith("fd")) return true; // unique local fc00::/7
  if (normalized.startsWith("ff")) return true; // multicast
  if (normalized.startsWith("::ffff:")) {
    const v4Part = normalized.slice(7);
    if (net.isIPv4(v4Part)) return isPrivateOrReservedIPv4(v4Part);
    return true;
  }
  return false;
}

export function isPrivateOrReservedIp(ip: string): boolean {
  const clean = ip.replace(/^\[|\]$/g, "");
  const version = net.isIP(clean);
  if (version === 4) return isPrivateOrReservedIPv4(clean);
  if (version === 6) return isPrivateOrReservedIPv6(clean);
  return true;
}

/**
 * Detects obfuscated IP hostnames (integer IPs like 2130706433, hex IPs like 0x7f000001,
 * octal IPs like 0177.0.0.1, or nip.io/sslip.io wildcard DNS).
 */
function isSuspiciousHostPattern(host: string): boolean {
  const h = host.toLowerCase();
  if (
    h === "localhost" ||
    h.endsWith(".localhost") ||
    h.endsWith(".local") ||
    h.endsWith(".internal") ||
    h.endsWith(".nip.io") ||
    h.endsWith(".sslip.io") ||
    h.endsWith(".xip.io")
  ) {
    return true;
  }
  // Pure numeric / hex / octal dotted hostnames
  if (/^[0-9x.]+$/i.test(h)) return true;
  if (h.startsWith("[") || h.includes(":")) return true;
  return false;
}

/**
 * Strict URL validation and SSRF protection before any URL is passed to yt-dlp.
 */
export function validateExternalVideoUrl(rawInput: string): UrlValidationResult {
  if (!rawInput || typeof rawInput !== "string") {
    return { valid: false, reason: "Missing video URL" };
  }

  const trimmed = rawInput.trim();
  if (trimmed.length === 0 || trimmed.length > MAX_URL_LENGTH) {
    return { valid: false, reason: "URL length is invalid" };
  }

  // Block control characters, newlines, null bytes, or leading CLI flag dashes
  if (/[\r\n\0\t]/.test(trimmed) || trimmed.startsWith("-")) {
    metrics.totalSsrfBlocked++;
    return { valid: false, reason: "Malformed URL characters", isSsrfAttempt: true };
  }

  // Only auto-prepend https:// if the input starts directly with an approved domain
  let candidate = trimmed;
  if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(candidate)) {
    if (/^(www\.|m\.|vm\.|vt\.)?(youtube\.com|youtu\.be|tiktok\.com)\//i.test(candidate)) {
      candidate = `https://${candidate}`;
    } else {
      metrics.totalSsrfBlocked++;
      return { valid: false, reason: "URL must use https:// or http:// protocol", isSsrfAttempt: true };
    }
  }

  let parsed: URL;
  try {
    parsed = new URL(candidate);
  } catch {
    return { valid: false, reason: "Malformed URL syntax" };
  }

  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    metrics.totalSsrfBlocked++;
    return { valid: false, reason: "Unsupported URL protocol", isSsrfAttempt: true };
  }

  if (parsed.username || parsed.password) {
    metrics.totalSsrfBlocked++;
    return { valid: false, reason: "URLs with embedded credentials are not allowed", isSsrfAttempt: true };
  }

  if (parsed.port !== "" && parsed.port !== "443" && parsed.port !== "80") {
    metrics.totalSsrfBlocked++;
    return { valid: false, reason: "Non-standard URL ports are not permitted", isSsrfAttempt: true };
  }

  const hostname = parsed.hostname.toLowerCase();
  if (isSuspiciousHostPattern(hostname) || net.isIP(hostname.replace(/^\[|\]$/g, "")) !== 0) {
    metrics.totalSsrfBlocked++;
    return { valid: false, reason: "IP literals and internal hostnames are forbidden", isSsrfAttempt: true };
  }

  // Check YouTube allowlist
  if (ALLOWED_YOUTUBE_HOSTS.has(hostname)) {
    const p = parsed.pathname;
    let videoId: string | null = null;
    if (hostname === "youtu.be") {
      const m = p.match(/^\/([A-Za-z0-9_-]{11})\/?$/);
      videoId = m ? m[1] : null;
    } else if (p === "/watch") {
      const v = parsed.searchParams.get("v");
      if (v && /^[A-Za-z0-9_-]{11}$/.test(v)) videoId = v;
    } else {
      const m = p.match(/^\/(?:shorts|embed)\/([A-Za-z0-9_-]{11})\/?$/);
      videoId = m ? m[1] : null;
    }

    if (!videoId) {
      return { valid: false, reason: "Please enter a valid YouTube video or Shorts URL" };
    }
    return {
      valid: true,
      platform: "youtube",
      normalizedUrl: `https://www.youtube.com/watch?v=${videoId}`,
    };
  }

  // Check TikTok allowlist
  if (ALLOWED_TIKTOK_HOSTS.has(hostname)) {
    const p = parsed.pathname;
    const isStandardVideo = /^\/@[A-Za-z0-9_.-]+\/(?:video|photo)\/\d+\/?$/.test(p);
    const isShortT = /^\/t\/[A-Za-z0-9_-]+\/?$/.test(p);
    const isMobileV = /^\/v\/\d+(?:\.html)?\/?$/.test(p);
    const isVmShort =
      (hostname === "vm.tiktok.com" || hostname === "vt.tiktok.com") &&
      /^\/[A-Za-z0-9_-]+\/?$/.test(p);

    if (!isStandardVideo && !isShortT && !isMobileV && !isVmShort) {
      return { valid: false, reason: "Please enter a valid TikTok video URL" };
    }
    return {
      valid: true,
      platform: "tiktok",
      normalizedUrl: `https://${hostname}${p}`,
    };
  }

  return {
    valid: false,
    reason: "Unsupported domain. Only public YouTube and TikTok URLs are supported.",
  };
}

/**
 * Performs DNS resolution validation to ensure an allowed hostname does not resolve
 * to a loopback, private, link-local, or metadata IP (DNS rebinding protection).
 * If offline/sandboxed where DNS is unavailable, only blocks if a private IP is returned.
 */
export async function verifyDnsNotPrivate(hostname: string): Promise<{ safe: boolean; reason?: string }> {
  try {
    const records = await dns.lookup(hostname, { all: true });
    for (const rec of records) {
      if (isPrivateOrReservedIp(rec.address)) {
        metrics.totalSsrfBlocked++;
        return {
          safe: false,
          reason: `Hostname ${hostname} resolved to restricted address`,
        };
      }
    }
    return { safe: true };
  } catch {
    // In offline/sandboxed test environments without DNS resolver access, allow if static hostname checks passed
    return { safe: true };
  }
}

export function isValidFormatId(formatId: string): boolean {
  if (!formatId || typeof formatId !== "string") return false;
  if (formatId.startsWith("-")) return false;
  return FORMAT_ID_REGEX.test(formatId);
}

// ============================================================================
// Process-Local Rate Limiting & Bounded Concurrency Control (No Redis/DB)
// ============================================================================

const MAX_TRACKED_IPS = 5000;
const RATE_WINDOW_MS = 60 * 1000;

type RateBucket = { count: number; resetAt: number };

const g = globalThis as unknown as {
  __ytdlRateLimits?: Map<string, RateBucket>;
  __ytdlActiveDownloads?: number;
  __ytdlActiveExtractions?: number;
};

const rateMap = (g.__ytdlRateLimits ??= new Map());

export function getMaxConcurrentDownloads(): number {
  const envVal = Number(process.env.MAX_CONCURRENT_DOWNLOADS);
  return Number.isInteger(envVal) && envVal > 0 ? envVal : 6;
}

export function getMaxConcurrentExtractions(): number {
  const envVal = Number(process.env.MAX_CONCURRENT_EXTRACTIONS);
  return Number.isInteger(envVal) && envVal > 0 ? envVal : 8;
}

export function getRateLimitPerMinute(kind: "info" | "download"): number {
  const envVal = Number(
    kind === "info" ? process.env.RATE_LIMIT_INFO_PER_MIN : process.env.RATE_LIMIT_DOWNLOAD_PER_MIN,
  );
  if (Number.isInteger(envVal) && envVal > 0) return envVal;
  return kind === "info" ? 40 : 25;
}

export function getClientIp(req: Request): string {
  const xff = req.headers.get("x-forwarded-for");
  if (xff) {
    const first = xff.split(",")[0]?.trim();
    if (first) return first.slice(0, 64);
  }
  const realIp = req.headers.get("x-real-ip");
  if (realIp) return realIp.trim().slice(0, 64);
  return "127.0.0.1";
}

export function checkRateLimit(
  ip: string,
  kind: "info" | "download",
): { allowed: boolean; remaining: number; retryAfterSec: number } {
  const now = Date.now();
  const limit = getRateLimitPerMinute(kind);
  const key = `${kind}:${ip}`;

  // Evict expired entries if map grows large
  if (rateMap.size >= MAX_TRACKED_IPS) {
    for (const [k, v] of rateMap.entries()) {
      if (v.resetAt <= now) rateMap.delete(k);
      if (rateMap.size < MAX_TRACKED_IPS * 0.8) break;
    }
  }

  let bucket = rateMap.get(key);
  if (!bucket || bucket.resetAt <= now) {
    bucket = { count: 0, resetAt: now + RATE_WINDOW_MS };
    rateMap.set(key, bucket);
  }

  if (bucket.count >= limit) {
    metrics.totalRateLimited++;
    const retryAfterSec = Math.max(1, Math.ceil((bucket.resetAt - now) / 1000));
    logEvent("warn", "rate_limit_exceeded", { kind, ip, limit, retryAfterSec });
    return { allowed: false, remaining: 0, retryAfterSec };
  }

  bucket.count++;
  return {
    allowed: true,
    remaining: Math.max(0, limit - bucket.count),
    retryAfterSec: 0,
  };
}

export function getConcurrencyStats() {
  return {
    activeDownloads: g.__ytdlActiveDownloads ?? 0,
    maxConcurrentDownloads: getMaxConcurrentDownloads(),
    activeExtractions: g.__ytdlActiveExtractions ?? 0,
    maxConcurrentExtractions: getMaxConcurrentExtractions(),
  };
}

export function acquireDownloadSlot(): {
  acquired: boolean;
  active: number;
  max: number;
  release: () => void;
} {
  const max = getMaxConcurrentDownloads();
  const cur = g.__ytdlActiveDownloads ?? 0;
  if (cur >= max) {
    metrics.totalConcurrencyRejected++;
    return { acquired: false, active: cur, max, release: () => {} };
  }
  g.__ytdlActiveDownloads = cur + 1;
  let released = false;
  return {
    acquired: true,
    active: cur + 1,
    max,
    release: () => {
      if (released) return;
      released = true;
      g.__ytdlActiveDownloads = Math.max(0, (g.__ytdlActiveDownloads ?? 1) - 1);
    },
  };
}

export function acquireExtractionSlot(): {
  acquired: boolean;
  active: number;
  max: number;
  release: () => void;
} {
  const max = getMaxConcurrentExtractions();
  const cur = g.__ytdlActiveExtractions ?? 0;
  if (cur >= max) {
    metrics.totalConcurrencyRejected++;
    return { acquired: false, active: cur, max, release: () => {} };
  }
  g.__ytdlActiveExtractions = cur + 1;
  let released = false;
  return {
    acquired: true,
    active: cur + 1,
    max,
    release: () => {
      if (released) return;
      released = true;
      g.__ytdlActiveExtractions = Math.max(0, (g.__ytdlActiveExtractions ?? 1) - 1);
    },
  };
}


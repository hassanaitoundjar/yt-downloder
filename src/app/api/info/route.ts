import { NextResponse } from "next/server";
import { extractInfo, ExtractionError, isYouTubeLimitError } from "@/lib/yt-dlp";
import {
  validateExternalVideoUrl,
  getClientIp,
  checkRateLimit,
  acquireExtractionSlot,
} from "@/lib/security";
import { generateRequestId, logEvent, metrics } from "@/lib/logger";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const reqId = generateRequestId();
  const ip = getClientIp(req);
  metrics.totalInfoRequests++;

  const rate = checkRateLimit(ip, "info");
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many metadata requests. Please wait a moment and try again." },
      {
        status: 429,
        headers: {
          "Retry-After": String(rate.retryAfterSec),
          "X-Request-Id": reqId,
          "X-Robots-Tag": "noindex, nofollow, noarchive",
        },
      },
    );
  }

  const { searchParams } = new URL(req.url);
  const url = searchParams.get("url");

  if (!url || typeof url !== "string") {
    return NextResponse.json(
      { error: "Missing url parameter" },
      { status: 400, headers: { "X-Request-Id": reqId } },
    );
  }

  const validation = validateExternalVideoUrl(url);
  if (!validation.valid) {
    logEvent("warn", "info_url_rejected", {
      reqId,
      ip,
      reason: validation.reason,
      ssrf: Boolean(validation.isSsrfAttempt),
    });
    return NextResponse.json(
      { error: validation.reason || "Please enter a valid YouTube or TikTok video URL" },
      { status: 400, headers: { "X-Request-Id": reqId } },
    );
  }

  const slot = acquireExtractionSlot();
  if (!slot.acquired) {
    logEvent("warn", "info_concurrency_rejected", {
      reqId,
      ip,
      active: slot.active,
      max: slot.max,
    });
    return NextResponse.json(
      { error: "Server is busy processing other requests. Please try again in a few seconds." },
      {
        status: 429,
        headers: {
          "Retry-After": "5",
          "X-Request-Id": reqId,
          "X-Robots-Tag": "noindex, nofollow, noarchive",
        },
      },
    );
  }

  const startMs = Date.now();
  try {
    const info = await extractInfo(url);
    logEvent("info", "info_extracted", {
      reqId,
      platform: info.platform,
      videoId: info.id,
      durationMs: Date.now() - startMs,
    });
    return NextResponse.json(info, {
      headers: {
        "X-Request-Id": reqId,
        "X-Robots-Tag": "noindex, nofollow, noarchive",
      },
    });
  } catch (err: unknown) {
    const extraction = err instanceof ExtractionError ? err : null;
    const m = err instanceof Error ? err.message : String(err ?? "");
    let message = "Failed to fetch video information.";

    if (extraction) {
      switch (extraction.kind) {
        case "unavailable":
        case "private":
          message = "This video is unavailable, deleted, or private.";
          break;
        case "members-only":
          message = "This video is members-only.";
          break;
        case "region-blocked":
          message = "This video is not available in this server's region.";
          break;
        case "age-restricted":
          message = "This video is age-restricted or requires login.";
          break;
        case "bot-check":
        case "rate-limit":
          message =
            "YouTube is temporarily limiting requests from this server. Please try again in a minute.";
          break;
        case "timeout":
          message = "Timed out while contacting the media server. Please try again.";
          break;
        default:
          break;
      }
    } else if (/video unavailable|status code 10204|private video|this video is private/i.test(m)) {
      message = "This video is unavailable, deleted, or private.";
    } else if (m.includes("join this")) {
      message = "This video is members-only.";
    } else if (/not available in your country|blocked it in your country/i.test(m)) {
      message = "This video is not available in this server's region.";
    } else if (/age[- ]restricted|confirm your age|Log in for access/i.test(m)) {
      message = "This video is age-restricted or requires login.";
    } else if (m.includes("Timed out")) {
      message = "Timed out while contacting the media server. Please try again.";
    } else if (/bot|Sign in|PO token|403|429|too many requests|page needs to be reloaded/i.test(m)) {
      message =
        "YouTube is temporarily limiting requests from this server. Please try again in a minute.";
    }

    const limited = isYouTubeLimitError(err);
    const retryAfterSec = limited
      ? String(Math.max(10, Math.min(extraction?.retryAfterSec ?? 60, 300)))
      : null;
    const headers: Record<string, string> = { "X-Request-Id": reqId };
    if (retryAfterSec) headers["Retry-After"] = retryAfterSec;

    logEvent("error", "info_extraction_failed", {
      reqId,
      durationMs: Date.now() - startMs,
      errorKind: extraction?.kind ?? "unknown",
      retryAfterSec: retryAfterSec ? Number(retryAfterSec) : null,
      error: m.slice(0, 200),
    });
    // Never leak internal file paths, command arguments, or raw stderr stack traces to the client
    return NextResponse.json(
      { error: message, requestId: reqId },
      { status: limited ? 429 : 422, headers },
    );
  } finally {
    slot.release();
  }
}

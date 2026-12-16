import { NextResponse } from "next/server";
import { spawn, type ChildProcess } from "node:child_process";
import { mkdir, readdir, rm, stat } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import type { Readable } from "node:stream";
import {
  getVideoInfo,
  acquireCacheFileLock,
  ExtractionError,
  isYouTubeLimitError,
  getYtDlpDownloadArgs,
} from "@/lib/yt-dlp";
import {
  validateExternalVideoUrl,
  isValidFormatId,
  getClientIp,
  checkRateLimit,
  acquireDownloadSlot,
} from "@/lib/security";
import { generateRequestId, logEvent, metrics } from "@/lib/logger";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const YTDLP = process.env.YTDLP_PATH || "yt-dlp";
const FFMPEG = process.env.FFMPEG_PATH || "ffmpeg";
/** Hard cap so abandoned downloads never leave processes running. */
const MAX_DOWNLOAD_MS = Number(process.env.MAX_DOWNLOAD_MS) || 30 * 60 * 1000;
/** 2 MB stream buffer high-water mark for TCP backpressure control. */
const STREAM_HIGH_WATER_MARK = 2 * 1024 * 1024;
/** Short-lived preloaded audio tracks, merged locally with the streamed video. */
const AUDIO_TMP_DIR = process.env.AUDIO_TMP_DIR || path.join(os.tmpdir(), "ytdl-audio");
/** Abort an audio preload that takes longer than this. */
const AUDIO_PRELOAD_TIMEOUT_MS = Number(process.env.AUDIO_PRELOAD_TIMEOUT_MS) || 60 * 1000;
/** Remove orphaned preloaded audio files older than this (never deletes an active download). */
const AUDIO_TMP_MAX_AGE_MS = Math.max(
  Number(process.env.AUDIO_TMP_MAX_AGE_MS) || 60 * 60 * 1000,
  MAX_DOWNLOAD_MS + 5 * 60 * 1000,
);
/** Throttle background sweeps of the audio temp directory. */
const AUDIO_SWEEP_INTERVAL_MS = 5 * 60 * 1000;

function terminateChild(proc: ChildProcess): void {
  try {
    if (proc.exitCode !== null || proc.killed) return;
    proc.kill("SIGTERM");
    const forceKill = setTimeout(() => {
      try {
        if (proc.exitCode === null) proc.kill("SIGKILL");
      } catch {
        // already exited
      }
    }, 1000);
    if (typeof forceKill.unref === "function") forceKill.unref();
  } catch {
    // already exited
  }
}

let lastAudioSweepAt = 0;

async function sweepStaleAudioFiles(): Promise<void> {
  const now = Date.now();
  if (now - lastAudioSweepAt < AUDIO_SWEEP_INTERVAL_MS) return;
  lastAudioSweepAt = now;

  try {
    const files = await readdir(/*turbopackIgnore: true*/ AUDIO_TMP_DIR);
    await Promise.all(
      files
        .filter((file) => file.endsWith(".m4a"))
        .map(async (file) => {
          const filePath = path.join(AUDIO_TMP_DIR, file);
          try {
            const fileStat = await stat(filePath);
            if (now - fileStat.mtimeMs >= AUDIO_TMP_MAX_AGE_MS) {
              await rm(filePath, { force: true });
            }
          } catch {
            // file vanished or is unreadable
          }
        }),
    );
  } catch {
    // directory does not exist yet
  }
}

/**
 * Downloads only the audio track to a local file. The video can then be
 * streamed directly while ffmpeg muxes it with this local audio, instead of
 * making yt-dlp fetch both remote streams through ffmpeg.
 */
function preloadAudioTrack(
  infoJsonPath: string,
  audioFormatId: string,
  destination: string,
  signal: AbortSignal,
  networkArgs: string[],
): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(new Error("Download cancelled"));
      return;
    }

    const proc = spawn(
      /*turbopackIgnore: true*/ YTDLP,
      [
        "--load-info-json",
        infoJsonPath,
        ...networkArgs,
        "--no-warnings",
        "--quiet",
        "--no-part",
        "--force-overwrites",
        "-f",
        audioFormatId,
        "-o",
        destination,
      ],
      { shell: false, stdio: ["ignore", "ignore", "pipe"] },
    );

    metrics.activeChildProcesses++;
    let settled = false;
    let stderr = "";

    const timer = setTimeout(() => {
      terminateChild(proc);
      done(new Error("Audio preload timed out"));
    }, AUDIO_PRELOAD_TIMEOUT_MS);
    if (typeof timer.unref === "function") timer.unref();

    function done(err?: Error) {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      signal.removeEventListener("abort", onAbort);
      metrics.activeChildProcesses = Math.max(0, metrics.activeChildProcesses - 1);
      if (err) reject(err);
      else resolve();
    }

    function onAbort() {
      terminateChild(proc);
      done(new Error("Download cancelled"));
    }

    signal.addEventListener("abort", onAbort, { once: true });
    if (signal.aborted) {
      onAbort();
      return;
    }

    proc.stderr?.on("data", (chunk: Buffer) => {
      if (stderr.length < 4096) stderr += chunk.toString();
    });
    proc.on("error", (err) => done(err));
    proc.on("close", (code) => {
      if (code === 0) done();
      else done(new Error(stderr.trim() || `yt-dlp exited with code ${code}`));
    });
  });
}

export async function GET(req: Request) {
  const reqId = generateRequestId();
  const ip = getClientIp(req);

  const rate = checkRateLimit(ip, "download");
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Download rate limit exceeded. Please wait before starting another download." },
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
  const formatId = searchParams.get("f");

  if (!url || !formatId) {
    return NextResponse.json(
      { error: "Missing url or format parameter" },
      { status: 400, headers: { "X-Request-Id": reqId } },
    );
  }

  const validation = validateExternalVideoUrl(url);
  if (!validation.valid) {
    logEvent("warn", "download_url_rejected", {
      reqId,
      ip,
      reason: validation.reason,
      ssrf: Boolean(validation.isSsrfAttempt),
    });
    return NextResponse.json(
      { error: validation.reason || "Invalid YouTube or TikTok URL" },
      { status: 400, headers: { "X-Request-Id": reqId } },
    );
  }

  if (!isValidFormatId(formatId)) {
    logEvent("warn", "download_format_rejected", { reqId, ip, formatId });
    return NextResponse.json(
      { error: "Invalid format identifier" },
      { status: 400, headers: { "X-Request-Id": reqId } },
    );
  }

  const slot = acquireDownloadSlot();
  if (!slot.acquired) {
    logEvent("warn", "download_concurrency_rejected", {
      reqId,
      ip,
      active: slot.active,
      max: slot.max,
    });
    return NextResponse.json(
      {
        error: "Maximum concurrent downloads reached on this server. Please retry in a few seconds.",
      },
      {
        status: 429,
        headers: {
          "Retry-After": "10",
          "X-Request-Id": reqId,
          "X-Robots-Tag": "noindex, nofollow, noarchive",
        },
      },
    );
  }

  let cached;
  try {
    cached = await getVideoInfo(url);
  } catch (err) {
    slot.release();
    metrics.totalDownloadsFailed++;

    const extraction = err instanceof ExtractionError ? err : null;
    const limited = isYouTubeLimitError(err);
    const retryAfterSec = limited
      ? String(Math.max(10, Math.min(extraction?.retryAfterSec ?? 60, 300)))
      : null;
    const headers: Record<string, string> = { "X-Request-Id": reqId };
    if (retryAfterSec) headers["Retry-After"] = retryAfterSec;

    logEvent("warn", "download_info_failed", {
      reqId,
      errorKind: extraction?.kind ?? "unknown",
      retryAfterSec: retryAfterSec ? Number(retryAfterSec) : null,
    });

    return NextResponse.json(
      {
        error: limited
          ? "YouTube is temporarily limiting requests from this server. Please try again in a minute."
          : "Unable to resolve media stream information",
        requestId: reqId,
      },
      { status: limited ? 429 : 422, headers },
    );
  }

  const { info, infoJsonPath, bestM4aAudioId, muxedFormatIds } = cached;
  const downloadArgs = getYtDlpDownloadArgs(info.platform);
  const format = [...info.formats.video, ...info.formats.audio].find(
    (f) => f.format_id === formatId,
  );
  if (!format) {
    slot.release();
    return NextResponse.json(
      { error: "Unknown format for this video" },
      { status: 400, headers: { "X-Request-Id": reqId } },
    );
  }

  const isMp3Transcode = format.format_id.endsWith("-mp3");
  const rawFormatId = isMp3Transcode ? format.format_id.slice(0, -4) : format.format_id;

  // Video-only streams (most YouTube formats above 360p) need the audio track merged in.
  const needsMerge =
    !isMp3Transcode &&
    format.hasVideo &&
    bestM4aAudioId !== null &&
    !muxedFormatIds.has(rawFormatId);
  const ext = isMp3Transcode ? "mp3" : needsMerge ? "mp4" : format.ext;

  const safeTitle =
    (info.title || "video")
      .replace(/[^a-z0-9]+/gi, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 80) || "video";

  const contentType =
    ext === "mp4"
      ? "video/mp4"
      : ext === "mp3"
        ? "audio/mpeg"
        : ext === "m4a"
          ? "audio/mp4"
          : ext === "webm"
            ? format.hasVideo
              ? "video/webm"
              : "audio/webm"
            : "application/octet-stream";

  const headers = new Headers({
    "Content-Disposition": `attachment; filename="${safeTitle}.${ext}"`,
    "Content-Type": contentType,
    "X-Content-Type-Options": "nosniff",
    "Cache-Control": "no-store",
    "X-Robots-Tag": "noindex, nofollow, noarchive",
    "X-Request-Id": reqId,
  });
  if (format.filesize) headers.set("X-Expected-Size", String(format.filesize));

  // Lock the cached info JSON file so background cleanup never unlinks it while
  // the audio preload and the stream process read it.
  const releaseCacheLock = acquireCacheFileLock(infoJsonPath);

  // Preload the audio track locally. Streaming a merged `video+audio` selector
  // through `-o -` makes yt-dlp fetch both remote streams with ffmpeg, which is
  // significantly slower than yt-dlp's native downloader.
  let preloadedAudioPath: string | null = null;
  if (needsMerge && bestM4aAudioId !== null) {
    const audioPath = path.join(
      AUDIO_TMP_DIR,
      `${reqId.replace(/[^a-zA-Z0-9_-]/g, "_")}.m4a`,
    );
    const preloadStartedAt = Date.now();
    try {
      await mkdir(AUDIO_TMP_DIR, { recursive: true, mode: 0o700 });
      sweepStaleAudioFiles().catch(() => {});
      await preloadAudioTrack(
        infoJsonPath,
        bestM4aAudioId,
        audioPath,
        req.signal,
        downloadArgs,
      );
      const audioStat = await stat(audioPath);
      if (audioStat.size <= 0) {
        throw new Error("Preloaded audio track is empty");
      }
      preloadedAudioPath = audioPath;
      logEvent("info", "audio_preload_completed", {
        reqId,
        videoId: info.id,
        audioFormatId: bestM4aAudioId,
        bytes: audioStat.size,
        durationMs: Date.now() - preloadStartedAt,
      });
    } catch (err) {
      await rm(audioPath, { force: true }).catch(() => {});
      if (req.signal.aborted) {
        releaseCacheLock();
        slot.release();
        return new NextResponse(null, {
          status: 499,
          headers: { "X-Request-Id": reqId },
        });
      }
      // Fall back to the previous live-merge path if the preload fails.
      logEvent("warn", "audio_preload_failed", {
        reqId,
        videoId: info.id,
        audioFormatId: bestM4aAudioId,
        error: (err as Error)?.message?.slice(0, 200),
      });
      preloadedAudioPath = null;
    }
  }

  // When the audio is already local, only the video needs to come from yt-dlp.
  const selector = needsMerge && !preloadedAudioPath
    ? `${rawFormatId}+${bestM4aAudioId!}`
    : rawFormatId;

  const procs: ChildProcess[] = [];
  let activeOutput: Readable | null = null;
  let procsCleaned = false;
  let spawnedProcCount = 0;

  const killAll = () => {
    if (procsCleaned) return;
    procsCleaned = true;
    metrics.activeChildProcesses = Math.max(0, metrics.activeChildProcesses - spawnedProcCount);
    spawnedProcCount = 0;

    for (const p of procs) {
      try {
        p.stdout?.destroy();
        p.stderr?.destroy();
        p.stdin?.destroy();
        if (p.exitCode === null && !p.killed) {
          p.kill("SIGTERM");
          const forceKill = setTimeout(() => {
            try {
              if (p.exitCode === null) p.kill("SIGKILL");
            } catch {
              // already exited
            }
          }, 250);
          if (typeof forceKill.unref === "function") forceKill.unref();
        }
      } catch {
        // ignore already exited process
      }
    }
  };

  metrics.totalDownloadsStarted++;
  const startMs = Date.now();
  let bytesSent = 0;

  const cleanupPreloadedAudio = () => {
    if (!preloadedAudioPath) return;
    const audioPath = preloadedAudioPath;
    preloadedAudioPath = null;
    rm(audioPath, { force: true }).catch(() => {});
  };

  const stream = new ReadableStream<Uint8Array>(
    {
      start(controller) {
        let started = false;
        let finished = false;
        let abortedByClient = false;
        let stderr = "";

        const onAbort = () => {
          abortedByClient = true;
          finish();
        };
        req.signal.addEventListener("abort", onAbort, { once: true });

        const finish = (err?: Error) => {
          if (finished) return;
          finished = true;
          clearTimeout(timer);
          req.signal.removeEventListener("abort", onAbort);
          killAll();
          cleanupPreloadedAudio();
          releaseCacheLock();
          slot.release();

          if (abortedByClient) {
            metrics.totalDownloadsCancelled++;
            logEvent("info", "download_cancelled", {
              reqId,
              videoId: info.id,
              formatId,
              bytesSent,
              durationMs: Date.now() - startMs,
            });
          } else if (err) {
            metrics.totalDownloadsFailed++;
            logEvent("error", "download_failed", {
              reqId,
              videoId: info.id,
              formatId,
              bytesSent,
              durationMs: Date.now() - startMs,
              error: err.message.slice(0, 200),
            });
          } else {
            metrics.totalDownloadsCompleted++;
            logEvent("info", "download_completed", {
              reqId,
              videoId: info.id,
              formatId,
              ext,
              bytesSent,
              durationMs: Date.now() - startMs,
            });
          }

          try {
            if (err && !started && !abortedByClient) {
              controller.error(new Error("Media stream failed"));
            } else {
              controller.close();
            }
          } catch {
            // controller already closed
          }
        };

        if (req.signal.aborted) {
          abortedByClient = true;
          finish();
          return;
        }

        const audioForMerge = preloadedAudioPath;

        const ytdlp = spawn(
          /*turbopackIgnore: true*/ YTDLP,
          [
            "--load-info-json",
            infoJsonPath,
            ...downloadArgs,
            "--no-warnings",
            "--quiet",
            "--no-part",
            "--concurrent-fragments",
            "4",
            "-f",
            selector,
            "-o",
            "-",
          ],
          {
            shell: false,
            stdio: ["ignore", "pipe", "pipe"],
          },
        );
        procs.push(ytdlp);
        spawnedProcCount++;
        metrics.activeChildProcesses++;

        ytdlp.stderr?.on("data", (d: Buffer) => {
          if (stderr.length < 8192) stderr += d.toString();
        });
        ytdlp.on("error", (e) => finish(e));

        let output: Readable = ytdlp.stdout!;

        if (needsMerge) {
          const ffmpegArgs = audioForMerge
            ? [
                "-v",
                "error",
                "-i",
                "pipe:0",
                "-i",
                audioForMerge,
                "-map",
                "0:v:0",
                "-map",
                "1:a:0",
                "-c",
                "copy",
                "-bsf:a",
                "aac_adtstoasc",
                "-movflags",
                "frag_keyframe+empty_moov+default_base_moof",
                "-f",
                "mp4",
                "pipe:1",
              ]
            : [
                "-v",
                "error",
                "-i",
                "pipe:0",
                "-c",
                "copy",
                "-bsf:a",
                "aac_adtstoasc",
                "-movflags",
                "frag_keyframe+empty_moov+default_base_moof",
                "-f",
                "mp4",
                "pipe:1",
              ];
          const ff = spawn(
            /*turbopackIgnore: true*/ FFMPEG,
            ffmpegArgs,
            {
              shell: false,
              stdio: ["pipe", "pipe", "pipe"],
            },
          );
          procs.push(ff);
          spawnedProcCount++;
          metrics.activeChildProcesses++;

          ytdlp.stdout!.pipe(ff.stdin!);
          ff.stdin!.on("error", () => {});
          ff.stderr?.on("data", (d: Buffer) => {
            if (stderr.length < 8192) stderr += d.toString();
          });
          ff.on("error", (e) => finish(e));
          output = ff.stdout!;
        } else if (isMp3Transcode) {
          const ff = spawn(
            /*turbopackIgnore: true*/ FFMPEG,
            [
              "-v",
              "error",
              "-i",
              "pipe:0",
              "-vn",
              "-c:a",
              "libmp3lame",
              "-b:a",
              "192k",
              "-f",
              "mp3",
              "pipe:1",
            ],
            {
              shell: false,
              stdio: ["pipe", "pipe", "pipe"],
            },
          );
          procs.push(ff);
          spawnedProcCount++;
          metrics.activeChildProcesses++;

          ytdlp.stdout!.pipe(ff.stdin!);
          ff.stdin!.on("error", () => {});
          ff.stderr?.on("data", (d: Buffer) => {
            if (stderr.length < 8192) stderr += d.toString();
          });
          ff.on("error", (e) => finish(e));
          output = ff.stdout!;
        }

        activeOutput = output;

        output.on("data", (chunk: Buffer) => {
          if (finished) return;
          started = true;
          bytesSent += chunk.length;
          try {
            controller.enqueue(new Uint8Array(chunk));
            if (controller.desiredSize !== null && controller.desiredSize <= 0) {
              output.pause();
            }
          } catch {
            finish();
          }
        });

        output.on("end", () =>
          finish(started ? undefined : new Error(stderr.trim() || "Download failed")),
        );

        output.on("error", (e) => finish(e));

        const timer = setTimeout(() => finish(new Error("Download timed out")), MAX_DOWNLOAD_MS);
      },
      pull() {
        activeOutput?.resume();
      },
      cancel() {
        killAll();
        cleanupPreloadedAudio();
        releaseCacheLock();
        slot.release();
      },
    },
    new ByteLengthQueuingStrategy({ highWaterMark: STREAM_HIGH_WATER_MARK }),
  );

  return new Response(stream, { headers, status: 200 });
}

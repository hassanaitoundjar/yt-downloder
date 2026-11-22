import { NextResponse } from "next/server";
import { execFileSync } from "node:child_process";
import { getCacheStats } from "@/lib/yt-dlp";
import { getConcurrencyStats } from "@/lib/security";
import { metrics } from "@/lib/logger";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const YTDLP = process.env.YTDLP_PATH || "yt-dlp";
const FFMPEG = process.env.FFMPEG_PATH || "ffmpeg";

function checkBinary(bin: string, arg: string): boolean {
  try {
    execFileSync(/*turbopackIgnore: true*/ bin, [arg], { stdio: "ignore", timeout: 3000 });
    return true;
  } catch {
    return false;
  }
}

export async function GET() {
  const mem = process.memoryUsage();
  const cacheStats = await getCacheStats();
  const concurrency = getConcurrencyStats();
  const ytdlpOk = checkBinary(YTDLP, "--version");
  const ffmpegOk = checkBinary(FFMPEG, "-version");
  const healthy = ytdlpOk && ffmpegOk;

  return NextResponse.json(
    {
      status: healthy ? "ok" : "degraded",
      timestamp: new Date().toISOString(),
      uptimeSec: Math.floor(process.uptime()),
      database: "none (100% database-free architecture)",
      binaries: {
        ytdlp: ytdlpOk,
        ffmpeg: ffmpegOk,
      },
      memory: {
        rssMB: Math.round((mem.rss / 1024 / 1024) * 100) / 100,
        heapUsedMB: Math.round((mem.heapUsed / 1024 / 1024) * 100) / 100,
        heapTotalMB: Math.round((mem.heapTotal / 1024 / 1024) * 100) / 100,
      },
      concurrency: {
        ...concurrency,
        activeChildProcesses: metrics.activeChildProcesses,
      },
      cache: {
        memoryEntries: cacheStats.memoryEntries,
        activeLocks: cacheStats.activeLocks,
        diskFiles: cacheStats.diskFiles,
        diskBytes: cacheStats.diskBytes,
        maxCacheFiles: cacheStats.maxCacheFiles,
        maxCacheBytes: cacheStats.maxCacheBytes,
      },
      metrics: {
        totalInfoRequests: metrics.totalInfoRequests,
        totalDownloadsStarted: metrics.totalDownloadsStarted,
        totalDownloadsCompleted: metrics.totalDownloadsCompleted,
        totalDownloadsCancelled: metrics.totalDownloadsCancelled,
        totalDownloadsFailed: metrics.totalDownloadsFailed,
        totalRateLimited: metrics.totalRateLimited,
        totalConcurrencyRejected: metrics.totalConcurrencyRejected,
        totalSsrfBlocked: metrics.totalSsrfBlocked,
        totalCacheCleanups: metrics.totalCacheCleanups,
      },
    },
    {
      status: healthy ? 200 : 503,
      headers: {
        "Cache-Control": "no-store",
        "X-Robots-Tag": "noindex, nofollow, noarchive",
      },
    },
  );
}

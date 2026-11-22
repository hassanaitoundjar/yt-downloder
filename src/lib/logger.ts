import crypto from "node:crypto";

export type LogLevel = "info" | "warn" | "error";

export interface OperationalMetrics {
  startedAt: number;
  totalInfoRequests: number;
  totalDownloadsStarted: number;
  totalDownloadsCompleted: number;
  totalDownloadsCancelled: number;
  totalDownloadsFailed: number;
  totalRateLimited: number;
  totalConcurrencyRejected: number;
  totalSsrfBlocked: number;
  totalCacheCleanups: number;
  activeChildProcesses: number;
}

const g = globalThis as unknown as {
  __ytdlMetrics?: OperationalMetrics;
};

export const metrics: OperationalMetrics = (g.__ytdlMetrics ??= {
  startedAt: Date.now(),
  totalInfoRequests: 0,
  totalDownloadsStarted: 0,
  totalDownloadsCompleted: 0,
  totalDownloadsCancelled: 0,
  totalDownloadsFailed: 0,
  totalRateLimited: 0,
  totalConcurrencyRejected: 0,
  totalSsrfBlocked: 0,
  totalCacheCleanups: 0,
  activeChildProcesses: 0,
});

export function generateRequestId(): string {
  return `req_${crypto.randomBytes(6).toString("hex")}`;
}

/**
 * Redacts potential tokens, signatures, or local file paths from strings before logging.
 */
export function sanitizeForLog(value: unknown): string {
  const str = String(value ?? "");
  return str
    .replace(/([?&](?:key|token|sig|signature|auth|cookie|session)=)[^&\s]+/gi, "$1[REDACTED]")
    .replace(/\/tmp\/[^\s"']+/g, "/tmp/[REDACTED_PATH]")
    .slice(0, 500);
}

export function logEvent(
  level: LogLevel,
  event: string,
  meta: Record<string, unknown> = {},
): void {
  if (process.env.LOG_SILENT === "1") return;
  const payload = {
    ts: new Date().toISOString(),
    level,
    event,
    ...Object.fromEntries(
      Object.entries(meta).map(([k, v]) => [
        k,
        typeof v === "string" ? sanitizeForLog(v) : v,
      ]),
    ),
  };
  const line = JSON.stringify(payload);
  if (level === "error") {
    console.error(line);
  } else if (level === "warn") {
    console.warn(line);
  } else {
    console.log(line);
  }
}


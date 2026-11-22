# Phase 3 — Operations, Telemetry & Monitoring Guide

**Project**: YTDL (`yt-downloader-nextjs` v1.0.0)  
**Modules**: `src/lib/logger.ts`, `src/app/api/health/route.ts`

---

## 1. Operational Visibility Without External Infrastructure

In keeping with the zero-database, zero-Redis architecture, YTDL provides built-in operational visibility through two mechanisms:
1. **Structured JSON Server Logs (`src/lib/logger.ts`)** written to `stdout` / `stderr` for collection by Docker (`docker compose logs`), `journald`, or log shippers.
2. **Real-Time Health & Telemetry Endpoint (`GET /api/health`)** exposing process health, binary readiness, memory footprint, active concurrency slots, cache usage, and cumulative lifecycle counters.

---

## 2. Structured Logging & Privacy Safeguards

Every API event logs a single-line JSON object with ISO-8601 timestamp (`ts`), severity (`level`), event name (`event`), and request correlation ID (`reqId`, also returned to the client in the `X-Request-Id` HTTP header):

```json
{"ts":"2026-11-22T17:30:12.410Z","level":"info","event":"download_completed","reqId":"req_9f8a2b1c4d3e","videoId":"dQw4w9WgXcQ","formatId":"137","ext":"mp4","bytesSent":190416,"durationMs":342}
```

### Logged Lifecycle Events
| Event Name | Level | Trigger Condition |
|---|---|---|
| `info_extracted` | `info` | Metadata successfully extracted via `/api/info` |
| `info_url_rejected` | `warn` | Invalid URL or SSRF attempt blocked on `/api/info` |
| `info_concurrency_rejected` | `warn` | `MAX_CONCURRENT_EXTRACTIONS` reached (`HTTP 429`) |
| `info_extraction_failed` | `error` | `yt-dlp` extraction timeout or upstream error |
| `download_completed` | `info` | Media stream finished delivering bytes to client |
| `download_cancelled` | `info` | Client aborted download mid-stream (`AbortController` / tab close) |
| `download_url_rejected` | `warn` | Invalid URL or SSRF attempt blocked on `/api/download` |
| `download_format_rejected` | `warn` | Invalid `f` format parameter blocked on `/api/download` |
| `download_concurrency_rejected` | `warn` | `MAX_CONCURRENT_DOWNLOADS` reached (`HTTP 429`) |
| `download_failed` | `error` | `yt-dlp` or `ffmpeg` process error during streaming |
| `rate_limit_exceeded` | `warn` | Per-IP sliding-window rate limit exceeded (`HTTP 429`) |
| `cache_write_failed` | `warn` | Unable to write atomic `.json` cache file to `CACHE_DIR` |
| `corrupted_cache_recovered` | `warn` | Corrupted `.json` cache file deleted and re-extracted |

### Strict Log Redaction Policy
`sanitizeForLog()` in `src/lib/logger.ts` automatically strips:
- Query parameters matching `key`, `token`, `sig`, `signature`, `auth`, `cookie`, or `session`.
- Internal `/tmp/...` filesystem paths (replaced with `/tmp/[REDACTED_PATH]`).
- Full internal command lines or environment variables.

---

## 3. Health & Readiness Endpoint (`GET /api/health`)

`GET /api/health` verifies that both `yt-dlp` and `ffmpeg` binaries are executable (`--version` / `-version` check with 3s timeout) and returns HTTP `200 OK` when healthy or HTTP `503 Service Unavailable` if either binary is missing:

```json
{
  "status": "ok",
  "timestamp": "2026-11-22T17:32:00.000Z",
  "uptimeSec": 142,
  "database": "none (100% database-free architecture)",
  "binaries": {
    "ytdlp": true,
    "ffmpeg": true
  },
  "memory": {
    "rssMB": 134.52,
    "heapUsedMB": 41.18,
    "heapTotalMB": 58.25
  },
  "concurrency": {
    "activeDownloads": 0,
    "maxConcurrentDownloads": 6,
    "activeExtractions": 0,
    "maxConcurrentExtractions": 8,
    "activeChildProcesses": 0
  },
  "cache": {
    "memoryEntries": 2,
    "activeLocks": 0,
    "diskFiles": 2,
    "diskBytes": 4218,
    "maxCacheFiles": 200,
    "maxCacheBytes": 52428800
  },
  "metrics": {
    "totalInfoRequests": 34,
    "totalDownloadsStarted": 12,
    "totalDownloadsCompleted": 11,
    "totalDownloadsCancelled": 1,
    "totalDownloadsFailed": 0,
    "totalRateLimited": 1,
    "totalConcurrencyRejected": 0,
    "totalSsrfBlocked": 29,
    "totalCacheCleanups": 36
  }
}
```

---

## 4. Operational Limitations of In-Memory Telemetry

1. **Process-Local Counters**: Metrics in `globalThis.__ytdlMetrics` are stored in the Node.js process heap and reset to `0` when the container restarts.
2. **Multi-Instance Aggregation**: If you run multiple container replicas behind a load balancer, each replica reports its own local counters and concurrency slots on `/api/health`.


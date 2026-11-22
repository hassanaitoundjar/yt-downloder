# Phase 3 — Production Load & Stress Testing Report

**Project**: YTDL (`yt-downloader-nextjs` v1.0.0)  
**Test Suite**: `scripts/load-test.mjs` (`npm run test:load`)  
**Status**: **PASS** (**6 / 6 Progressive Load & Isolation Stages Passing**)

---

## 1. Test Environment & Resource Configuration

- **Host CPU**: 16 Logical Cores (`x86_64` Linux)
- **Host System RAM**: `14,794 MB` (`~14.4 GB`) Total RAM
- **Temporary Filesystem (`/tmp`)**: `7.3 GB` `tmpfs`
- **Configured Concurrency Limit**: `MAX_CONCURRENT_DOWNLOADS=8` (default in `.env.example` is `6`; configured to `8` during progressive load testing to test the exact saturation boundary between `5×` and `10×`/`20×` concurrent streams).
- **Workload Stream**: 1080p H.264 video (`format_id=137`) + M4A AAC stereo audio (`format_id=140`) remuxed on the fly via `yt-dlp` and `FFmpeg` into fragmented MP4 (`-c copy -bsf:a aac_adtstoasc -movflags frag_keyframe+empty_moov+default_base_moof -f mp4`).

---

## 2. Progressive Concurrency Measurements (1×, 5×, 10×, 20×)

| Stage | Concurrent Requests | HTTP 200 (Completed) | HTTP 429 (Shed Gracefully) | HTTP 5xx / Errors | Avg Response Latency | Server RSS Memory | Aggregate Throughput | Active Child Procs After Stage | Status |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---|
| **Stage 1** | **1×** | 1 | 0 | 0 | **979 ms** | **138.53 MB** | 0.26 MB/s | **0** | **PASS** |
| **Stage 2** | **5×** | 5 | 0 | 0 | **1,076 ms** | **145.28 MB** | 1.17 MB/s | **0** | **PASS** |
| **Stage 3** | **10×** | 8 | 2 | 0 | **1,142 ms** | **157.39 MB** | 1.72 MB/s | **0** | **PASS** |
| **Stage 4** | **20×** | 8 | 12 | 0 | **684 ms** | **164.27 MB** | 1.79 MB/s | **0** | **PASS** |

### Key Engineering Findings from Progressive Load Testing
1. **Bounded Server Memory Growth**: Even under a 20× simultaneous download burst (where 8 streams actively spawn `yt-dlp` + `ffmpeg` child processes and 12 requests are shed immediately with HTTP `429`), the Next.js server process RSS grew by only **+25.74 MB** (from `138.53 MB` at 1× to `164.27 MB` at 20×).
2. **Immediate Overload Shedding (No Unbounded Queues)**: Requests exceeding `MAX_CONCURRENT_DOWNLOADS` are rejected in `< 5 ms` with `HTTP 429 Too Many Requests` and `Retry-After: 10`, preventing CPU thrashing or OOM kills.
3. **Zero Orphan Processes**: After every single load stage, `/api/health` and `ps -eo comm` confirmed `activeChildProcesses = 0`.

---

## 3. Mixed Workload & Multi-User Isolation Verification

### Stage 5: Mixed Multi-Platform Workload + Invalid/SSRF URLs During Load
- Simultaneously executed:
  1. YouTube 1080p video+audio MP4 remux (`GET /api/download?f=137`) → **HTTP 200**
  2. YouTube 192kbps LAME MP3 transcode (`GET /api/download?f=140-mp3`) → **HTTP 200**
  3. YouTube native M4A audio stream (`GET /api/download?f=140`) → **HTTP 200**
  4. TikTok 1080×1920 vertical unwatermarked MP4 (`GET /api/download?f=h264_1080p_1500000`) → **HTTP 200**
  5. Unsupported domain (`https://invalid-domain.example/video`) → **HTTP 400**
  6. Loopback SSRF attempt (`http://127.0.0.1/admin`) → **HTTP 400**
- **Result**: **PASS** — Valid multi-platform streams completed concurrently while invalid/SSRF requests were rejected without disturbing active streams.

### Stage 6: Multi-User Cancellation Isolation (User A Cancels, User B Completes)
- Two clients (`User A` and `User B`) simultaneously initiated a long 720p remux download (`f=999`, `1,722,856 bytes`) of the same video (`dQw4w9WgXcQ`).
- Once `User A` received its first streamed chunk, `User A` aborted the connection (`userAAbort.abort()`).
- **Measured Result**:
  - `User A`'s `yt-dlp` and `ffmpeg` child processes terminated immediately.
  - `User B`'s download continued uninterrupted and delivered all **`1,722,856 bytes`** (`HTTP 200`).
  - Because `acquireCacheFileLock()` uses reference counting (`activeCacheLocks: Map<string, number>`), `User A`'s teardown decremented the lock count from `2` to `1` rather than unlocking or deleting the shared `.json` manifest while `User B` was active.
  - Once `User B` finished, `activeDownloads` and `activeChildProcesses` returned to **`0`**.
- **Result**: **PASS**.

---

## 4. Recommended Capacity Guidelines & Limitations

- Because each remuxing download spawns one `yt-dlp` process and one `ffmpeg` process (2 child processes per active download), a 2-vCPU / 2 GB RAM VPS should keep `MAX_CONCURRENT_DOWNLOADS=6` (up to 12 active child processes).
- Notice that `192kbps MP3` transcoding (`-c:a libmp3lame`) uses more CPU than lossless MP4 remuxing (`-c copy`), which is predominantly network and pipe I/O bound.


# Phase 3 — Streaming & Process Lifecycle Reliability Report

**Project**: YTDL (`yt-downloader-nextjs` v1.0.0)  
**Modules Audited & Hardened**:
- `src/app/api/download/route.ts`
- `src/lib/yt-dlp.ts`
- `src/components/Downloader.tsx`
**Status**: **PASS** (Verified via `scripts/e2e-validation.mjs` and `scripts/load-test.mjs`).

---

## 1. Streaming Pipeline Architecture

YTDL streams video directly from upstream platforms to the user's browser without buffering the full video file to disk. To avoid a slow upstream merge path, the small audio track is preloaded to a temporary file first, then muxed locally with the streamed video:

```text
[Upstream CDN]
      │
      ├── audio-only M4A ──► [yt-dlp -f <best-m4a> -o /tmp/ytdl-audio/<req>.m4a]
      │                         (small temp file; removed on finish/abort)
      │
      ▼
[yt-dlp --load-info-json <locked-cache.json> -f <video-only-id> -o -]
      │  (stdout pipe)
      ▼
[FFmpeg -i pipe:0 -i <preloaded-audio.m4a> -map 0:v:0 -map 1:a:0 -c copy -movflags frag_keyframe+empty_moov+default_base_moof -f mp4 pipe:1]
      │  (or -vn -c:a libmp3lame -b:a 192k -f mp3 pipe:1)
      ▼
[Node.js Readable.on('data') ──► Web ReadableStream (2 MB ByteLengthQueuingStrategy)]
      │  (TCP backpressure: output.pause() when desiredSize <= 0, pull() -> output.resume())
      ▼
[Browser Fetch Reader ──► Blob Download / Progress Bar]
```

### Why the audio is preloaded
Passing a merged `video+audio` selector to `yt-dlp -o -` makes yt-dlp fall back to using FFmpeg to fetch both remote streams, then the route runs a second FFmpeg remux. Measured against a 10:35 / 154 MB 720p video, that path delivered about **0.45 MB/s**. Preloading only the audio and streaming the video-only format delivers about **10.5 MB/s** while keeping both streams as pure `-c copy` (no re-encoding, no quality or audio loss). The temporary audio file is small (~10 MB for a typical 11-minute 720p video) and is deleted on completion, error, or client abort. If the preload fails, the route automatically falls back to the previous live-merge path.

Audio selection also prefers the original non-DRC track over YouTube's volume-compressed DRC variant, so the original voice/audio is preserved.


---

## 2. Lifecycle Hardening & Verification Matrix

### 2.1 Bounded Memory & TCP Backpressure Control
- **Mechanism**:
  - The Web `ReadableStream` in `src/app/api/download/route.ts` is configured with `new ByteLengthQueuingStrategy({ highWaterMark: 2 * 1024 * 1024 })` (2 MB high-water mark).
  - Inside `output.on("data", (chunk) => ...)`, after `controller.enqueue(new Uint8Array(chunk))`, the handler checks `if (controller.desiredSize !== null && controller.desiredSize <= 0) { output.pause(); }`.
  - When the downstream client drains the HTTP socket buffer, `ReadableStream`'s `pull()` hook invokes `activeOutput?.resume()`.
  - Between `yt-dlp` and `FFmpeg`, Node's native `ytdlp.stdout.pipe(ff.stdin)` automatically propagates pipe backpressure from `FFmpeg` back to `yt-dlp`.
- **Verified Behavior**: Slow clients cannot force the Node.js server to buffer unbounded gigabytes of video in RAM. Server RSS memory remained stable at `~128–152 MB` across 1×, 5×, 10×, and 20× concurrent load tests.

---

### 2.2 Idempotent Finalization & Exactly-Once Slot Release
- **Mechanism**:
  - `src/app/api/download/route.ts` guards stream teardown with `let finished = false` inside `finish(err?: Error)` and `let procsCleaned = false` inside `killAll()`.
  - Concurrency slots (`acquireDownloadSlot()`) and cache file locks (`acquireCacheFileLock()`) use internal `let released = false` closures so calling `.release()` from both `finish()` and `cancel()` is 100% idempotent and never double-decrements active counters.
- **Verified Behavior**: Even when `req.signal` `"abort"`, `ReadableStream.cancel()`, and child-process `"close"` events fire in rapid succession on client disconnect, `activeDownloads`, `activeLocks`, and `activeChildProcesses` return cleanly to `0`.

---

### 2.3 Safe Process Spawning & `SIGTERM` → `SIGKILL` Escalation
- **Mechanism**:
  - All child processes (`yt-dlp` and `ffmpeg`) are spawned via `child_process.spawn` with `{ shell: false, stdio: ["ignore", "pipe", "pipe"] }` (or `["pipe", "pipe", "pipe"]` for `ffmpeg`) and `--` separator before URLs in `runExtract()`.
  - When terminating processes on client abort, timeout (`MAX_DOWNLOAD_MS = 30m`, `EXTRACT_TIMEOUT_MS = 30s`), or metadata size overflow (`MAX_METADATA_STDOUT_BYTES = 5 MB`), `killAll()` first destroys all stdio streams (`p.stdout?.destroy()`, `p.stderr?.destroy()`, `p.stdin?.destroy()`), sends `SIGTERM`, and schedules an `unref()`'d 250 ms fallback timer that sends `SIGKILL` if `p.exitCode === null`.
- **Verified Behavior**:
  - Tested in `scripts/e2e-validation.mjs` (Step 8) and `scripts/load-test.mjs` (Stage 6): aborting an active download mid-stream immediately reaps both `yt-dlp` and `ffmpeg` with **0 orphan/zombie processes** in `ps -ef`.
  - Tested multi-user isolation: User A aborting an active download never affects User B's concurrent download of the same video.


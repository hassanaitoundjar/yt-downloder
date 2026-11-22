# Phase 3 — Temporary Storage & Filesystem Cache Reliability Report

**Project**: YTDL (`yt-downloader-nextjs` v1.0.0)  
**Module**: `src/lib/yt-dlp.ts`  
**Cache Directory**: `/tmp/ytdl-info-cache` (configurable via `CACHE_DIR`)  
**Status**: **PASS**

---

## 1. Database-Free Cache Architecture

To eliminate redundant 2–4 second `yt-dlp --dump-json` round-trips between the metadata preview step (`GET /api/info`) and the media streaming step (`GET /api/download`) without using Redis or SQLite, YTDL implements a two-tier ephemeral cache:

1. **Tier 1 — Process-Local In-Memory Map (`globalThis.__ytInfoCache`)**:
   - Stores normalized `VideoInfo`, best audio format IDs, muxed format sets, and the path to the raw `yt-dlp` info JSON file.
   - Sub-millisecond lookup when `/api/download` hits the same worker process as `/api/info`.
2. **Tier 2 — Atomic Filesystem JSON Cache (`/tmp/ytdl-info-cache/<safeKey>.json`)**:
   - Allows `yt-dlp --load-info-json <path>` to stream media immediately without re-contacting YouTube or TikTok.
   - Allows multiple Next.js worker processes or hot-restarted instances within the 20-minute TTL window to reload the manifest from disk.

---

## 2. Hardening Measures Implemented in Phase 3

### 2.1 Path Traversal Prevention (`resolveSafeCachePath`)
- Every cache key is sanitized with `.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 80)`.
- `resolveSafeCachePath()` resolves both `CACHE_DIR` and the target filename via `path.resolve()` and strictly asserts `candidate.startsWith(resolvedDir + path.sep)`. Any path traversal sequence (`../`, `/etc/passwd`) cannot escape `CACHE_DIR`.

### 2.2 Unpredictable Temp Filenames & Atomic Writes (`writeJsonAtomically`)
- Concurrent requests for the same video never write directly to `<safeKey>.json`.
- Instead, `writeJsonAtomically()` generates 8 cryptographic random bytes (`crypto.randomBytes(8).toString("hex")`), writes the payload with `0o600` permissions to `<safeKey>.json.<randomHex>.tmp`, and performs an atomic POSIX `rename()` to `<safeKey>.json`.
- Readers (`yt-dlp --load-info-json` or `JSON.parse`) either see the complete file or no file—never a partial write.

### 2.3 Active Download File Locking (`acquireCacheFileLock` / `isCacheFileLocked`)
- Before spawning `yt-dlp --load-info-json <infoJsonPath>`, `/api/download` increments a reference count lock via `acquireCacheFileLock(infoJsonPath)` and releases it inside the idempotent `finish()` / `cancel()` handler.
- `cleanupExpiredCache()` checks `isCacheFileLocked(fullPath)` before unlinking any file, guaranteeing that an active long-running download never loses its `.json` manifest mid-stream even if the 20-minute TTL expires while the download is starting.

### 2.4 Bounded Disk Growth (`MAX_CACHE_FILES` & `MAX_CACHE_BYTES`)
- `cleanupExpiredCache()` enforces three independent boundaries on `/tmp/ytdl-info-cache`:
  1. **TTL Expiration (`CACHE_TTL_MS = 20 minutes`)**: Deletes any unlocked `.json` file whose `mtimeMs` is older than 20 minutes, plus any orphaned `.tmp` file older than 60 seconds.
  2. **File Count Cap (`MAX_CACHE_FILES = 200`)**: If more than 200 unlocked `.json` files exist, evicts the oldest files by `mtimeMs`.
  3. **Disk Byte Cap (`MAX_CACHE_BYTES = 50 MB`)**: Computes the total byte size of all surviving `.json` files and evicts oldest unlocked files until total disk usage is `≤ 50 MB`.
- In `docker-compose.yml`, `/tmp` is additionally mounted as an in-memory `tmpfs` volume capped at `256 MB`.

### 2.5 Corrupted-Cache & Read-Only Filesystem Recovery
- If a cached `.json` file on disk is corrupted (e.g., manual truncation) and `JSON.parse()` throws, `getVideoInfo()` logs a `corrupted_cache_recovered` warning, deletes the corrupted file, and transparently re-extracts fresh metadata from upstream.
- If the filesystem is read-only and `writeJsonAtomically()` cannot write to `/tmp`, it logs `cache_write_failed` and returns `false` without crashing `/api/info`.


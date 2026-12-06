# Docker Deployment Guide

**Project**: YTDL (`yt-downloader-nextjs` v1.0.0 — Database-Free Container Architecture)

> For a complete, beginner-friendly public deployment walkthrough (DNS, HTTPS,
> firewall, verification, updates), see
> [`publish-online-tutorial.md`](publish-online-tutorial.md).

---

## 1. Container Architecture Overview

YTDL is packaged as a single, stateless, database-free container using a multi-stage `Dockerfile`:

- **Stage 1 (`builder` — `node:22-bookworm-slim`)**:
  - Installs npm packages and compiles the Next.js 16 production build (`npm run build`).
  - Zero native C++ database bindings (`better-sqlite3` has been removed).
- **Stage 2 (`runner` — `node:22-bookworm-slim`)**:
  - Installs only the minimal runtime system packages: `ffmpeg` (includes `ffprobe` and `libmp3lame`), `python3` (required by `yt-dlp`), `ca-certificates`, and `curl`.
  - Installs the official standalone `yt-dlp` binary at `/usr/local/bin/yt-dlp`.
  - Runs as an unprivileged non-root user (`nextjs`, UID `1001`, GID `1001`).
  - Mounts `/tmp` (including `/tmp/ytdl-info-cache`) as an ephemeral in-memory `tmpfs` volume (`256 MB` cap in `docker-compose.yml`) so temporary metadata JSON files are fast, bounded, and automatically wiped on container restart.
  - Writes short-lived preloaded audio tracks to `/var/tmp/ytdl-audio` on disk (`AUDIO_TMP_DIR`), so long videos and concurrent downloads do not consume the bounded `/tmp` tmpfs.
  - Configures a built-in Docker `HEALTHCHECK` polling `http://127.0.0.1:3000/api/health` every 30 seconds.
  - Requires **zero database containers** and **zero Redis containers**.

---

## 2. Quick Start with Docker Compose

### 2.1 Configure Environment Variables (Optional)
Copy `.env.example` to `.env` if you want to customize concurrency or rate limits:

```bash
cp .env.example .env
```

Default environment settings in `docker-compose.yml`:
```yaml
NODE_ENV: production
PORT: "3000"
MAX_CONCURRENT_DOWNLOADS: "6"
MAX_CONCURRENT_EXTRACTIONS: "8"
RATE_LIMIT_INFO_PER_MIN: "40"
RATE_LIMIT_DOWNLOAD_PER_MIN: "25"
CACHE_TTL_MS: "1200000"      # 20 minutes
MAX_CACHE_FILES: "200"
MAX_CACHE_BYTES: "52428800"  # 50 MB
CACHE_DIR: "/tmp/ytdl-info-cache"
AUDIO_TMP_DIR: "/var/tmp/ytdl-audio"  # disk-backed audio preloads
```

### 2.2 Build and Start the Container
```bash
docker compose up -d --build
```

### 2.3 Verify Container Health
```bash
# Check container status and healthcheck state
docker compose ps

# Inspect the operational health & telemetry endpoint
curl -s http://127.0.0.1:3000/api/health | jq .
```

Expected `/api/health` response:
```json
{
  "status": "ok",
  "database": "none (100% database-free architecture)",
  "binaries": {
    "ytdlp": true,
    "ffmpeg": true
  },
  "concurrency": {
    "activeDownloads": 0,
    "maxConcurrentDownloads": 6,
    "activeExtractions": 0,
    "maxConcurrentExtractions": 8,
    "activeChildProcesses": 0
  }
}
```

---

## 3. Standalone Docker CLI Commands (Without Compose)

```bash
# Build the image
docker build -t ytdl-web:1.0.0 .

# Run with memory/CPU limits and a 256MB tmpfs mount for /tmp
docker run -d \
  --name ytdl-web \
  --restart unless-stopped \
  -p 127.0.0.1:3000:3000 \
  --cpus="2.0" \
  --memory="1536m" \
  --tmpfs /tmp:rw,noexec,nosuid,size=256m \
  -e MAX_CONCURRENT_DOWNLOADS=6 \
  ytdl-web:1.0.0
```

---

## 4. Updating `yt-dlp` and `FFmpeg` Inside Docker

Because upstream platforms (YouTube and TikTok) periodically adjust their player manifests, keeping `yt-dlp` current is essential:

```bash
# Rebuild the runner stage without cache to pull the latest yt-dlp release and Debian security patches
docker compose build --no-cache
docker compose up -d
```

---

## 5. Logs, Restart & Recovery

```bash
# Stream structured JSON logs
docker compose logs -f ytdl

# Graceful restart (terminates active child processes and clears tmpfs cache)
docker compose restart ytdl

# Stop and remove containers
docker compose down
```


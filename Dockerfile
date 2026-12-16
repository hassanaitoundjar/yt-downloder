# ============================================================================
# Stage 1: Dependencies & Production Next.js Build
# ============================================================================
FROM node:22-bookworm-slim AS builder

WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm install --no-audit --no-fund

COPY . .
ARG NEXT_PUBLIC_SITE_URL=https://videograbnow.online
ARG NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION=D-l73dZ-IJmdAweS7qINB44VYJimMYAtO8ZUg9K7C9U
ENV NEXT_PUBLIC_SITE_URL=${NEXT_PUBLIC_SITE_URL}
ENV NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION=${NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION}
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build

# ============================================================================
# Stage 2: Hardened Non-Root Production Runtime (FFmpeg + yt-dlp, Zero DB)
# ============================================================================
FROM node:22-bookworm-slim AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"
ENV YTDLP_PATH="/usr/local/bin/yt-dlp"
ENV FFMPEG_PATH="/usr/bin/ffmpeg"
ENV CACHE_DIR="/tmp/ytdl-info-cache"
ENV AUDIO_TMP_DIR="/var/tmp/ytdl-audio"

# Install FFmpeg, Python3 (for yt-dlp runtime), CA certificates, and curl
RUN apt-get update && apt-get install -y --no-install-recommends \
    ffmpeg \
    python3 \
    ca-certificates \
    curl \
  && curl -L https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp -o /usr/local/bin/yt-dlp \
  && chmod a+rx /usr/local/bin/yt-dlp \
  && apt-get clean \
  && rm -rf /var/lib/apt/lists/*

# Create non-root system user and writable ephemeral cache directories
RUN groupadd --system --gid 1001 nodejs \
  && useradd --system --uid 1001 --gid nodejs nextjs \
  && mkdir -p /tmp/ytdl-info-cache /var/tmp/ytdl-audio \
  && chown -R nextjs:nodejs /tmp/ytdl-info-cache /var/tmp/ytdl-audio

COPY --from=builder --chown=nextjs:nodejs /app/package.json ./package.json
COPY --from=builder --chown=nextjs:nodejs /app/node_modules ./node_modules
COPY --from=builder --chown=nextjs:nodejs /app/.next ./.next
COPY --from=builder --chown=nextjs:nodejs /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/next.config.ts ./next.config.ts

USER nextjs

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD curl -fsS http://127.0.0.1:3000/api/health || exit 1

CMD ["npx", "next", "start", "-p", "3000"]


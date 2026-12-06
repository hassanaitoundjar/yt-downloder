# Publish YTDL Online — Production Tutorial

This guide takes the app from a local checkout to a working public website where
video and audio downloads actually run.

> **Short version:** deploy the included Docker image on a VPS or Docker
> container host. Do **not** deploy the download API to Vercel, Netlify, or any
> serverless platform — those environments do not have `yt-dlp`/`ffmpeg` and
> cannot keep a media stream alive.

---

## 1. Why Vercel cannot host the downloader

The marketing pages are static, but `/api/info` and `/api/download` are native
media workloads. They need binaries, a writable temp directory, and a
long-running Node.js process.

| Requirement | Vercel Functions | Docker / VPS |
|---|---|---|
| `yt-dlp` binary | No | Installed in the image |
| `ffmpeg` binary | No | Installed in the image |
| Stream a 150 MB file for 20+ seconds | Execution/time limits | Yes |
| Writable disk for the audio preload | No | Yes (`/var/tmp/ytdl-audio`) |
| Stable outbound connection to YouTube | No | Yes |

You can see the current live failure directly:

```bash
curl -s https://videograbnow.online/api/health
# "status":"degraded" ... "ytdlp":false,"ffmpeg":false

curl -s 'https://videograbnow.online/api/info?url=https%3A%2F%2Fwww.youtube.com%2Fwatch%3Fv%3Daqz-KE-bpKQ'
# {"error":"Failed to fetch video information."}
```

Publishing new code to Vercel will not change this. Move the app to a container
host, or keep Vercel only for static pages and put the API on a VPS (the split
setup is more work and is not covered here).

---

## 2. What you need

| Item | Minimum | Recommended |
|---|---|---|
| VPS | 2 vCPU, 2 GB RAM, 20 GB SSD | 2–4 vCPU, 4 GB RAM, 40 GB SSD |
| OS | Ubuntu 22.04 / 24.04 LTS | Ubuntu 24.04 LTS |
| Software | Docker Engine + Compose plugin | Same |
| Domain | `videograbnow.online` (or yours) | Same |
| Ports | 22, 80, 443 open; 3000 private | Same |

The Compose file limits the container to **2 CPUs / 1536 MB RAM** and
`MAX_CONCURRENT_DOWNLOADS=6`. A 2 GB VPS is the practical minimum; 4 GB is
comfortable.

---

## 3. Point the domain at the server

At your DNS provider, create:

| Type | Name | Value | TTL |
|---|---|---|---|
| `A` | `@` | `<your VPS IPv4>` | 300 |
| `A` | `www` | `<your VPS IPv4>` | 300 |

If the domain is managed by Vercel DNS, add the records in the Vercel DNS
settings. If you use Cloudflare, set the records to **DNS only** (grey cloud)
until HTTPS is working, then enable the proxy if you want it.

Check propagation from your laptop:

```bash
dig +short videograbnow.online
# should print your VPS IP
```

Do not delete the old Vercel project yet. Keep it as a fallback until the new
server passes the checks in step 9.

---

## 4. Install Docker on the VPS

SSH into the server, then:

```bash
sudo apt-get update && sudo apt-get upgrade -y
sudo apt-get install -y ca-certificates curl git ufw

curl -fsSL https://get.docker.com | sudo sh
sudo usermod -aG docker "$USER"
newgrp docker

docker --version
docker compose version
```

If `newgrp` is inconvenient, log out and back in.

---

## 5. Get the code

```bash
sudo mkdir -p /opt/ytdl
sudo chown "$USER:$USER" /opt/ytdl

git clone https://github.com/hassanaitoundjar/yt-downloder.git /opt/ytdl
cd /opt/ytdl

git log -1 --oneline
# must include: feat: preload audio track to temporary file for faster local muxing
```

If you made changes locally, commit and push them first, then `git pull` on the
server. The server only builds what is in the Git checkout.

---

## 6. Configure the container

Open `docker-compose.yml`:

```bash
nano /opt/ytdl/docker-compose.yml
```

### 6.1 Publish the port for a host reverse proxy

The file ships with a commented loopback binding. If Caddy or nginx runs on the
**host**, uncomment it:

```yaml
    ports:
      - "127.0.0.1:3000:3000"
```

This exposes the app only on the server's loopback interface, never directly to
the internet. If your hosting platform attaches its own proxy to the Compose
network, leave the block commented out.

### 6.2 Set the public URL

The default is already the production domain:

```yaml
      NEXT_PUBLIC_SITE_URL: "https://videograbnow.online"
```

If you use a different domain, change it here **and** in the two source
defaults before building:

- `next.config.ts`
- `src/lib/seo-config.ts`

`NEXT_PUBLIC_*` values are baked into the build, so changing them only at
runtime is not enough.

### 6.3 Keep audio preloads on disk

This is already set and should stay:

```yaml
      AUDIO_TMP_DIR: "/var/tmp/ytdl-audio"
```

The container's `/tmp` is a 256 MB in-memory tmpfs used for metadata. Preloaded
audio goes to disk so long videos and six concurrent downloads cannot exhaust
RAM. Files are deleted when a download finishes, fails, or is cancelled.

### 6.4 Optional: cookies for YouTube bot checks

Datacenter IPs are sometimes asked to "confirm you're not a bot". Export a
logged-in YouTube cookies file in Netscape format, upload it, and protect it:

```bash
nano /opt/ytdl/cookies.txt   # paste the Netscape-format cookies
chmod 600 /opt/ytdl/cookies.txt
```

Then uncomment both lines in `docker-compose.yml`:

```yaml
    volumes:
      - ./cookies.txt:/data/cookies.txt:ro
    environment:
      YTDLP_COOKIES_FILE: "/data/cookies.txt"
```

Treat this file like a password. Never commit it.

---

## 7. Build and start

```bash
cd /opt/ytdl
docker compose up -d --build
docker compose ps
```

The first build takes roughly 3–6 minutes: it installs FFmpeg, Python, and the
latest `yt-dlp` release, then compiles Next.js. Later rebuilds are faster.

Watch the startup logs:

```bash
docker compose logs -f --tail=50 ytdl
```

Wait until the container reports `healthy`.

---

## 8. Verify before touching DNS or HTTPS

### 8.1 Health check

```bash
curl -s http://127.0.0.1:3000/api/health
```

Expected values:

```json
{
  "status": "ok",
  "binaries": { "ytdlp": true, "ffmpeg": true }
}
```

If `status` is `degraded`, the image is wrong or the binaries are missing. Check
`docker compose logs ytdl`.

### 8.2 Metadata extraction

```bash
curl -s 'http://127.0.0.1:3000/api/info?url=https%3A%2F%2Fwww.youtube.com%2Fwatch%3Fv%3Daqz-KE-bpKQ' \
  | jq '{title, video: [.formats.video[] | {id: .format_id, res: .resolution}]}'
```

If `jq` is missing: `sudo apt-get install -y jq`.

### 8.3 Real download

Pick the 720p `format_id` from the response (for the test video it is `298`):

```bash
curl -L --max-time 300 -o test-720p.mp4 \
  'http://127.0.0.1:3000/api/download?url=https%3A%2F%2Fwww.youtube.com%2Fwatch%3Fv%3Daqz-KE-bpKQ&f=298'

ls -lh test-720p.mp4
```

Check the codecs without installing FFmpeg on the host:

```bash
docker cp test-720p.mp4 ytdl-web:/tmp/test-720p.mp4
docker compose exec ytdl ffprobe -v error \
  -show_entries stream=codec_type,codec_name,width,height,channels \
  -of default=nw=1 /tmp/test-720p.mp4
```

Expected:

```text
codec_name=h264
codec_type=video
width=1280
height=720
codec_name=aac
codec_type=audio
channels=2
```

Also confirm the temp audio was cleaned up:

```bash
docker exec ytdl-web ls -la /var/tmp/ytdl-audio
# should be empty after the download completes
```

---

## 9. Put HTTPS in front (Caddy — recommended)

Caddy obtains and renews Let's Encrypt certificates automatically.

### 9.1 Install Caddy

```bash
sudo apt-get install -y debian-keyring debian-archive-keyring apt-transport-https curl
curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/gpg.key' \
  | sudo gpg --dearmor -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt' \
  | sudo tee /etc/apt/sources.list.d/caddy-stable.list
sudo apt-get update && sudo apt-get install -y caddy
```

### 9.2 Configure the reverse proxy

Edit `/etc/caddy/Caddyfile`:

```caddyfile
videograbnow.online {
    encode zstd gzip

    reverse_proxy 127.0.0.1:3000 {
        # Stream media chunks immediately instead of buffering them.
        flush_interval -1
        transport http {
            read_timeout 30m
            write_timeout 30m
        }
    }
}

www.videograbnow.online {
    redir https://videograbnow.online{uri} permanent
}
```

Apply it:

```bash
sudo caddy validate --config /etc/caddy/Caddyfile
sudo systemctl reload caddy
sudo journalctl -u caddy -n 50 --no-pager
```

### 9.3 Nginx alternative

If you prefer nginx, this is the minimum for streaming:

```nginx
server {
    listen 80;
    server_name videograbnow.online www.videograbnow.online;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location /api/download {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;

        # Critical: do not buffer the media stream.
        proxy_buffering off;
        proxy_request_buffering off;
        proxy_read_timeout 1800s;
        proxy_send_timeout 1800s;
    }
}
```

Then install certificates:

```bash
sudo apt-get install -y nginx certbot python3-certbot-nginx
sudo certbot --nginx -d videograbnow.online -d www.videograbnow.online
```

---

## 10. Firewall

```bash
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow OpenSSH
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw --force enable
sudo ufw status
```

Do **not** open port 3000. It should only be reachable from the host proxy.

---

## 11. Go-live checklist

Run these from your own computer, not the server:

```bash
curl -s https://videograbnow.online/api/health
# status: ok, ytdlp: true, ffmpeg: true

curl -I https://videograbnow.online/
# HTTP/2 200, strict-transport-security present

curl -s 'https://videograbnow.online/api/info?url=https%3A%2F%2Fwww.youtube.com%2Fwatch%3Fv%3Daqz-KE-bpKQ' \
  | jq '.title'
```

Then in a browser:

1. Open the homepage over HTTPS.
2. Paste a YouTube URL and load the formats.
3. Download a 720p video.
4. Play it and confirm the video is sharp **and the audio is present**.
5. Try a long video (10+ minutes) and watch the speed.
6. Cancel a download mid-stream, then confirm the server has no orphan
   processes:

```bash
docker top ytdl-web -eo pid,args | grep -E 'yt-dlp|ffmpeg' || echo 'clean'
```

7. Check the logs for errors:

```bash
docker compose logs --tail=100 ytdl
```

### Verified result from the production image

On a test Docker container with the same limits as this Compose file:

- 10:35 / 154 MB 720p video downloaded in **~20 seconds** (~8 MB/s)
- Output: **H.264 1280×720 + AAC stereo**
- No re-encoding, no audio loss
- Temp audio removed after completion
- Abort left no temp files and no `yt-dlp`/`ffmpeg` processes

Speed depends on the VPS network path to YouTube. A 55 Mbps client connection is
not the bottleneck; the server's outbound bandwidth is.

---

## 12. Updating the site

After changing code locally:

```bash
# on your development machine
git add .
git commit -m "your change"
git push

# on the VPS
cd /opt/ytdl
git pull
docker compose up -d --build
docker image prune -f
```

`docker compose restart` alone is **not** enough after a code change; it reuses
the old image. Rebuild.

### Keep `yt-dlp` current

YouTube changes its player regularly. Add a weekly rebuild:

```bash
sudo crontab -e
```

```cron
0 4 * * 0 cd /opt/ytdl && docker compose build --no-cache && docker compose up -d >> /var/log/ytdl-update.log 2>&1
```

`--no-cache` re-downloads the latest `yt-dlp` release and Debian security
updates.

Refresh cookies if bot checks return.

---

## 13. Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| `/api/health` says `degraded`, binaries `false` | App is running on Vercel/serverless, or the wrong image | Deploy the Docker image on a VPS |
| `/api/info` returns `422 Failed to fetch video information` | `yt-dlp` missing, blocked, or the URL is invalid | Check `docker compose logs`; update `yt-dlp`; add cookies/proxy |
| YouTube returns `403` / `429` / "confirm you're not a bot" | Datacenter IP or stale extractor | Rebuild the image; set `YTDLP_COOKIES_FILE`; use `YTDLP_PROXY` |
| App returns `429` | Rate limit or `MAX_CONCURRENT_DOWNLOADS` reached | Wait, or raise the limits in `docker-compose.yml` |
| Download starts, then stalls | Reverse proxy buffering or short timeout | Caddy `flush_interval -1`; nginx `proxy_buffering off` + 1800s timeouts |
| `curl 127.0.0.1:3000` fails | Port mapping is commented out | Uncomment `ports: - "127.0.0.1:3000:3000"` and restart |
| `Unknown format for this video` | Stale cached metadata or a format that disappeared | Reload the video info and pick a fresh `format_id` |
| Container killed / OOM | Too many concurrent downloads for RAM | Lower `MAX_CONCURRENT_DOWNLOADS` or raise the memory limit |
| Disk fills up | Orphaned temp files or old images | `docker exec ytdl-web ls /var/tmp/ytdl-audio`; `docker image prune -f` |
| HTTPS certificate fails | DNS not pointing at the VPS, or ports 80/443 blocked | Check `dig`, UFW, and Caddy logs |

---

## 14. Security checklist

- [ ] Port 3000 is bound to `127.0.0.1` only, never `0.0.0.0`.
- [ ] HTTPS is enforced; HTTP redirects to HTTPS.
- [ ] `cookies.txt` is `chmod 600` and never committed.
- [ ] `MAX_CONCURRENT_DOWNLOADS` and rate limits fit the server size.
- [ ] Docker and the Next.js version are kept up to date (the installed
      Next.js 16.4.2 has a known security advisory; plan the upgrade).
- [ ] Logs are monitored, but request URLs/cookies are not pasted publicly.
- [ ] The container still runs as the non-root `nextjs` user.

---

## 15. Quick command summary

```bash
# server setup
sudo apt-get update && sudo apt-get install -y git curl ufw
curl -fsSL https://get.docker.com | sudo sh
sudo usermod -aG docker "$USER" && newgrp docker

# app
sudo mkdir -p /opt/ytdl && sudo chown "$USER:$USER" /opt/ytdl
git clone https://github.com/hassanaitoundjar/yt-downloder.git /opt/ytdl
cd /opt/ytdl
nano docker-compose.yml          # uncomment ports; set domain
docker compose up -d --build
curl -s http://127.0.0.1:3000/api/health

# reverse proxy + firewall
# (install Caddy, write /etc/caddy/Caddyfile, reload)
sudo ufw allow OpenSSH && sudo ufw allow 80/tcp && sudo ufw allow 443/tcp
sudo ufw --force enable

# verify
curl -s https://videograbnow.online/api/health
```

For more detail, see:

- [`docs/vps-deployment.md`](vps-deployment.md) — full VPS, Caddy, and nginx guide
- [`docs/docker-deployment.md`](docker-deployment.md) — image architecture and Docker commands
- [`docs/streaming-reliability-report.md`](streaming-reliability-report.md) — how the fast audio-preload + remux pipeline works

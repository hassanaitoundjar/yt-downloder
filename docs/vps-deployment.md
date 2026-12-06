# Clean Linux VPS Production Deployment Guide

**Project**: YTDL (`yt-downloader-nextjs` v1.0.0)  
**Target OS**: Ubuntu 22.04 / 24.04 LTS or Debian 12 (Bookworm) on a clean Linux VPS.

> For a single end-to-end walkthrough with DNS, verification, and go-live
> checks, see [`publish-online-tutorial.md`](publish-online-tutorial.md).

---

## 1. Server Prerequisites & Sizing Recommendations

Because YTDL streams and remuxes video/audio on the fly without storing large media files on disk or running a database server, resource usage scales primarily with `MAX_CONCURRENT_DOWNLOADS`:

| VPS Tier | vCPU | RAM | Disk | Recommended `MAX_CONCURRENT_DOWNLOADS` |
|---|---|---|---|---|
| **Starter VPS** | 1–2 vCPU | 2 GB RAM | 20 GB SSD | `4 – 6` concurrent downloads |
| **Standard Production VPS** | 2–4 vCPU | 4 GB RAM | 40 GB SSD | `8 – 12` concurrent downloads |
| **High-Throughput VPS** | 4–8 vCPU | 8 GB RAM | 80 GB SSD | `15 – 20` concurrent downloads |

---

## 2. Step-by-Step Deployment on a Clean VPS

### Step 1: Update System & Install Docker Engine
SSH into your VPS and install Docker and the Docker Compose plugin:

```bash
sudo apt-get update && sudo apt-get upgrade -y
sudo apt-get install -y ca-certificates curl gnupg git ufw

# Install official Docker Engine & Compose plugin
curl -fsSL https://get.docker.com | sudo sh
sudo usermod -aG docker "$USER"
newgrp docker

docker --version
docker compose version
```

### Step 2: Configure Firewall (`ufw`)
Allow SSH (`22`), HTTP (`80`), and HTTPS (`443`). If Caddy/nginx runs on the host, publish the container port exclusively on loopback so the Next.js container is never exposed directly to the public internet bypassing your reverse proxy:

```yaml
    ports:
      - "127.0.0.1:3000:3000"
```

If your container platform attaches its own proxy to the Compose network, this mapping is not required. Check with `curl -fsS http://127.0.0.1:3000/api/health` after startup.

```bash
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow OpenSSH
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw --force enable
```

### Step 3: Clone Repository & Configure Domain
```bash
sudo mkdir -p /opt/ytdl
sudo chown "$USER:$USER" /opt/ytdl
git clone https://github.com/hassanaitoundjar/yt-downloder.git /opt/ytdl
cd /opt/ytdl
```

Before building, update `siteConfig.url` in `src/lib/seo-config.ts` to match your live domain (e.g., `https://yourdomain.com`).

### Step 4: Build and Launch the Application Container
```bash
docker compose up -d --build
```

Verify the container is healthy on localhost:
```bash
curl -fsS http://127.0.0.1:3000/api/health
```

---

## 3. Reverse Proxy & Automatic HTTPS Setup

### Option A: Caddy (Recommended — Automatic Let's Encrypt HTTPS)
Install Caddy:
```bash
sudo apt-get install -y debian-keyring debian-archive-keyring apt-transport-https
curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/gpg.key' | sudo gpg --dearmor -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt' | sudo tee /etc/apt/sources.list.d/caddy-stable.list
sudo apt-get update && sudo apt-get install -y caddy
```

Edit `/etc/caddy/Caddyfile`:
```caddyfile
yourdomain.com {
    encode zstd gzip

    # Forward real client IP for process-local rate limiting
    reverse_proxy 127.0.0.1:3000 {
        flush_interval -1
        transport http {
            read_timeout 30m
            write_timeout 30m
        }
    }
}

www.yourdomain.com {
    redir https://yourdomain.com{uri} permanent
}
```

Reload Caddy:
```bash
sudo systemctl reload caddy
```

---

### Option B: Nginx + Certbot (Let's Encrypt)
If you prefer Nginx, disable proxy buffering on `/api/download` so FFmpeg fragmented-MP4 and MP3 chunks stream immediately to the client browser:

```nginx
server {
    listen 80;
    server_name yourdomain.com;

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

        # Critical for real-time media streaming and backpressure
        proxy_buffering off;
        proxy_request_buffering off;
        proxy_read_timeout 1800s;
        proxy_send_timeout 1800s;
    }
}
```

Provision HTTPS with Certbot:
```bash
sudo apt-get install -y nginx certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com
```

---

## 4. Maintenance, Backups & Recovery

1. **Zero Database Backup Required**:
   - Because YTDL is 100% database-free and stores user download history only in the user's browser (`localStorage`), there are **no database volumes or SQL dumps to back up**.
   - Only your configuration files (`.env`, `src/lib/seo-config.ts`, and reverse proxy config) need to be tracked in Git.
2. **Automated Weekly `yt-dlp` Updates (Cron)**:
   Add a weekly cron job (`sudo crontab -e`) to keep `yt-dlp` updated against upstream platform changes:
   ```cron
   0 4 * * 0 cd /opt/ytdl && docker compose build --no-cache && docker compose up -d >> /var/log/ytdl-update.log 2>&1
   ```
3. **Monitoring & Troubleshooting**:
   - Poll `https://yourdomain.com/api/health` from any uptime monitor (UptimeRobot, BetterStack, Prometheus Blackbox).
   - View structured JSON logs: `docker compose logs -f --tail=100 ytdl`.
   - If upstream extraction fails with `Sign in to confirm you're not a bot`, rebuild the container to pull the latest `yt-dlp` extractor release.


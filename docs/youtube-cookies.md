# YouTube cookies for datacenter IPs

YouTube rate-limits or bot-checks many VPS/datacenter IPs. A signed-in cookie
file raises the trust of yt-dlp's requests and is the cheapest way to keep
downloads working without a proxy.

> **Treat the cookie file like a password.** Use a throwaway Google account, not
> your personal one, and never commit the file. `.gitignore` already blocks
> `cookies.txt`.

## 1. Export cookies

1. Open a private/incognito window and sign in to the throwaway Google account.
2. Open <https://www.youtube.com> and play a video for a few seconds.
3. Install a Netscape cookie exporter, for example **Get cookies.txt LOCALLY**
   (Chrome/Edge/Firefox).
4. Export the cookies for `youtube.com` and save the file as `cookies.txt`.

Sanity check: the first line must be `# Netscape HTTP Cookie File`, and the file
must contain `.youtube.com` entries.

## 2. Upload and secure the file

Copy it to the Compose project directory on the VPS (the examples below use
`/opt/ytdl`; adjust to your path):

```bash
scp cookies.txt root@77.216.237.68:/opt/ytdl/cookies.txt
```

The container runs as UID/GID `1001` (`nextjs`), so make the file readable by
that user and private to everyone else:

```bash
cd /opt/ytdl
sudo chown 1001:1001 cookies.txt
sudo chmod 600 cookies.txt
```

## 3. Enable it with a Compose override

Do not edit the tracked `docker-compose.yml`: create an override that Compose
merges automatically, so future `git pull` deployments cannot overwrite it.

```bash
cd /opt/ytdl
cat > docker-compose.override.yml <<'EOF'
services:
  ytdl:
    environment:
      YTDLP_COOKIES_FILE: "/data/cookies.txt"
    volumes:
      - ./cookies.txt:/data/cookies.txt:ro
EOF

docker compose up -d
```

The mount is read-only on purpose. The app copies the file to a private,
writable temp file for each yt-dlp run, because yt-dlp rewrites the cookie jar
on exit.

> If your deploy command names the compose file explicitly
> (`docker compose -f docker-compose.yml up -d`), add the override too:
> `-f docker-compose.override.yml`. Plain `docker compose up -d` picks it up
> automatically.

## 4. Verify

```bash
curl -s https://videograbnow.online/api/health
```

Expected after a restart:

```json
"youtube": {
  "cookiesConfigured": true,
  "cookiesFilePresent": true,
  "circuitOpen": false,
  "consecutiveFailures": 0
}
```

Then test metadata and a real download:

```bash
curl -s --get \
  --data-urlencode "url=https://www.youtube.com/watch?v=jNQXAC9IVRw" \
  https://videograbnow.online/api/info | head -c 300
```

Finally try a 720p download and an MP3 from the UI.

## Troubleshooting

- `cookiesFilePresent: false` — wrong path or the mount is missing. Re-check
  steps 2 and 3.
- The log shows `ytdlp_cookies_copy_failed` / `PermissionError` — UID 1001 cannot
  read the file. Re-run the `chown`/`chmod` commands; `chmod 644` is a quick
  fallback if the host uses an unusual UID mapping.
- Still `429` — the account/cookies are not trusted yet, or YouTube hard-blocks
  the IP. Sign in to the throwaway account in a normal browser, watch a video,
  re-export the cookies, and restart. If it still fails, a residential proxy
  (`YTDLP_PROXY`) is the remaining option.
- Cookies expire eventually. Re-export them when YouTube starts challenging
  requests again. The app does not write refreshed cookies back to the mounted
  file; updates go to the temporary copy and are discarded.

## Rollback

```bash
cd /opt/ytdl
rm docker-compose.override.yml
docker compose up -d
```

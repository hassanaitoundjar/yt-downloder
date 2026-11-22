# Phase 3 — Application Security Audit & Hardening Report

**Project**: YTDL (`yt-downloader-nextjs` v1.0.0)  
**Test Suite**: `scripts/security-test.mjs` (`npm run test:security`)  
**Status**: **PASS** (**50 / 50 Automated Security & SSRF Regression Checks Passing**)

---

## 1. Threat Model & Attack Surface

YTDL accepts user-supplied URLs and format identifiers via two public HTTP endpoints (`GET /api/info` and `GET /api/download`) and invokes external media binaries (`yt-dlp` and `ffmpeg`). Without strict boundary enforcement, a video downloader is exposed to five primary threat classes:
1. **Server-Side Request Forgery (SSRF)** via internal IPs, localhost, cloud metadata endpoints (`169.254.169.254`), DNS rebinding, non-HTTP protocols (`file://`, `gopher://`), or non-standard ports.
2. **OS Command & Argument Injection** via shell metacharacters or leading CLI flags (`--exec`, `-o`, `--load-info-json`) passed to `yt-dlp` or `ffmpeg`.
3. **Path Traversal & Cache Poisoning** via crafted video IDs or format selectors escaping `/tmp/ytdl-info-cache`.
4. **Denial of Service (DoS) & Resource Exhaustion** via unbounded concurrent `ffmpeg`/`yt-dlp` processes, huge metadata stdout payloads, or uncontrolled `/tmp` disk growth.
5. **Sensitive Information Disclosure** via raw stderr stack traces or internal filesystem paths leaked in HTTP error responses.

---

## 2. Security Findings & Remediation Ledger

### Finding 1: Regex-Only URL Validation Permitted Non-Standard Ports, Obfuscated Hostnames & Missing Protocol Checks
- **Severity**: **High (SSRF Defense-in-Depth)**
- **Pre-Hardening Evidence**: `src/lib/utils.ts` previously validated URLs with regexes that made `https?://` optional and matched trailing characters (`(\S*)$`) without parsing the URL structure via `new URL()`, inspecting `parsed.port`, rejecting embedded `username:password@` credentials, or verifying DNS resolution against private/loopback IP ranges.
- **Remediation Implemented (`src/lib/security.ts`)**:
  1. Created `validateExternalVideoUrl(rawInput)` using strict `new URL()` parsing.
  2. Enforced `parsed.protocol === "https:" || parsed.protocol === "http:"` (rejecting `file:`, `gopher:`, `ftp:`, `javascript:`, `data:`, `ws:`).
  3. Blocked embedded credentials (`parsed.username || parsed.password`) and non-standard ports (`parsed.port` restricted to `""`, `"80"`, `"443"`).
  4. Enforced an exact hostname allowlist (`youtube.com`, `www.youtube.com`, `m.youtube.com`, `youtu.be`, `tiktok.com`, `www.tiktok.com`, `m.tiktok.com`, `vm.tiktok.com`, `vt.tiktok.com`).
  5. Blocked all IPv4/IPv6 literals, integer/hex/octal obfuscated IPs (`2130706433`, `0x7f000001`, `0177.0.0.1`), and wildcard DNS domains (`.nip.io`, `.sslip.io`, `.local`, `.internal`, `.localhost`).
  6. Added `verifyDnsNotPrivate(hostname)` (`dns.lookup(..., { all: true })`) to block any hostname that resolves to private, loopback, link-local (`169.254.0.0/16`), CGNAT (`100.64.0.0/10`), multicast, or reserved IPv4/IPv6 ranges.
- **Proof of Remediation**: All 28 SSRF vectors in `scripts/security-test.mjs` are rejected with HTTP `400 Bad Request` before any child process is spawned.
- **Status**: **PASS**.

---

### Finding 2: Command & Argument Injection Hardening on `url` and `formatId`
- **Severity**: **Critical (Remote Code Execution Prevention)**
- **Pre-Hardening Evidence**: While `spawn()` was used without a shell, `formatId` (`f` query param in `/api/download`) was only checked against `info.formats` after `getVideoInfo(url)` ran, and `runExtract()` did not place `--` before the `url` argument in `yt-dlp`.
- **Remediation Implemented (`src/lib/security.ts`, `src/lib/yt-dlp.ts`, `src/app/api/download/route.ts`)**:
  1. Added `isValidFormatId(formatId)` enforcing `/^[A-Za-z0-9_-]{1,64}$/` and rejecting leading dashes (`-`) immediately upon request entry in `/api/download`.
  2. Blocked control characters (`\r`, `\n`, `\0`, `\t`) and leading dashes (`-`) in `validateExternalVideoUrl()`.
  3. Passed explicit `{ shell: false }` to all `spawn()` calls and added `"--"` before `url` in `runExtract()` so `yt-dlp` can never interpret a positional URL as a CLI flag.
- **Proof of Remediation**: All 10 CLI flag and shell metacharacter injection payloads (`--exec=id`, `-o /tmp/pwn`, `137;cat /etc/passwd`, `137$(whoami)`, `../../etc/passwd`) are blocked with HTTP `400 Bad Request` in `scripts/security-test.mjs`.
- **Status**: **PASS**.

---

### Finding 3: Resource Exhaustion & Unbounded Concurrency / Metadata Payloads
- **Severity**: **High (Availability / DoS Prevention)**
- **Pre-Hardening Evidence**:
  1. Neither `/api/info` nor `/api/download` enforced a maximum concurrency limit or per-IP rate limit.
  2. `runExtract()` accumulated `proc.stdout` into a string without a byte cap.
- **Remediation Implemented (`src/lib/security.ts`, `src/lib/yt-dlp.ts`)**:
  1. Implemented configurable concurrency semaphores (`MAX_CONCURRENT_DOWNLOADS=6`, `MAX_CONCURRENT_EXTRACTIONS=8`) that reject excess concurrent requests immediately with `HTTP 429 Too Many Requests` and a `Retry-After` header (no unbounded queuing).
  2. Implemented a bounded process-local sliding-window IP rate limiter (`MAX_TRACKED_IPS=5000`, `RATE_LIMIT_INFO_PER_MIN=40`, `RATE_LIMIT_DOWNLOAD_PER_MIN=25`).
  3. Added a 5 MB cap (`MAX_METADATA_STDOUT_BYTES = 5 * 1024 * 1024`) on `yt-dlp --dump-json` stdout in `runExtract()`.
- **Proof of Remediation**: Verified in `scripts/security-test.mjs` (Step 3) and `scripts/load-test.mjs` (Stages 3 & 4).
- **Status**: **PASS**.

---

### Finding 4: Raw `stderr` Detail Exposure in `/api/info` Error Responses
- **Severity**: **Medium (Information Disclosure)**
- **Pre-Hardening Evidence**: `src/app/api/info/route.ts` previously returned `{ error: message, detail: m }` in HTTP 422 responses, where `detail` contained the raw `yt-dlp` stderr string.
- **Remediation Implemented (`src/app/api/info/route.ts`, `src/lib/logger.ts`)**:
  1. Removed `detail: m` from the client JSON response; `/api/info` now returns `{ error: message, requestId: reqId }`, logging the sanitized diagnostic server-side with `reqId`.
  2. Added `sanitizeForLog()` in `src/lib/logger.ts` to redact query tokens (`key`, `token`, `sig`, `cookie`) and `/tmp/` file paths from logs.
- **Proof of Remediation**: Verified across all error responses in `scripts/security-test.mjs`.
- **Status**: **PASS**.

---

## 3. Remaining Production Risks & Operational Notes

1. **Process-Local Rate Limiting**: Because YTDL is intentionally 100% database-free and Redis-free, per-IP rate limiting is stored in Node.js process memory (`globalThis.__ytdlRateLimits`) and resets on container restart. For multi-instance horizontal deployments or DDoS protection at the network edge, enable rate limiting in your upstream reverse proxy (Caddy/Nginx) or Cloudflare WAF.
2. **Upstream Platform Changes & Redirects**: `yt-dlp` resolves short TikTok links (`vm.tiktok.com`, `vt.tiktok.com`) over HTTPS. To prevent a compromised upstream redirect from targeting internal host networks on a VPS, run the Docker container with standard bridge isolation or block egress to RFC 1918 private subnets in host `ufw`/`iptables`.


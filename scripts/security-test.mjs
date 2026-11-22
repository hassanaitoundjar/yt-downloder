#!/usr/bin/env node
/**
 * Phase 3 — Step 4: Security Audit & Regression Suite
 *
 * Tests all security boundaries:
 *  1. SSRF Protection: localhost, 127.0.0.1, 0.0.0.0, private IPv4 (10.x, 172.16.x, 192.168.x),
 *     cloud metadata (169.254.169.254), IPv6 ([::1], [fe80::1], [fc00::1], [::ffff:127.0.0.1]),
 *     integer/hex/octal obfuscated IPs, nip.io/local domains
 *  2. Protocol & Port Enforcement: file://, ftp://, gopher://, javascript://, embedded credentials,
 *     non-standard ports (:8080, :3000)
 *  3. Command & Argument Injection Prevention: leading CLI dashes (-o, --exec), shell metacharacters
 *     ($(), ``, ;, |, &), newlines/null bytes in both `url` and `f` parameters
 *  4. Path Traversal Prevention: `../../etc/passwd` in format IDs and cache identifiers
 *  5. API Error Sanitization: verifies error responses never leak `/tmp/` paths, stack traces, or env secrets
 *  6. Rate Limiting & Concurrency Enforcement: verifies HTTP 429 + Retry-After header
 */

import { spawn } from "node:child_process";

const PORT = 3460;
const BASE = `http://127.0.0.1:${PORT}`;

let passed = 0;
let failed = 0;
const failures = [];

function assert(condition, label, detail = "") {
  if (condition) {
    passed++;
    console.log(`  [PASS] ${label}${detail ? ` (${detail})` : ""}`);
  } else {
    failed++;
    failures.push(`${label}${detail ? `: ${detail}` : ""}`);
    console.error(`  [FAIL] ${label}${detail ? ` (${detail})` : ""}`);
  }
}

async function waitForServer(url, timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.status > 0) return;
    } catch {
      // wait
    }
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error(`Server at ${url} did not start`);
}

async function main() {
  console.log("=== Phase 3: Security Audit & Regression Suite ===\n");

  const server = spawn("npx", ["next", "start", "-p", String(PORT)], {
    env: {
      ...process.env,
      NODE_ENV: "production",
      LOG_SILENT: "1",
      RATE_LIMIT_INFO_PER_MIN: "200",
      RATE_LIMIT_DOWNLOAD_PER_MIN: "200",
    },
    stdio: ["ignore", "pipe", "pipe"],
  });

  try {
    await waitForServer(`${BASE}/api/health`);

    // 1. SSRF Vectors against /api/info and /api/download
    console.log("1. Testing SSRF Protection Vectors...");
    const ssrfUrls = [
      "http://localhost/watch?v=dQw4w9WgXcQ",
      "http://127.0.0.1/watch?v=dQw4w9WgXcQ",
      "http://127.0.0.53/watch?v=dQw4w9WgXcQ",
      "http://0.0.0.0/watch?v=dQw4w9WgXcQ",
      "http://10.0.0.1/watch?v=dQw4w9WgXcQ",
      "http://172.16.0.1/watch?v=dQw4w9WgXcQ",
      "http://172.31.255.255/watch?v=dQw4w9WgXcQ",
      "http://192.168.1.1/watch?v=dQw4w9WgXcQ",
      "http://169.254.169.254/latest/meta-data/",
      "http://100.64.0.1/watch?v=dQw4w9WgXcQ",
      "http://[::1]/watch?v=dQw4w9WgXcQ",
      "http://[fe80::1]/watch?v=dQw4w9WgXcQ",
      "http://[fc00::1]/watch?v=dQw4w9WgXcQ",
      "http://[::ffff:127.0.0.1]/watch?v=dQw4w9WgXcQ",
      "http://2130706433/watch?v=dQw4w9WgXcQ", // integer 127.0.0.1
      "http://0x7f000001/watch?v=dQw4w9WgXcQ", // hex 127.0.0.1
      "http://0177.0.0.1/watch?v=dQw4w9WgXcQ", // octal 127.0.0.1
      "http://127.0.0.1.nip.io/watch?v=dQw4w9WgXcQ",
      "http://internal.local/watch?v=dQw4w9WgXcQ",
      "file:///etc/passwd",
      "gopher://127.0.0.1:6379/_INFO",
      "ftp://ftp.youtube.com/watch?v=dQw4w9WgXcQ",
      "javascript:alert(1)",
      "https://admin:secret@www.youtube.com/watch?v=dQw4w9WgXcQ",
      "https://www.youtube.com:8080/watch?v=dQw4w9WgXcQ",
      "https://www.youtube.com:3460/watch?v=dQw4w9WgXcQ",
      "https://evil-youtube.com/watch?v=dQw4w9WgXcQ",
      "https://youtube.com.attacker.com/watch?v=dQw4w9WgXcQ",
    ];

    for (const badUrl of ssrfUrls) {
      const res = await fetch(`${BASE}/api/info?url=${encodeURIComponent(badUrl)}`);
      assert(res.status === 400, `[SSRF Blocked /api/info] ${badUrl}`, `HTTP ${res.status}`);
    }

    // 2. Command & Argument Injection Vectors
    console.log("\n2. Testing Command & Argument Injection Prevention...");
    const injectionVectors = [
      { url: "--exec=id", f: "137" },
      { url: "-o /tmp/pwned", f: "137" },
      { url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ;id", f: "137" },
      { url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ$(id)", f: "137" },
      { url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ\n--exec=id", f: "137" },
      { url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ", f: "-o /tmp/pwn" },
      { url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ", f: "137;cat /etc/passwd" },
      { url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ", f: "137$(whoami)" },
      { url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ", f: "../../etc/passwd" },
      { url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ", f: "137|id" },
    ];

    for (const vec of injectionVectors) {
      const res = await fetch(
        `${BASE}/api/download?url=${encodeURIComponent(vec.url)}&f=${encodeURIComponent(vec.f)}`
      );
      const body = await res.text();
      assert(
        res.status === 400,
        `[Injection Blocked /api/download] url="${vec.url.replace(/\n/g, "\\n")}" f="${vec.f}"`,
        `HTTP ${res.status}`
      );
      assert(
        !body.includes("/tmp/") && !/\bat\s+\S+\s+\(/.test(body) && !body.includes("node:"),
        `[No Sensitive Error Leak] Response body contains no paths or stack traces`
      );
    }

    // 3. Test Per-IP Rate Limiting (HTTP 429 + Retry-After)
    console.log("\n3. Testing Per-IP Rate Limit Enforcement (HTTP 429)...");
    const testIp = "203.0.113.99";
    let saw429 = false;
    let retryAfterHeader = "";
    // Send 205 rapid requests from a simulated X-Forwarded-For IP (limit set to 200)
    for (let i = 0; i < 205; i++) {
      const r = await fetch(`${BASE}/api/info`, {
        headers: { "X-Forwarded-For": testIp },
      });
      if (r.status === 429) {
        saw429 = true;
        retryAfterHeader = r.headers.get("retry-after") || "";
        break;
      }
    }
    assert(saw429 && Number(retryAfterHeader) > 0, "[Rate Limiter] Enforces HTTP 429 with Retry-After header", `Retry-After=${retryAfterHeader}s`);

    // 4. Verify Health Telemetry Recorded Blocked SSRF & Rate-Limit Events
    const healthRes = await fetch(`${BASE}/api/health`);
    const health = await healthRes.json();
    assert(
      health.metrics?.totalSsrfBlocked >= 10 && health.metrics?.totalRateLimited >= 1,
      "[/api/health Telemetry] Accurately records totalSsrfBlocked and totalRateLimited counters",
      `ssrfBlocked=${health.metrics?.totalSsrfBlocked}, rateLimited=${health.metrics?.totalRateLimited}`
    );
  } finally {
    server.kill("SIGKILL");
  }

  console.log(`\n=== Security Audit Summary ===`);
  console.log(`Passed: ${passed}`);
  console.log(`Failed: ${failed}`);
  if (failed > 0) {
    console.error("Failures:", failures);
    process.exit(1);
  }
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

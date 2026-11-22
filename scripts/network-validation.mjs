#!/usr/bin/env node
/**
 * Phase 3 — Step 7: Real Production Network Simulation Suite
 *
 * Uses Headless Chromium via Chrome DevTools Protocol (CDP) with real network
 * and CPU throttling (`Network.emulateNetworkConditions` + `Emulation.setCPUThrottlingRate`)
 * across 4 network profiles:
 *  1. Fast Desktop (0ms added RTT, unthrottled, 1x CPU, 1440x900, 1x DPR)
 *  2. Standard Broadband (20ms RTT, 25 Mbps down / 10 Mbps up, 1x CPU, 1440x900, 1x DPR)
 *  3. Mobile 4G (70ms RTT, 9 Mbps down / 3 Mbps up, 4x CPU slowdown, 390x844, 3x DPR)
 *  4. Slow Mobile / Congested 3G-4G (150ms RTT, 1.6 Mbps down / 750 Kbps up, 4x CPU slowdown, 390x844, 3x DPR)
 *
 * Note on Measurement Integrity:
 *  - Lab measurements only (not field CrUX data).
 *  - Scripted DOM interaction latency is reported explicitly as "Lab Interaction Latency (ms)"
 *    rather than claiming real-user field INP.
 */

import { spawn } from "node:child_process";
import fsp from "node:fs/promises";
import os from "node:os";
import path from "node:path";

const PORT = 3463;
const BASE = `http://127.0.0.1:${PORT}`;

const PROFILES = [
  {
    name: "Fast Desktop",
    mobile: false,
    width: 1440,
    height: 900,
    dpr: 1,
    cpuSlowdown: 1,
    latencyMs: 0,
    downloadBps: -1,
    uploadBps: -1,
  },
  {
    name: "Standard Broadband",
    mobile: false,
    width: 1440,
    height: 900,
    dpr: 1,
    cpuSlowdown: 1,
    latencyMs: 20,
    downloadBps: (25 * 1024 * 1024) / 8,
    uploadBps: (10 * 1024 * 1024) / 8,
  },
  {
    name: "Mobile 4G",
    mobile: true,
    width: 390,
    height: 844,
    dpr: 3,
    cpuSlowdown: 4,
    latencyMs: 70,
    downloadBps: (9 * 1024 * 1024) / 8,
    uploadBps: (3 * 1024 * 1024) / 8,
  },
  {
    name: "Slow Mobile (1.6 Mbps / 150ms RTT)",
    mobile: true,
    width: 390,
    height: 844,
    dpr: 3,
    cpuSlowdown: 4,
    latencyMs: 150,
    downloadBps: (1.6 * 1024 * 1024) / 8,
    uploadBps: (750 * 1024) / 8,
  },
];

const TEST_ROUTES = ["/", "/youtube-shorts-downloader", "/youtube-to-mp3", "/tiktok-video-downloader"];

let passed = 0;
let failed = 0;
const results = [];

function assert(condition, label, detail = "") {
  if (condition) {
    passed++;
    console.log(`  [PASS] ${label}${detail ? ` (${detail})` : ""}`);
  } else {
    failed++;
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
      // retry
    }
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error(`Server at ${url} did not start`);
}

async function main() {
  console.log("=== Phase 3: Real Production Network & Throttled CPU Validation ===\n");

  const nextServer = spawn("npx", ["next", "start", "-p", String(PORT)], {
    env: { ...process.env, NODE_ENV: "production", LOG_SILENT: "1" },
    stdio: ["ignore", "pipe", "pipe"],
  });

  const cdpPort = 9231;
  const userDataDir = path.join(os.tmpdir(), `chrome-net-${Date.now()}`);
  await fsp.mkdir(userDataDir, { recursive: true });

  const chrome = spawn(
    "/usr/bin/chromium",
    [
      "--headless=new",
      "--no-sandbox",
      "--no-zygote",
      "--disable-gpu",
      "--disable-software-rasterizer",
      "--disable-dev-shm-usage",
      "--disable-crash-reporter",
      "--no-first-run",
      `--remote-debugging-port=${cdpPort}`,
      `--user-data-dir=${userDataDir}`,
      "about:blank",
    ],
    {
      env: {
        ...process.env,
        HOME: userDataDir,
        XDG_CONFIG_HOME: userDataDir,
        XDG_CACHE_HOME: userDataDir,
      },
    }
  );

  try {
    await waitForServer(`${BASE}/api/health`);
    await waitForServer(`http://127.0.0.1:${cdpPort}/json/version`);
    const verInfo = await (await fetch(`http://127.0.0.1:${cdpPort}/json/version`)).json();
    console.log(`Browser: ${verInfo.Browser}\n`);

    for (const profile of PROFILES) {
      console.log(`--- Profile: ${profile.name} (CPU ${profile.cpuSlowdown}x, RTT ${profile.latencyMs}ms) ---`);
      for (const route of TEST_ROUTES) {
        const targetRes = await fetch(
          `http://127.0.0.1:${cdpPort}/json/new?${encodeURIComponent("about:blank")}`,
          { method: "PUT" }
        );
        const target = await targetRes.json();
        const ws = new WebSocket(target.webSocketDebuggerUrl);
        await new Promise((resolve, reject) => {
          ws.addEventListener("open", resolve, { once: true });
          ws.addEventListener("error", reject, { once: true });
        });

        let msgId = 1;
        const pending = new Map();
        const consoleErrors = [];
        const failedRequests = [];

        ws.addEventListener("message", (ev) => {
          const data = JSON.parse(String(ev.data));
          if (data.method === "Runtime.exceptionThrown") {
            consoleErrors.push(data.params?.exceptionDetails?.text || "Runtime exception");
          }
          if (data.method === "Network.loadingFailed") {
            failedRequests.push(data.params?.errorText || "Network failure");
          }
          if (data.id && pending.has(data.id)) {
            const { resolve, reject } = pending.get(data.id);
            pending.delete(data.id);
            if (data.error) reject(new Error(data.error.message));
            else resolve(data.result);
          }
        });

        const send = (method, params = {}) =>
          new Promise((resolve, reject) => {
            const id = msgId++;
            pending.set(id, { resolve, reject });
            ws.send(JSON.stringify({ id, method, params }));
          });

        await send("Page.enable");
        await send("Runtime.enable");
        await send("Network.enable");
        await send("Network.clearBrowserCache");

        await send("Emulation.setDeviceMetricsOverride", {
          width: profile.width,
          height: profile.height,
          deviceScaleFactor: profile.dpr,
          mobile: profile.mobile,
        });

        await send("Emulation.setCPUThrottlingRate", { rate: profile.cpuSlowdown });
        await send("Network.emulateNetworkConditions", {
          offline: false,
          latency: profile.latencyMs,
          downloadThroughput: profile.downloadBps,
          uploadThroughput: profile.uploadBps,
        });

        await send("Page.addScriptToEvaluateOnNewDocument", {
          source: `
            window.__metrics = { lcp: 0, cls: 0 };
            new PerformanceObserver((list) => {
              const entries = list.getEntries();
              const last = entries[entries.length - 1];
              if (last) window.__metrics.lcp = last.startTime;
            }).observe({ type: 'largest-contentful-paint', buffered: true });
            new PerformanceObserver((list) => {
              for (const entry of list.getEntries()) {
                if (!entry.hadRecentInput) window.__metrics.cls += entry.value;
              }
            }).observe({ type: 'layout-shift', buffered: true });
          `,
        });

        await send("Page.navigate", { url: `${BASE}${route}` });
        await new Promise((r) => setTimeout(r, 900 + profile.latencyMs * 4));

        const evalRes = await send("Runtime.evaluate", {
          returnByValue: true,
          awaitPromise: true,
          expression: `(async () => {
            const t0 = performance.now();
            const input = document.getElementById('urlInput');
            if (input) {
              input.focus();
              input.value = 'https://www.youtube.com/watch?v=dQw4w9WgXcQ';
              input.dispatchEvent(new Event('input', { bubbles: true }));
            }
            const summary = document.querySelector('details summary');
            if (summary) summary.click();
            await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
            const labInteractionMs = Math.round(performance.now() - t0);

            const nav = performance.getEntriesByType('navigation')[0];
            const fcp = performance.getEntriesByType('paint').find((p) => p.name === 'first-contentful-paint');
            return {
              ttfbMs: nav ? Math.round(nav.responseStart) : 0,
              fcpMs: fcp ? Math.round(fcp.startTime) : 0,
              lcpMs: Math.round(window.__metrics.lcp || (fcp ? fcp.startTime : 0)),
              cls: Number(window.__metrics.cls.toFixed(4)),
              labInteractionMs,
              noHorizontalOverflow: document.documentElement.scrollWidth <= window.innerWidth,
            };
          })()`,
        });

        const m = evalRes.result.value;
        results.push({
          profile: profile.name,
          route,
          ...m,
          consoleErrors: consoleErrors.length,
          failedRequests: failedRequests.length,
        });

        assert(
          m.lcpMs <= 2500,
          `[${profile.name} ${route}] LCP <= 2500ms`,
          `TTFB=${m.ttfbMs}ms, FCP=${m.fcpMs}ms, LCP=${m.lcpMs}ms, CLS=${m.cls}, LabInteract=${m.labInteractionMs}ms`
        );
        assert(m.cls <= 0.1, `[${profile.name} ${route}] CLS <= 0.1`, `CLS=${m.cls}`);
        assert(
          m.noHorizontalOverflow && consoleErrors.length === 0 && failedRequests.length === 0,
          `[${profile.name} ${route}] 0 console errors, 0 failed requests, 0 overflow`
        );

        ws.close();
        await fetch(`http://127.0.0.1:${cdpPort}/json/close/${target.id}`).catch(() => {});
      }
    }

    await fsp.writeFile(
      path.join(os.tmpdir(), "ytdl-network-report.json"),
      JSON.stringify({ browser: verInfo.Browser, results }, null, 2)
    );
  } finally {
    chrome.kill("SIGKILL");
    nextServer.kill("SIGKILL");
    await fsp.rm(userDataDir, { recursive: true, force: true }).catch(() => {});
  }

  console.log(`\n=== Network Validation Summary ===`);
  console.log(`Passed: ${passed}`);
  console.log(`Failed: ${failed}`);
  if (failed > 0) process.exit(1);
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});


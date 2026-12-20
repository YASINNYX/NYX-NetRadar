<div align="center">

# NYX NetRadar

**Mobile IP, VPN & Security Radar**<br />
**Diagnostics & Edge Worker Bridge**

*A self-contained Progressive Web Application structured across 15 modular layers for multi-provider IPv4 race diagnostics, dual-stack IPv6 and WebRTC leak detection, 50-service latency probing, and an anti-poisoning Cloudflare Edge Worker.*

<br />

[![Launch App](https://img.shields.io/badge/LAUNCH-NYX_NETRADAR-10B981?style=for-the-badge)](https://yasinnyx.github.io/Nyx-NetRadar/)

![Architecture](https://img.shields.io/badge/Layers-15_Modules-0F172A?style=flat-square)
![Probes](https://img.shields.io/badge/Probes-50_Services-0EA5E9?style=flat-square)
![Edge](https://img.shields.io/badge/Edge-CF_Worker_24h-F38020?style=flat-square&logo=cloudflareworkers&logoColor=white)
![PWA](https://img.shields.io/badge/PWA-Offline_First-10B981?style=flat-square&logo=pwa&logoColor=white)

</div>

---

> [!IMPORTANT]
> **Engineering Brief:** NYX NetRadar performs client-side network intelligence across restrictive network environments with zero trackers — combining a Circuit Breaker, `AbortController` probe cancellation, a 3-tap Error Blackbox, and an optional 24-hour cached Cloudflare Worker with strict anti-cache-poisoning safeguards.

---

## Runtime Telemetry Matrix

| Metric | Production Specification |
| :--- | :--- |
| **Architecture** | `15` isolated modules (`NYX.Store`, `NYX.Net`, `NYX.Debug`, `CircuitBreaker`) |
| **Codebase** | `1,918` LOC client runtime + `42` LOC Edge Worker + `115` LOC probe-safe SW |
| **Network** | `5` IPv4 race providers + `3` IPv6 leak endpoints + `50` service probes |
| **Edge Bridge** | Stateless Cloudflare Worker (`24h` normalized IP cache, `no-store` on errors) |
| **PWA Cache** | Isolated `nyx-netradar-v31.20` shell (zero interception of diagnostic probes) |

---

## System Architecture

```mermaid
flowchart TB
    Race["IPv4 Race<br/>5 Providers"] --> Core["Analysis Core<br/>CB + Leaks"]
    Core --> Net["IPv6 & ICE<br/>50 Probes"]
    Core --> Edge["CF Worker<br/>24h Geo TTL"]
    Net --> Out["PNG Reports<br/>Bilingual PWA"]
    Edge --> Out
```

---

## Core Engineering Subsystems

| Subsystem | Architecture & Capabilities |
| :--- | :--- |
| **Race Core** | Concurrent IPv4 provider race (`IP.SB`, `GeoJS`, `IPWho.is`, `ipapi.co`, `IPinfo`) with `AbortController` teardown, warm-calibrated RTT, and VPN drop alerts.<br /><kbd>Fetch Race</kbd> <kbd>Abort API</kbd> <kbd>Fallback</kbd> |
| **Leaks** | Dual-stack IPv6 probe suite (`api-ipv6.ip.sb`, `ipify`, `icanhazip`) paired with live `RTCPeerConnection` ICE candidate parsing to separate LAN vs. public IPs.<br /><kbd>WebRTC</kbd> <kbd>IPv6</kbd> <kbd>ICE</kbd> |
| **Scoring** | Heuristic VPN confidence, datacenter/ASN detection, timezone mismatch auditing, and suitability scoring for AI, crypto, and captcha gateways.<br /><kbd>Heuristics</kbd> <kbd>ASN</kbd> <kbd>Fraud Risk</kbd> |
| **Access** | 50-service reachability and latency radar across AI, Social, Media, Dev, and Crypto categories with custom inline vector icons and favorites.<br /><kbd>50 Probes</kbd> <kbd>Latency</kbd> <kbd>SVG</kbd> |
| **Jitter** | Warm-up calibrated 6-probe ping stability tester rendering a live Canvas sparkline with min, average, packet-loss percentage, and consecutive jitter.<br /><kbd>6 Probes</kbd> <kbd>Jitter</kbd> <kbd>Canvas 2D</kbd> |
| **Reports** | High-resolution Canvas PNG report card exporter (`toBlob` / Web Share API) with 1-tap privacy masking, searchable history, server comparison, and JSON backup.<br /><kbd>Canvas PNG</kbd> <kbd>Web Share</kbd> <kbd>JSON</kbd> |
| **Edge API** | Optional stateless `worker.js` Cloudflare Worker delivering CORS-free `ipapi.is` enrichment with 24-hour edge caching and strict upstream validation.<br /><kbd>Workers</kbd> <kbd>CORS</kbd> <kbd>Edge Cache</kbd> |

---

## Technical Deep Dives

<details>
<summary><strong>1. Scoring & Jitter Equations</strong></summary>

The heuristic VPN confidence engine (`analyze`) weights timezone drift ($\Delta	ext{tz} \ge 30	ext{ min}$), datacenter ASN classification, and proxy/Tor flags inside clamped bounds:

$$S_{	ext{vpn}} = \operatorname{clamp}\!\Big(10 + 45\,\mathbb{I}_{\Delta	ext{tz}} + 32\,\mathbb{I}_{	ext{dc}} + 25\,\mathbb{I}_{	ext{flag}},\; 8,\; 99\Big)$$

Consecutive round-trip jitter across the 6 warm-calibrated probes (`runJitter`) measures step-to-step latency variance:

$$J = rac{1}{n - 1}\sum_{k=1}^{n-1}\left|t_k - t_{k-1}ight|$$

</details>

<details>
<summary><strong>2. Anti-Poisoning Worker Pipeline</strong></summary>

`worker.js` normalizes keys under `/__nyx_cache?ip=`, falls back to `CF-Connecting-IP`, and enforces strict error bypass so upstream failures never poison the 24-hour edge cache:

```js
if (!r.ok || !d || d.error) {
  const err = (d && d.error) || 'upstream';
  return new Response(
    JSON.stringify({ error: err }),
    {
      status: r.ok ? 502 : r.status,
      headers: {
        ...cors,
        'Cache-Control': 'no-store'
      }
    }
  );
}
```

</details>

<details>
<summary><strong>3. Service Worker Routing Matrix</strong></summary>

| Traffic Class | Policy & Namespace |
| :--- | :--- |
| **App Shell** | Network-First with `nyx-netradar-v31.20` offline fallback (`index.html`, `manifest.webmanifest`) |
| **4K Icons** | Cache-First instant local delivery (`icon.svg` and all PNG/maskable assets) |
| **Probe Hosts** | Strictly untouched — zero Service Worker interception so RTT, leak, and 50-service latency data remain 100% authentic |

</details>

<details>
<summary><strong>4. Resilience & Error Blackbox</strong></summary>

- **Persistent Circuit Breaker (`CB`):** Tracks upstream enrichment failures in safe storage and automatically cools down failing endpoints to prevent repeated timeouts.
- **Global Error Blackbox (`NYX.Debug`):** Captures uncaught runtime diagnostics and exposes a built-in self-check console via a `3-tap` gesture on the `NYX` header logo.
- **Clean Probe Teardown:** Tracks every in-flight request inside `activeProbes` and cancels stale scans cleanly via `abortAllProbes()` when switching tabs or re-scanning.

</details>

---

## Repository Manifest

<details open>
<summary><strong>Core Runtime & Edge Files (5 Files)</strong></summary>

- `index.html` — 15-layer NYX NetRadar single-file application (`1,918` LOC)
- `worker.js` — Stateless 24h-cached Cloudflare Worker bridge (`42` LOC)
- `manifest.webmanifest` — PWA manifest with Radar, Access & History shortcuts
- `sw.js` — Probe-safe scoped Service Worker (`nyx-netradar-v31.20`)
- `README.md` — System architecture & engineering specification

</details>

<details>
<summary><strong>4K & Maskable Icons (6 Files)</strong></summary>

- `icon.svg` — Scalable vector master icon
- `apple-touch-icon.png` — 180×180 iOS Home Screen icon
- `icon-192.png` — 192×192 standard PWA launcher icon
- `icon-512.png` — 512×512 high-resolution PWA splash icon
- `icon-maskable-192.png` — 192×192 adaptive Android icon (80% safe zone)
- `icon-maskable-512.png` — 512×512 adaptive Android icon (80% safe zone)

</details>

---

## Deployment & Verification

- **Live Application:** [Open NYX NetRadar](https://yasinnyx.github.io/Nyx-NetRadar/)
- **Optional Worker Setup:** Deploy `worker.js` to Cloudflare Workers (optionally set `IPAPI_KEY`) and paste your endpoint inside in-app **Settings** to enable 24h edge-cached fraud scoring.

**Production Readiness Checklist**
- [x] 15-layer zero-dependency architecture with Circuit Breaker & Error Blackbox
- [x] Probe-safe Service Worker guaranteeing uncached authentic RTT & leak checks
- [x] Anti-cache-poisoning Cloudflare Edge Worker bridge (`86400s` TTL)
- [x] Bilingual FA/EN RTL/LTR UI with vector-sourced 4K & maskable icons

> [!NOTE]
> **Diagnostic Self-Check:** Tap the `NYX` header logo three times inside the app to open the live Error Blackbox and run the built-in module self-check.

> [!TIP]
> **Install on Mobile:** Open NYX NetRadar in Chrome or Safari and tap **Install App** (or the header download action) to pin the app shell to your Home Screen.

---

<div align="center">

<sub>Engineered by **Mohammad Yasin Fallah (Yasin NYX)**<br />NYX Zero-Dependency Web Systems</sub>

</div>

# Frontend Performance Testing Framework (Puppeteer)

A reusable, execution-ready frontend performance testing framework built on **Node.js + Puppeteer**. Drop in any raw **Chrome DevTools Recorder** Puppeteer script, convert it with the CLI (or via the included AI agent skill), and run multi-iteration performance tests with Core Web Vitals, CPU/Heap profiling, step timings, throttling, budgets, Chrome traces, and HTML/JSON reports.

---

## Features

- **Core Web Vitals & Navigation Timings**: Collects `LCP`, `FCP`, `CLS`, `INP`, `TTFB`, `DOMContentLoaded`, `PageLoad`, and resource transfer stats.
- **CPU, Main-Thread & Memory Profiling**: Collects `JSHeapUsedMB`, `JSHeapTotalMB`, `DOM Nodes`, `JSEventListeners`, `ScriptDuration`, `LayoutDuration`, `TaskDuration`, `Long Tasks (>50ms)`, and `Total Blocking Time (TBT)`.
- **Step-by-Step Transaction Timings**: Measures `min`, `avg`, `median`, `p95`, and `max` for every user action (`ctx.step(...)`) with automatic failure screenshots.
- **Cold & Warm Cache Modes**: Run `cold`, `warm`, or `both` (first iteration cold, subsequent iterations warm).
- **Network & CPU Throttling Presets**: `desktop`, `4g`, `fast3g`, `slow3g` via Chrome DevTools Protocol (CDP).
- **Chrome DevTools Trace Recording (`--trace`)**: Captures `iter-N.trace.json` files you can load directly in Chrome DevTools **Performance** tab for flame-chart analysis.
- **Lighthouse User Flow (`--lighthouse`)**: Generates full Lighthouse Flow reports (`reports/<run>/lighthouse/iter-N.flow.report.html`) alongside framework metrics.
- **Performance Budgets**: Configurable pass/fail thresholds in `config/perf.config.js` or per-test, exiting with code `1` for CI/CD.
- **HTML & JSON Reports**: Self-contained visual HTML report + machine-readable JSON in `reports/`.
- **Chrome Recorder Converter + Agent Skill**: Convert raw Recorder `.js` exports via CLI (`npm run convert`) or using `.agent/skills/convert-puppeteer-perf/SKILL.md`.

---

## Prerequisites & Setup

- **Node.js >= 18**
- **Google Chrome** or **Microsoft Edge** installed (auto-detected on Windows, macOS, Linux, and WSL2, or set `CHROME_PATH` in `.env`)

```bash
npm install
cp .env.example .env   # On Windows PowerShell: copy .env.example .env
```

> **WSL2 Users**: If running Node inside Ubuntu WSL2, install Chrome for Testing inside Linux so Puppeteer doesn't try to launch Windows `chrome.exe`:
> ```bash
> npx @puppeteer/browsers install chrome
> sudo env "PATH=$PATH" npx @puppeteer/browsers install chrome --install-deps
> ```

Edit `.env` to configure `BASE_URL`, `TEST_USERNAME`, `TEST_PASSWORD`, and default execution settings.

---

## Usage

### 1. Convert a Chrome DevTools Recorder Script
Export your recording from Chrome DevTools (**Recorder -> Export -> Puppeteer**), save it in `recordings/`, and run:

```bash
npm run convert -- recordings/sample-recorder.js --name my-flow
```

This creates `tests/my-flow.perf.js`.

### 2. Run a Performance Test

```bash
# Default run (uses .env / test config)
npm run test:perf -- petstore-octoperf

# Headless vs. Headed mode
npm run test:perf -- petstore-octoperf --headless true
npm run test:perf -- petstore-octoperf --headless false

# Run with Lighthouse User Flow analysis (headless or headed)
npm run test:perf -- toi-lighthouse --headless true --lighthouse
npm run test:perf -- toi-lighthouse --headless false --lighthouse

# Run a Lighthouse-enabled test WITHOUT Lighthouse (faster, skips ad/network quiet wait)
npm run test:perf -- toi-lighthouse --headless false --lighthouse false

# Custom iterations, throttling, cache mode, and Chrome DevTools trace
npm run test:perf -- petstore-octoperf --iterations 5 --profile fast3g --cache both --headless true --trace
```

### 3. Run All Tests

```bash
npm run test:all -- --profile desktop --iterations 3 --headless true
```

---

## What We Measure & What Each Metric Means

### 1. Core Web Vitals & Page Load Metrics
Collected via `PerformanceObserver` and the Navigation Timing API in `src/core/metrics.js`:

| Metric | What It Measures | Default Budget | When to Investigate |
| :--- | :--- | :--- | :--- |
| **LCP** (Largest Contentful Paint) | Time until the largest visible image, video, or text block renders. | `2500 ms` | Slow server response, unoptimized hero images, render-blocking CSS/JS. |
| **FCP** (First Contentful Paint) | Time until the browser renders the first pixel of DOM content. | `1800 ms` | Render-blocking scripts/stylesheets in `<head>`, slow font loading. |
| **CLS** (Cumulative Layout Shift) | Visual stability score measuring unexpected layout jumps. | `0.1` | Images/ads without `width`/`height`, dynamically injected banners/content. |
| **INP** (Interaction to Next Paint) | Latency from user interaction (click/tap/key) to next visual frame. | `200 ms` | Heavy JS event handlers or main-thread blocking during user actions. |
| **TTFB** (Time to First Byte) | Time from navigation start until the first byte arrives from server/CDN. | `800 ms` | Slow backend queries, missing CDN caching, cold serverless functions. |

### 2. CPU & Main-Thread Execution Metrics
Collected via CDP (`page.metrics()`) and `PerformanceObserver('longtask')`:

| Metric | What It Measures | When to Investigate |
| :--- | :--- | :--- |
| **Script Duration (ms)** | Total main-thread time spent parsing, compiling, and executing JavaScript. | Large JS bundles, heavy hydration, expensive client-side computation. |
| **Layout & Style Recalc (ms)** | Time spent calculating CSS styles and page geometry/reflows. | Forced synchronous layouts (layout thrashing), overly complex CSS selectors. |
| **Total CPU Task Duration (ms)** | Overall browser main-thread task execution time across the flow. | General UI sluggishness, especially under `fast3g` / `slow3g` CPU throttling. |
| **Long Tasks (`>50ms`) & TBT** | Count of main-thread tasks blocking >50ms, and Total Blocking Time (sum of `duration - 50ms`). | Unresponsive UI during load or clicks; split heavy JS tasks or defer non-critical work. |

### 3. Memory & DOM Metrics
Collected via CDP (`page.metrics()`):

| Metric | What It Measures | When to Investigate |
| :--- | :--- | :--- |
| **JS Heap Used / Total (MB)** | Active JavaScript memory footprint vs. total allocated V8 heap. | Steadily growing heap across warm iterations indicates a **memory leak** (e.g., detached DOM nodes, uncleaned listeners/timers). |
| **DOM Nodes** | Total active DOM elements in the page. | Values > 1,500–3,000 nodes slow down layout/style recalc; consider virtualization/pagination. |
| **JS Event Listeners** | Number of active event listeners registered in the page. | Increasing listener count across repeated navigations suggests missing cleanup on unmount. |

### 4. Step-by-Step Transaction Timings
Every `await ctx.step('Step Name', async (page) => { ... })` measures wall-clock duration from action start until completion (`min`, `avg`, `median`, `p95`, `max`).
- **Median (p50)** shows the typical user experience.
- **p95** highlights tail latency spikes (slow API calls, GC pauses, cold cache hits).
- **Failure Screenshots**: If a step throws/times out, a full-page screenshot is saved in `reports/<run>/screenshots/`.

### 5. Network & Resource Transfer
- **Resource Count** & **Total Transfer (KB)** show how many requests and bytes were downloaded. Compare **cold** vs. **warm** iterations to verify browser caching (`Cache-Control` / `ETag`) is working.

---

## When to Use Each Execution Option (Decision Guide)

| Option | Values | When to Use |
| :--- | :--- | :--- |
| **Headless Mode** | `--headless true` (default) / `--headless false` | Use `true` for accurate benchmarks and CI/CD runs. Use `false` (headed) when debugging broken selectors or visually watching a recorded flow. |
| **Cache Mode** | `cold`, `warm`, `both` (default) | Use `cold` to test first-time visitors (empty cache/cookies). Use `warm` to test repeat visitors & memory leaks. Use `both` (1st run cold, rest warm) to compare both in one report. |
| **Network & CPU Profile** | `desktop`, `4g`, `fast3g`, `slow3g` | Use `desktop` as a fast baseline. Use `fast3g` (2x CPU throttle) or `slow3g` (4x CPU throttle) to expose real-world mobile bottlenecks, large bundles, and blocking JS. |
| **Iterations** | `--iterations <N>` (default `3`) | Use `1` for quick smoke checks. Use `3–5+` for reliable `median` and `p95` numbers. |
| **DevTools Trace** | `--trace` | Enable when a metric or step is slow and you need to inspect the exact CPU flame chart, network waterfall, and frames in **Chrome DevTools -> Performance**. |
| **Lighthouse Flow** | `--lighthouse` / `--lighthouse false` | Enable to generate a full Lighthouse User Flow report (`iter-N.flow.report.html`). Pass `--lighthouse false` to skip Lighthouse on a test that enables it by default for faster runs. |

---

## Checklist: What to Consider When Converting a Script

1. **Remove Human Recording Noise**: Raw Chrome Recorder scripts often include accidental clicks, double-clicks, or `delay: 360` pauses from manual typing. Remove these so timings reflect app speed, not human hesitation.
2. **Group Into Business Steps**: Wrap logical user journeys in `ctx.step('Step Name', ...)` (e.g., `Navigate to Landing Page`, `Submit Login`, `Add Item to Cart`).
3. **Wait for True Completion**: For SPAs or async pages, wait for the destination element (`page.waitForSelector(...)`) or navigation (`page.waitForNavigation(...)`) inside the step so the step duration captures the real user-perceived load time.
4. **Parameterize Secrets & URLs**: Move base URLs and credentials into `.env` (`ctx.config.baseUrl`, `ctx.config.username`, `ctx.config.password`) instead of hardcoding them.
5. **Tune Budgets Per Flow**: Override `budgets` in the `.perf.js` file if a heavy workflow needs custom thresholds.

---

## Project Structure

```text
├── .agent/skills/convert-puppeteer-perf/SKILL.md  # AI Agent skill for Recorder -> Perf conversion
├── config/perf.config.js                          # Throttling presets & default budgets
├── recordings/                                    # Raw Chrome DevTools Recorder scripts
├── reports/                                       # Generated HTML, JSON, screenshots & traces
├── src/
│   ├── cli.js                                     # CLI entry point (convert, run, run-all)
│   ├── converter/recorderConverter.js             # Chrome Recorder -> .perf.js converter
│   └── core/
│       ├── browser.js                             # Chrome/Edge launcher, CDP throttling, cache clear
│       ├── budgets.js                             # Budget evaluation
│       ├── metrics.js                             # Web Vitals, CPU, Heap & DOM metrics collector
│       ├── reporter.js                            # HTML + JSON report generator & console summary
│       ├── runner.js                              # Multi-iteration cold/warm test runner & tracing
│       └── stats.js                               # min/avg/median/p95/max calculator
└── tests/                                         # Execution-ready *.perf.js tests
```

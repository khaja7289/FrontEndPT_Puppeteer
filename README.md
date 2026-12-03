# Frontend Performance Testing Framework (Puppeteer)

A reusable, execution-ready frontend performance testing framework built on **Node.js + Puppeteer**. Drop in any raw **Chrome DevTools Recorder** Puppeteer script, convert it with the CLI (or via the included AI agent skill), and run multi-iteration performance tests with Core Web Vitals, step timings, throttling, budgets, and HTML/JSON reports.

## Features

- **Core Web Vitals**: Collects `LCP`, `FCP`, `CLS`, `INP`, `TTFB`, `DOMContentLoaded`, `PageLoad`, and resource transfer stats.
- **Step-by-Step Transaction Timings**: Measures `min`, `avg`, `median`, `p95`, and `max` for every user action (`ctx.step(...)`) with automatic failure screenshots.
- **Cold & Warm Cache Modes**: Run `cold`, `warm`, or `both` (first run cold, subsequent runs warm).
- **Network & CPU Throttling Presets**: `desktop`, `4g`, `fast3g`, `slow3g` via Chrome DevTools Protocol (CDP).
- **Performance Budgets**: Configurable pass/fail thresholds in `config/perf.config.js` or per-test, exiting with code `1` for CI/CD.
- **HTML & JSON Reports**: Self-contained visual HTML report + machine-readable JSON in `reports/`.
- **Chrome Recorder Converter + Agent Skill**: Convert raw Recorder `.js` exports via CLI (`npm run convert`) or using `.agent/skills/convert-puppeteer-perf/SKILL.md`.

## Prerequisites

- **Node.js >= 18**
- **Google Chrome** or **Microsoft Edge** installed (auto-detected, or set `CHROME_PATH` in `.env`)

## Setup

```bash
npm install
copy .env.example .env
```

Edit `.env` to set `BASE_URL`, `TEST_USERNAME`, `TEST_PASSWORD`, and default execution options.

## Usage

### 1. Convert a Chrome DevTools Recorder Script
Export your recording from Chrome DevTools (**Recorder -> Export -> Puppeteer**), save it in `recordings/`, and run:

```bash
npm run convert -- recordings/sample-recorder.js --name my-flow
```

This creates `tests/my-flow.perf.js`.

### 2. Run a Performance Test

```bash
npm run test:perf -- sample-example-com
```

With CLI overrides:

```bash
npm run test:perf -- my-flow --iterations 5 --profile fast3g --cache both --headless true
```

### 3. Run All Tests

```bash
npm run test:all -- --profile desktop --iterations 3
```

## Project Structure

```text
├── .agent/skills/convert-puppeteer-perf/SKILL.md  # AI Agent skill for Recorder -> Perf conversion
├── config/perf.config.js                          # Throttling presets & default budgets
├── recordings/                                    # Raw Chrome DevTools Recorder scripts
├── reports/                                       # Generated HTML, JSON reports & failure screenshots
├── src/
│   ├── cli.js                                     # CLI entry point (convert, run, run-all)
│   ├── converter/recorderConverter.js             # Chrome Recorder -> .perf.js converter
│   └── core/
│       ├── browser.js                             # Chrome/Edge launcher, CDP throttling, cache clear
│       ├── budgets.js                             # Budget evaluation
│       ├── metrics.js                             # Web Vitals PerformanceObserver & nav timings
│       ├── reporter.js                            # HTML + JSON report generator & console summary
│       ├── runner.js                              # Multi-iteration cold/warm test runner
│       └── stats.js                               # min/avg/median/p95/max calculator
└── tests/                                         # Execution-ready *.perf.js tests
```

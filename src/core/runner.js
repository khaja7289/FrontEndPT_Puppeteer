const path = require('path');
const fs = require('fs');
const { getConfig } = require('../../config/perf.config');
const { launchBrowser, applyThrottling, clearBrowserState } = require('./browser');
const { installWebVitalsObserver, collectPageMetrics } = require('./metrics');
const { computeStats } = require('./stats');
const { evaluateBudgets } = require('./budgets');
const { saveReports, printConsoleSummary } = require('./reporter');

function resolveCacheSchedule(iterations, cacheMode) {
  const schedule = [];
  for (let i = 0; i < iterations; i++) {
    if (cacheMode === 'cold') {
      schedule.push('cold');
    } else if (cacheMode === 'warm') {
      schedule.push('warm');
    } else {
      // 'both': first iteration is cold, subsequent iterations are warm
      schedule.push(i === 0 ? 'cold' : 'warm');
    }
  }
  return schedule;
}

async function runPerfTest(testModule, cliOverrides = {}) {
  const testName = testModule.name || 'unnamed-perf-test';
  const config = getConfig({
    ...testModule.config,
    ...cliOverrides,
    budgets: {
      ...(testModule.budgets || {}),
      ...(cliOverrides.budgets || {}),
    },
  });

  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const reportDir = path.resolve(process.cwd(), 'reports', `${timestamp}_${testName}`);
  const screenshotDir = path.join(reportDir, 'screenshots');
  const traceDir = path.join(reportDir, 'traces');
  const lighthouseDir = path.join(reportDir, 'lighthouse');

  const schedule = resolveCacheSchedule(config.iterations, config.cacheMode);
  const iterationResults = [];

  const browser = await launchBrowser(config);

  try {
    // Reuse a single incognito/default context when running warm iterations
    let page = await browser.newPage();
    page.setDefaultTimeout(config.timeoutMs);
    await installWebVitalsObserver(page);
    await applyThrottling(page, config.networkProfile);

    for (let i = 0; i < schedule.length; i++) {
      const cacheType = schedule[i];
      const iterNum = i + 1;
      console.log(`[${testName}] Running iteration ${iterNum}/${schedule.length} (${cacheType} cache)...`);

      if (cacheType === 'cold') {
        await clearBrowserState(page);
      }

      let tracePath = null;
      if (config.trace) {
        fs.mkdirSync(traceDir, { recursive: true });
        tracePath = path.join(traceDir, `iter-${iterNum}.trace.json`);
        await page.tracing.start({ path: tracePath, screenshots: true });
      }

      let lhFlow = null;
      let lighthouseReportPath = null;
      if (config.lighthouse) {
        const lhApi = await import('lighthouse');
        lhFlow = await lhApi.startFlow(page, {
          name: `${testName} (iter ${iterNum})`,
          config: lhApi.desktopConfig,
          flags: { screenEmulation: { disabled: true } },
        });
      }

      const steps = [];
      let iterError = null;
      const iterStart = performance.now();

      const ctx = {
        page,
        config,
        iteration: iterNum,
        cacheType,
        lhFlow,
        step: async (stepName, fn, stepOptions = {}) => {
          const start = performance.now();
          let status = 'passed';
          let errorMsg = null;
          const lhMode = stepOptions.lh; // 'navigation' | 'timespan' | undefined
          try {
            if (lhFlow && lhMode === 'navigation') {
              await lhFlow.startNavigation({ name: stepName });
            } else if (lhFlow && lhMode === 'timespan') {
              await lhFlow.startTimespan({ name: stepName });
            }
            await fn(page, ctx);
          } catch (err) {
            status = 'failed';
            errorMsg = err.message;
            fs.mkdirSync(screenshotDir, { recursive: true });
            const shotPath = path.join(
              screenshotDir,
              `iter-${iterNum}-${stepName.replace(/[^a-z0-9]/gi, '_')}.png`
            );
            await page.screenshot({ path: shotPath, fullPage: true }).catch(() => {});
            throw err;
          } finally {
            if (lhFlow && lhMode === 'navigation') {
              await lhFlow.endNavigation().catch(() => {});
            } else if (lhFlow && lhMode === 'timespan') {
              await lhFlow.endTimespan().catch(() => {});
            }
            const duration = Number((performance.now() - start).toFixed(2));
            steps.push({ name: stepName, duration, status, error: errorMsg });
          }
        },
      };

      try {
        await testModule.run(ctx);
      } catch (err) {
        iterError = err.message;
        console.error(`[${testName}] Iteration ${iterNum} failed: ${err.message}`);
      } finally {
        if (config.trace) {
          await page.tracing.stop().catch(() => {});
        }
        if (lhFlow) {
          try {
            const lhHtml = await lhFlow.generateReport();
            fs.mkdirSync(lighthouseDir, { recursive: true });
            lighthouseReportPath = path.join(lighthouseDir, `iter-${iterNum}.flow.report.html`);
            fs.writeFileSync(lighthouseReportPath, lhHtml, 'utf8');
            console.log(`[${testName}] Lighthouse report saved: ${lighthouseReportPath}`);
          } catch (lhErr) {
            console.error(`[${testName}] Failed to generate Lighthouse report: ${lhErr.message}`);
          }
        }
      }

      const totalDuration = Number((performance.now() - iterStart).toFixed(2));
      const pageMetrics = await collectPageMetrics(page).catch(() => null);

      iterationResults.push({
        iteration: iterNum,
        cacheType,
        totalDuration,
        steps,
        pageMetrics,
        tracePath,
        lighthouseReportPath,
        error: iterError,
      });

      // Reset to about:blank between iterations so observers re-init cleanly on next navigation
      if (i < schedule.length - 1) {
        await page.goto('about:blank');
      }
    }
  } finally {
    await browser.close();
  }

  // Aggregate summary metrics across iterations
  const summaryMetrics = {
    lcp: computeStats(iterationResults.map((r) => r.pageMetrics?.lcp)),
    fcp: computeStats(iterationResults.map((r) => r.pageMetrics?.fcp)),
    cls: computeStats(iterationResults.map((r) => r.pageMetrics?.cls)),
    ttfb: computeStats(iterationResults.map((r) => r.pageMetrics?.ttfb)),
    inp: computeStats(iterationResults.map((r) => r.pageMetrics?.inp)),
    tbt: computeStats(iterationResults.map((r) => r.pageMetrics?.tbt)),
    longTaskCount: computeStats(iterationResults.map((r) => r.pageMetrics?.longTaskCount)),
    jsHeapUsedMB: computeStats(iterationResults.map((r) => r.pageMetrics?.jsHeapUsedMB)),
    jsHeapTotalMB: computeStats(iterationResults.map((r) => r.pageMetrics?.jsHeapTotalMB)),
    domNodes: computeStats(iterationResults.map((r) => r.pageMetrics?.domNodes)),
    scriptDurationMs: computeStats(iterationResults.map((r) => r.pageMetrics?.scriptDurationMs)),
    layoutDurationMs: computeStats(iterationResults.map((r) => r.pageMetrics?.layoutDurationMs)),
    taskDurationMs: computeStats(iterationResults.map((r) => r.pageMetrics?.taskDurationMs)),
    totalDuration: computeStats(iterationResults.map((r) => r.totalDuration)),
  };

  // Aggregate step timings by step name
  const stepMap = new Map();
  for (const it of iterationResults) {
    for (const s of it.steps) {
      if (!stepMap.has(s.name)) {
        stepMap.set(s.name, { durations: [], failures: 0 });
      }
      const entry = stepMap.get(s.name);
      entry.durations.push(s.duration);
      if (s.status === 'failed') entry.failures += 1;
    }
  }

  const stepStats = Array.from(stepMap.entries()).map(([name, data]) => ({
    name,
    duration: computeStats(data.durations),
    failures: data.failures,
  }));

  const budgetResult = evaluateBudgets(summaryMetrics, stepStats, config.budgets);

  const report = {
    testName,
    timestamp: new Date().toISOString(),
    config: {
      baseUrl: config.baseUrl,
      iterations: config.iterations,
      cacheMode: config.cacheMode,
      networkProfileName: config.networkProfileName,
      networkProfile: config.networkProfile,
      budgets: config.budgets,
    },
    summaryMetrics,
    stepStats,
    budgetResult,
    iterations: iterationResults,
  };

  const paths = saveReports(report, reportDir);
  printConsoleSummary(report, paths);

  return report;
}

module.exports = { runPerfTest };

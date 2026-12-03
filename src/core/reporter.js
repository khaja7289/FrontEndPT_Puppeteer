const fs = require('fs');
const path = require('path');

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function fmt(val, unit = 'ms') {
  if (val === null || val === undefined) return 'N/A';
  return unit ? `${val} ${unit}` : `${val}`;
}

function generateHtmlReport(report) {
  const {
    testName,
    timestamp,
    config,
    summaryMetrics,
    stepStats,
    budgetResult,
    iterations,
  } = report;

  const statusBadge = budgetResult.allPassed
    ? '<span class="badge pass">PASSED</span>'
    : '<span class="badge fail">FAILED BUDGET</span>';

  const vitalCards = [
    { label: 'LCP (Median)', val: fmt(summaryMetrics.lcp?.median), budget: fmt(config.budgets.lcp) },
    { label: 'FCP (Median)', val: fmt(summaryMetrics.fcp?.median), budget: fmt(config.budgets.fcp) },
    { label: 'CLS (Median)', val: fmt(summaryMetrics.cls?.median, ''), budget: fmt(config.budgets.cls, '') },
    { label: 'TTFB (Median)', val: fmt(summaryMetrics.ttfb?.median), budget: fmt(config.budgets.ttfb) },
    { label: 'INP (Median)', val: fmt(summaryMetrics.inp?.median), budget: fmt(config.budgets.inp) },
    { label: 'Total Flow (Median)', val: fmt(summaryMetrics.totalDuration?.median), budget: fmt(config.budgets.totalDuration) },
  ]
    .map(
      (c) => `
      <div class="card">
        <div class="card-label">${escapeHtml(c.label)}</div>
        <div class="card-value">${escapeHtml(c.val)}</div>
        <div class="card-sub">Budget: ${escapeHtml(c.budget)}</div>
      </div>`
    )
    .join('');

  const cpuMemoryCards = [
    { label: 'JS Heap Used (Median)', val: fmt(summaryMetrics.jsHeapUsedMB?.median, 'MB'), sub: `Total: ${fmt(summaryMetrics.jsHeapTotalMB?.median, 'MB')}` },
    { label: 'DOM Nodes (Median)', val: fmt(summaryMetrics.domNodes?.median, ''), sub: 'Active DOM elements' },
    { label: 'Script Duration (Median)', val: fmt(summaryMetrics.scriptDurationMs?.median), sub: 'Main-thread JS execution' },
    { label: 'Total CPU Task Time', val: fmt(summaryMetrics.taskDurationMs?.median), sub: `Layout: ${fmt(summaryMetrics.layoutDurationMs?.median)}` },
    { label: 'Total Blocking Time', val: fmt(summaryMetrics.tbt?.median), sub: `Long Tasks (>50ms): ${fmt(summaryMetrics.longTaskCount?.median, '')}` },
  ]
    .map(
      (c) => `
      <div class="card">
        <div class="card-label">${escapeHtml(c.label)}</div>
        <div class="card-value">${escapeHtml(c.val)}</div>
        <div class="card-sub">${escapeHtml(c.sub)}</div>
      </div>`
    )
    .join('');

  const stepRows = stepStats
    .map(
      (s) => `
      <tr>
        <td><strong>${escapeHtml(s.name)}</strong></td>
        <td>${fmt(s.duration.min)}</td>
        <td>${fmt(s.duration.avg)}</td>
        <td>${fmt(s.duration.median)}</td>
        <td>${fmt(s.duration.p95)}</td>
        <td>${fmt(s.duration.max)}</td>
        <td>${s.failures > 0 ? `<span class="badge fail">${s.failures} fail</span>` : '<span class="badge pass">OK</span>'}</td>
      </tr>`
    )
    .join('');

  const budgetRows = budgetResult.checks
    .map(
      (b) => `
      <tr>
        <td>${escapeHtml(b.metric)}</td>
        <td>${fmt(b.actual, b.unit)}</td>
        <td>${fmt(b.budget, b.unit)}</td>
        <td>${b.passed ? '<span class="badge pass">PASS</span>' : `<span class="badge fail">FAIL (+${b.diff}${b.unit})</span>`}</td>
      </tr>`
    )
    .join('');

  const iterationRows = iterations
    .map(
      (it) => `
      <tr>
        <td>#${it.iteration}</td>
        <td><span class="tag">${escapeHtml(it.cacheType)}</span></td>
        <td>${fmt(it.totalDuration)}</td>
        <td>${fmt(it.pageMetrics?.lcp)}</td>
        <td>${fmt(it.pageMetrics?.fcp)}</td>
        <td>${fmt(it.pageMetrics?.cls, '')}</td>
        <td>${fmt(it.pageMetrics?.ttfb)}</td>
        <td>${it.pageMetrics?.resourceCount ?? 'N/A'} (${it.pageMetrics?.totalTransferKB ?? 0} KB)</td>
        <td>${fmt(it.pageMetrics?.jsHeapUsedMB, 'MB')}</td>
        <td>${fmt(it.pageMetrics?.scriptDurationMs)}</td>
        <td>${it.error ? `<span class="badge fail">Error</span>` : '<span class="badge pass">OK</span>'}</td>
      </tr>`
    )
    .join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Perf Report - ${escapeHtml(testName)}</title>
  <style>
    :root { --bg: #0f172a; --panel: #1e293b; --border: #334155; --text: #f1f5f9; --muted: #94a3b8; --pass: #10b981; --fail: #ef4444; --accent: #38bdf8; }
    * { box-sizing: border-box; }
    body { margin: 0; font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif; background: var(--bg); color: var(--text); padding: 24px; line-height: 1.5; }
    .container { max-width: 1180px; margin: 0 auto; }
    header { display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--border); padding-bottom: 16px; margin-bottom: 24px; flex-wrap: wrap; gap: 12px; }
    h1 { margin: 0; font-size: 1.5rem; }
    .meta { color: var(--muted); font-size: 0.9rem; margin-top: 4px; }
    .badge { padding: 4px 10px; border-radius: 999px; font-size: 0.78rem; font-weight: 700; display: inline-block; }
    .badge.pass { background: rgba(16, 185, 129, 0.16); color: var(--pass); border: 1px solid rgba(16, 185, 129, 0.4); }
    .badge.fail { background: rgba(239, 68, 68, 0.16); color: var(--fail); border: 1px solid rgba(239, 68, 68, 0.4); }
    .tag { background: rgba(56, 189, 248, 0.15); color: var(--accent); padding: 2px 8px; border-radius: 6px; font-size: 0.78rem; text-transform: uppercase; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(175px, 1fr)); gap: 14px; margin-bottom: 28px; }
    .card { background: var(--panel); border: 1px solid var(--border); border-radius: 10px; padding: 16px; }
    .card-label { font-size: 0.8rem; color: var(--muted); text-transform: uppercase; letter-spacing: 0.04em; }
    .card-value { font-size: 1.55rem; font-weight: 700; margin: 6px 0; color: var(--accent); }
    .card-sub { font-size: 0.8rem; color: var(--muted); }
    section { background: var(--panel); border: 1px solid var(--border); border-radius: 10px; padding: 18px; margin-bottom: 22px; overflow-x: auto; }
    h2 { margin: 0 0 14px 0; font-size: 1.1rem; }
    table { width: 100%; border-collapse: collapse; font-size: 0.9rem; }
    th, td { text-align: left; padding: 10px 12px; border-bottom: 1px solid var(--border); }
    th { color: var(--muted); font-weight: 600; font-size: 0.8rem; text-transform: uppercase; }
    tr:last-child td { border-bottom: none; }
  </style>
</head>
<body>
  <div class="container">
    <header>
      <div>
        <h1>Frontend Performance Report: ${escapeHtml(testName)}</h1>
        <div class="meta">
          Run: ${escapeHtml(timestamp)} &bull;
          Profile: ${escapeHtml(config.networkProfile?.label || config.networkProfileName)} &bull;
          Cache Mode: ${escapeHtml(config.cacheMode)} &bull;
          Iterations: ${iterations.length}
        </div>
      </div>
      <div>${statusBadge}</div>
    </header>

    <div class="grid">${vitalCards}</div>

    <h2 style="margin-bottom: 12px;">CPU, Main-Thread &amp; Memory (Median)</h2>
    <div class="grid">${cpuMemoryCards}</div>

    <section>
      <h2>Step-by-Step Transaction Timings</h2>
      <table>
        <thead>
          <tr><th>Step</th><th>Min</th><th>Avg</th><th>Median</th><th>p95</th><th>Max</th><th>Status</th></tr>
        </thead>
        <tbody>${stepRows}</tbody>
      </table>
    </section>

    <section>
      <h2>Performance Budgets</h2>
      <table>
        <thead>
          <tr><th>Metric</th><th>Actual</th><th>Budget</th><th>Result</th></tr>
        </thead>
        <tbody>${budgetRows}</tbody>
      </table>
    </section>

    <section>
      <h2>Iteration Breakdown</h2>
      <table>
        <thead>
          <tr><th>Run</th><th>Cache</th><th>Total</th><th>LCP</th><th>FCP</th><th>CLS</th><th>TTFB</th><th>Network</th><th>JS Heap</th><th>Script CPU</th><th>Status</th></tr>
        </thead>
        <tbody>${iterationRows}</tbody>
      </table>
    </section>
  </div>
</body>
</html>`;
}

function saveReports(report, outputDir) {
  fs.mkdirSync(outputDir, { recursive: true });

  const jsonPath = path.join(outputDir, 'report.json');
  const htmlPath = path.join(outputDir, 'report.html');

  fs.writeFileSync(jsonPath, JSON.stringify(report, null, 2), 'utf8');
  fs.writeFileSync(htmlPath, generateHtmlReport(report), 'utf8');

  return { jsonPath, htmlPath };
}

function printConsoleSummary(report, paths) {
  console.log('\n============================================================');
  console.log(` TEST: ${report.testName}`);
  console.log(` PROFILE: ${report.config.networkProfile?.label} | CACHE: ${report.config.cacheMode}`);
  console.log('============================================================');
  console.log(' Core Web Vitals (Median):');
  console.log(`   LCP:  ${fmt(report.summaryMetrics.lcp?.median)} (budget: ${fmt(report.config.budgets.lcp)})`);
  console.log(`   FCP:  ${fmt(report.summaryMetrics.fcp?.median)} (budget: ${fmt(report.config.budgets.fcp)})`);
  console.log(`   CLS:  ${fmt(report.summaryMetrics.cls?.median, '')} (budget: ${fmt(report.config.budgets.cls, '')})`);
  console.log(`   TTFB: ${fmt(report.summaryMetrics.ttfb?.median)} (budget: ${fmt(report.config.budgets.ttfb)})`);
  console.log(`   INP:  ${fmt(report.summaryMetrics.inp?.median)} (budget: ${fmt(report.config.budgets.inp)})`);
  console.log('\n CPU & Memory (Median):');
  console.log(`   JS Heap Used: ${fmt(report.summaryMetrics.jsHeapUsedMB?.median, 'MB')} (Total: ${fmt(report.summaryMetrics.jsHeapTotalMB?.median, 'MB')})`);
  console.log(`   DOM Nodes:    ${fmt(report.summaryMetrics.domNodes?.median, '')}`);
  console.log(`   Script CPU:   ${fmt(report.summaryMetrics.scriptDurationMs?.median)} | Total Task: ${fmt(report.summaryMetrics.taskDurationMs?.median)}`);
  console.log(`   TBT:          ${fmt(report.summaryMetrics.tbt?.median)} | Long Tasks: ${fmt(report.summaryMetrics.longTaskCount?.median, '')}`);
  console.log('\n Step Timings (Median / p95):');
  for (const s of report.stepStats) {
    console.log(`   - ${s.name}: ${fmt(s.duration.median)} / ${fmt(s.duration.p95)}`);
  }
  console.log(`\n Budget Result: ${report.budgetResult.allPassed ? 'PASSED' : 'FAILED'}`);
  console.log(` HTML Report:   ${paths.htmlPath}`);
  console.log(` JSON Report:   ${paths.jsonPath}`);
  console.log('============================================================\n');
}

module.exports = {
  generateHtmlReport,
  saveReports,
  printConsoleSummary,
};

/**
 * Script injected before page load to observe Core Web Vitals (LCP, FCP, CLS, INP)
 * and Navigation Timing metrics in real time.
 */
const WEB_VITALS_INIT_SCRIPT = () => {
  window.__PERF_VITALS__ = {
    lcp: null,
    fcp: null,
    cls: 0,
    inp: 0,
    tbt: 0,
    longTaskCount: 0,
    interactions: [],
  };

  try {
    // Largest Contentful Paint
    new PerformanceObserver((list) => {
      const entries = list.getEntries();
      const last = entries[entries.length - 1];
      if (last) {
        window.__PERF_VITALS__.lcp = Math.round(last.startTime);
      }
    }).observe({ type: 'largest-contentful-paint', buffered: true });

    // First Contentful Paint
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (entry.name === 'first-contentful-paint') {
          window.__PERF_VITALS__.fcp = Math.round(entry.startTime);
        }
      }
    }).observe({ type: 'paint', buffered: true });

    // Cumulative Layout Shift
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (!entry.hadRecentInput) {
          window.__PERF_VITALS__.cls = Number(
            (window.__PERF_VITALS__.cls + entry.value).toFixed(4)
          );
        }
      }
    }).observe({ type: 'layout-shift', buffered: true });

    // Interaction to Next Paint (max interaction duration approximation)
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (entry.interactionId) {
          const dur = Math.round(entry.duration);
          window.__PERF_VITALS__.interactions.push(dur);
          if (dur > window.__PERF_VITALS__.inp) {
            window.__PERF_VITALS__.inp = dur;
          }
        }
      }
    }).observe({ type: 'event', durationThreshold: 16, buffered: true });

    // Long Tasks (>50ms) & Total Blocking Time (TBT)
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        window.__PERF_VITALS__.longTaskCount += 1;
        const blocking = Math.max(0, entry.duration - 50);
        window.__PERF_VITALS__.tbt = Math.round(
          window.__PERF_VITALS__.tbt + blocking
        );
      }
    }).observe({ type: 'longtask', buffered: true });
  } catch {
    // Some browsers or restricted contexts may not support all observer types
  }
};

async function installWebVitalsObserver(page) {
  await page.evaluateOnNewDocument(WEB_VITALS_INIT_SCRIPT);
}

async function collectPageMetrics(page) {
  const [domAndVitals, cdpMetrics] = await Promise.all([
    page.evaluate(() => {
      const vitals = window.__PERF_VITALS__ || {};
      const nav = performance.getEntriesByType('navigation')[0];
      const resources = performance.getEntriesByType('resource') || [];

      const ttfb = nav ? Math.round(nav.responseStart - nav.requestStart) : null;
      const domContentLoaded = nav
        ? Math.round(nav.domContentLoadedEventEnd - nav.startTime)
        : null;
      const pageLoad = nav ? Math.round(nav.loadEventEnd - nav.startTime) : null;

      let totalTransferBytes = 0;
      for (const r of resources) {
        totalTransferBytes += r.transferSize || 0;
      }

      return {
        lcp: vitals.lcp ?? null,
        fcp: vitals.fcp ?? null,
        cls: vitals.cls ?? 0,
        inp: vitals.inp ?? 0,
        tbt: vitals.tbt ?? 0,
        longTaskCount: vitals.longTaskCount ?? 0,
        ttfb,
        domContentLoaded,
        pageLoad,
        resourceCount: resources.length,
        totalTransferKB: Number((totalTransferBytes / 1024).toFixed(1)),
        url: window.location.href,
      };
    }),
    page.metrics().catch(() => ({})),
  ]);

  const bytesToMB = (b) =>
    typeof b === 'number' ? Number((b / (1024 * 1024)).toFixed(2)) : null;
  const secToMs = (s) =>
    typeof s === 'number' ? Number((s * 1000).toFixed(2)) : null;

  return {
    ...domAndVitals,
    jsHeapUsedMB: bytesToMB(cdpMetrics.JSHeapUsedSize),
    jsHeapTotalMB: bytesToMB(cdpMetrics.JSHeapTotalSize),
    domNodes: cdpMetrics.Nodes ?? null,
    jsEventListeners: cdpMetrics.JSEventListeners ?? null,
    scriptDurationMs: secToMs(cdpMetrics.ScriptDuration),
    layoutDurationMs: secToMs(cdpMetrics.LayoutDuration),
    recalcStyleDurationMs: secToMs(cdpMetrics.RecalcStyleDuration),
    taskDurationMs: secToMs(cdpMetrics.TaskDuration),
  };
}

module.exports = {
  installWebVitalsObserver,
  collectPageMetrics,
};

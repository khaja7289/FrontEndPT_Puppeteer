function evaluateBudgets(summaryMetrics, stepStats, budgets) {
  const checks = [];

  const addCheck = (metric, actual, budget, unit = 'ms') => {
    if (actual === null || actual === undefined || budget === undefined) return;
    const passed = actual <= budget;
    checks.push({
      metric,
      actual,
      budget,
      unit,
      passed,
      diff: Number((actual - budget).toFixed(2)),
    });
  };

  addCheck('LCP (median)', summaryMetrics.lcp?.median, budgets.lcp, 'ms');
  addCheck('FCP (median)', summaryMetrics.fcp?.median, budgets.fcp, 'ms');
  addCheck('CLS (median)', summaryMetrics.cls?.median, budgets.cls, '');
  addCheck('TTFB (median)', summaryMetrics.ttfb?.median, budgets.ttfb, 'ms');
  addCheck('INP (median)', summaryMetrics.inp?.median, budgets.inp, 'ms');
  addCheck('Total Flow Duration (median)', summaryMetrics.totalDuration?.median, budgets.totalDuration, 'ms');

  if (budgets.stepMaxDuration !== undefined) {
    for (const step of stepStats) {
      addCheck(
        `Step "${step.name}" (p95)`,
        step.duration.p95,
        budgets.stepMaxDuration,
        'ms'
      );
    }
  }

  const allPassed = checks.every((c) => c.passed);
  return { allPassed, checks };
}

module.exports = {
  evaluateBudgets,
};

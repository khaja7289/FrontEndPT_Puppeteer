function computeStats(values) {
  const valid = values.filter((v) => typeof v === 'number' && !Number.isNaN(v));
  if (valid.length === 0) {
    return { min: null, avg: null, median: null, p95: null, max: null, count: 0 };
  }

  const sorted = [...valid].sort((a, b) => a - b);
  const sum = sorted.reduce((acc, v) => acc + v, 0);
  const mid = Math.floor(sorted.length / 2);
  const median =
    sorted.length % 2 !== 0
      ? sorted[mid]
      : (sorted[mid - 1] + sorted[mid]) / 2;

  const p95Index = Math.min(
    sorted.length - 1,
    Math.ceil(0.95 * sorted.length) - 1
  );

  return {
    min: Number(sorted[0].toFixed(2)),
    avg: Number((sum / sorted.length).toFixed(2)),
    median: Number(median.toFixed(2)),
    p95: Number(sorted[p95Index].toFixed(2)),
    max: Number(sorted[sorted.length - 1].toFixed(2)),
    count: sorted.length,
  };
}

module.exports = { computeStats };

require('dotenv').config();

const NETWORK_PROFILES = {
  desktop: {
    label: 'Desktop (No Throttling)',
    offline: false,
    downloadThroughput: -1,
    uploadThroughput: -1,
    latency: 0,
    cpuThrottleRate: 1,
  },
  '4g': {
    label: '4G LTE (9 Mbps / 60ms RTT)',
    offline: false,
    downloadThroughput: (9 * 1024 * 1024) / 8,
    uploadThroughput: (1.5 * 1024 * 1024) / 8,
    latency: 60,
    cpuThrottleRate: 1,
  },
  fast3g: {
    label: 'Fast 3G (1.6 Mbps / 150ms RTT / 2x CPU)',
    offline: false,
    downloadThroughput: (1.6 * 1024 * 1024) / 8,
    uploadThroughput: (750 * 1024) / 8,
    latency: 150,
    cpuThrottleRate: 2,
  },
  slow3g: {
    label: 'Slow 3G (500 Kbps / 400ms RTT / 4x CPU)',
    offline: false,
    downloadThroughput: (500 * 1024) / 8,
    uploadThroughput: (500 * 1024) / 8,
    latency: 400,
    cpuThrottleRate: 4,
  },
};

const DEFAULT_BUDGETS = {
  lcp: 2500,           // Largest Contentful Paint (ms)
  fcp: 1800,           // First Contentful Paint (ms)
  cls: 0.1,            // Cumulative Layout Shift (score)
  ttfb: 800,           // Time to First Byte (ms)
  inp: 200,            // Interaction to Next Paint (ms)
  totalDuration: 15000,// Total flow duration (ms)
  stepMaxDuration: 5000, // Max single step duration (ms)
};

function getConfig(overrides = {}) {
  const profileName = overrides.networkProfile || process.env.NETWORK_PROFILE || 'desktop';
  const networkProfile = NETWORK_PROFILES[profileName] || NETWORK_PROFILES.desktop;

  return {
    baseUrl: process.env.BASE_URL || 'https://example.com',
    username: process.env.TEST_USERNAME || '',
    password: process.env.TEST_PASSWORD || '',
    headless: overrides.headless !== undefined
      ? overrides.headless
      : process.env.HEADLESS !== 'false',
    iterations: Number(overrides.iterations || process.env.ITERATIONS || 3),
    cacheMode: overrides.cacheMode || process.env.CACHE_MODE || 'both', // 'cold' | 'warm' | 'both'
    networkProfileName: profileName,
    networkProfile,
    timeoutMs: Number(overrides.timeoutMs || process.env.TIMEOUT_MS || 30000),
    trace: overrides.trace !== undefined ? overrides.trace : process.env.TRACE === 'true',
    lighthouse: overrides.lighthouse !== undefined ? overrides.lighthouse : process.env.LIGHTHOUSE === 'true',
    chromePath: process.env.CHROME_PATH || process.env.PUPPETEER_EXECUTABLE_PATH || '',
    budgets: {
      ...DEFAULT_BUDGETS,
      ...(overrides.budgets || {}),
    },
  };
}

module.exports = {
  NETWORK_PROFILES,
  DEFAULT_BUDGETS,
  getConfig,
};

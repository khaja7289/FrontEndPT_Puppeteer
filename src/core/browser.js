const fs = require('fs');
const os = require('os');
const path = require('path');
const puppeteer = require('puppeteer-core');

const CANDIDATE_PATHS = [
  // Windows
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  // macOS
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
  // Linux
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
  // WSL2 -> Windows Chrome/Edge fallback
  '/mnt/c/Program Files/Google/Chrome/Application/chrome.exe',
  '/mnt/c/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  '/mnt/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
];

function findPuppeteerCachedChrome() {
  const roots = [
    path.join(process.cwd(), 'chrome'),
    path.join(os.homedir(), '.cache', 'puppeteer', 'chrome'),
  ];
  for (const cacheDir of roots) {
    if (!fs.existsSync(cacheDir)) continue;
    const versions = fs.readdirSync(cacheDir).sort().reverse();
    for (const ver of versions) {
      const linux64Bin = path.join(cacheDir, ver, 'chrome-linux64', 'chrome');
      if (fs.existsSync(linux64Bin)) return linux64Bin;
      const linuxSimpleBin = path.join(cacheDir, ver, 'chrome');
      if (fs.existsSync(linuxSimpleBin)) return linuxSimpleBin;
      const winBin = path.join(cacheDir, ver, 'chrome-win64', 'chrome.exe');
      if (fs.existsSync(winBin)) return winBin;
    }
  }
  return null;
}

function findBrowserExecutable(configuredPath) {
  if (configuredPath && fs.existsSync(configuredPath)) {
    return configuredPath;
  }
  const cached = findPuppeteerCachedChrome();
  if (cached) return cached;
  for (const candidate of CANDIDATE_PATHS) {
    if (fs.existsSync(candidate)) {
      return candidate;
    }
  }
  throw new Error(
    'Could not find Chrome or Edge executable. Set CHROME_PATH in your .env file.'
  );
}

async function launchBrowser(config) {
  const executablePath = findBrowserExecutable(config.chromePath);
  console.log(`Launching browser: ${executablePath}`);
  return puppeteer.launch({
    executablePath,
    headless: config.headless ? 'new' : false,
    defaultViewport: { width: 1366, height: 768 },
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--disable-gpu',
    ],
  });
}

async function applyThrottling(page, networkProfile) {
  const client = await page.createCDPSession();

  if (networkProfile && networkProfile.downloadThroughput !== -1) {
    await client.send('Network.enable');
    await client.send('Network.emulateNetworkConditions', {
      offline: networkProfile.offline,
      downloadThroughput: networkProfile.downloadThroughput,
      uploadThroughput: networkProfile.uploadThroughput,
      latency: networkProfile.latency,
    });
  }

  if (networkProfile && networkProfile.cpuThrottleRate > 1) {
    await client.send('Emulation.setCPUThrottlingRate', {
      rate: networkProfile.cpuThrottleRate,
    });
  }

  return client;
}

async function clearBrowserState(page) {
  const client = await page.createCDPSession();
  await client.send('Network.clearBrowserCache');
  await client.send('Network.clearBrowserCookies');
  await client.detach();
}

module.exports = {
  findBrowserExecutable,
  launchBrowser,
  applyThrottling,
  clearBrowserState,
};

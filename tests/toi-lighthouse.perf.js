const puppeteer = require('puppeteer-core');

/**
 * Execution-ready performance + Lighthouse User Flow test
 * Converted from Chrome DevTools Recorder (Puppeteer + Lighthouse export).
 *
 * Note: Skips `chrome://new-tab-page/` and Google Search (which use dynamic IDs
 * and anti-bot gates) and navigates directly to the target page so both Web Vitals
 * and Lighthouse User Flow stay attached to the same page.
 *
 * Run:
 *   npm run test:perf -- toi-lighthouse --iterations 1 --lighthouse --headless true
 */
module.exports = {
  name: 'toi-lighthouse',

  config: {
    iterations: 1,
    cacheMode: 'cold',
    networkProfile: 'desktop',
    lighthouse: true,
    timeoutMs: 30000,
  },

  budgets: {
    lcp: 4000,
    fcp: 2500,
    cls: 0.25,
    ttfb: 1500,
    totalDuration: 30000,
  },

  async run(ctx) {
    const targetUrl =
      'https://timesofindia.indiatimes.com/entertainment/telugu/movie-details/hello-prema/movieshow/134893214.cms';

    await ctx.step(
      'Navigate to Movie Details Page',
      async (page) => {
        await page.setViewport({ width: 1366, height: 599 });
        await page.goto(targetUrl, { waitUntil: 'domcontentloaded' });
      },
      { lh: 'navigation' }
    );

    await ctx.step(
      'Interact with Movie Media Gallery',
      async (page) => {
        await puppeteer.Locator.race([
          page.locator('div.BmumH > div:nth-of-type(2) img'),
          page.locator('::-p-xpath(//*[@id="toi-moviereview-container-134893214"]/div[2]/div/div[4]/div[9]/div/div[1]/div[2]/div[1]/div/img)'),
        ])
          .setTimeout(ctx.config.timeoutMs)
          .click();
      },
      { lh: 'timespan' }
    );

    await ctx.step(
      'Navigate to Movie Reviews',
      async (page) => {
        await Promise.all([
          page.waitForNavigation({ waitUntil: 'domcontentloaded' }),
          puppeteer.Locator.race([
            page.locator('div.fAm1E nav > ul > li:nth-of-type(4) > a'),
            page.locator('::-p-text(movie reviews)'),
          ])
            .setTimeout(ctx.config.timeoutMs)
            .click(),
        ]);
      },
      { lh: 'navigation' }
    );
  },
};

const puppeteer = require('puppeteer-core');

/**
 * Sample execution-ready performance test.
 * Run with: npm run test:perf -- sample-example-com
 */
module.exports = {
  name: 'sample-example-com',

  config: {
    iterations: 2,
    cacheMode: 'both',
    networkProfile: 'desktop',
  },

  budgets: {
    lcp: 2500,
    fcp: 1800,
    cls: 0.1,
    ttfb: 800,
    totalDuration: 10000,
  },

  async run(ctx) {
    await ctx.step('Navigate to Home Page', async (page) => {
      await page.goto(`${ctx.config.baseUrl}/`, { waitUntil: 'networkidle2' });
    });

    await ctx.step('Click More Information Link', async (page) => {
      await Promise.all([
        page.waitForNavigation({ waitUntil: 'domcontentloaded' }),
        puppeteer.Locator.race([
          page.locator('::-p-aria(More information...)'),
          page.locator('a'),
        ])
          .setTimeout(ctx.config.timeoutMs)
          .click(),
      ]);
    });
  },
};

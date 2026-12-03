const puppeteer = require('puppeteer-core');

/**
 * Execution-ready performance test converted from Chrome DevTools Recorder
 * Target: JPetStore Demo (https://petstore.octoperf.com/)
 *
 * Run:
 *   npm run test:perf -- petstore-octoperf
 *   npm run test:perf -- petstore-octoperf --iterations 3 --profile fast3g --cache both
 */
module.exports = {
  name: 'petstore-octoperf',

  config: {
    iterations: 3,
    cacheMode: 'both',
    networkProfile: 'desktop',
  },

  budgets: {
    lcp: 2500,
    fcp: 1800,
    cls: 0.1,
    ttfb: 800,
    inp: 200,
    totalDuration: 15000,
    stepMaxDuration: 5000,
  },

  async run(ctx) {
    const baseUrl =
      ctx.config.baseUrl && ctx.config.baseUrl !== 'https://example.com'
        ? ctx.config.baseUrl
        : 'https://petstore.octoperf.com';
    const username =
      ctx.config.username && ctx.config.username !== 'demo@example.com'
        ? ctx.config.username
        : 'j2ee';
    const password =
      ctx.config.password && ctx.config.password !== 'changeme'
        ? ctx.config.password
        : 'j2ee';

    await ctx.step('Navigate to Landing Page', async (page) => {
      await page.setViewport({ width: 1366, height: 633 });
      await page.goto(`${baseUrl}/`, { waitUntil: 'domcontentloaded' });
    });

    await ctx.step('Enter the Store', async (page) => {
      await Promise.all([
        page.waitForNavigation({ waitUntil: 'domcontentloaded' }),
        puppeteer.Locator.race([
          page.locator('::-p-aria(Enter the Store)'),
          page.locator('::-p-text(Enter the Store)'),
          page.locator('a[href*="Catalog.action"]'),
        ])
          .setTimeout(ctx.config.timeoutMs)
          .click(),
      ]);
    });

    await ctx.step('Open Sign In Page', async (page) => {
      await Promise.all([
        page.waitForNavigation({ waitUntil: 'domcontentloaded' }),
        puppeteer.Locator.race([
          page.locator('::-p-aria(Sign In)'),
          page.locator('#MenuContent a:nth-of-type(2)'),
          page.locator('::-p-text(Sign In)'),
        ])
          .setTimeout(ctx.config.timeoutMs)
          .click(),
      ]);
    });

    await ctx.step('Submit Login Credentials', async (page) => {
      await puppeteer.Locator.race([
        page.locator("#Catalog input[name='username']"),
        page.locator("#Content input[type='text']"),
      ])
        .setTimeout(ctx.config.timeoutMs)
        .fill(username);

      await puppeteer.Locator.race([
        page.locator("#Catalog input[name='password']"),
        page.locator("input[type='password']"),
      ])
        .setTimeout(ctx.config.timeoutMs)
        .fill(password);

      await Promise.all([
        page.waitForNavigation({ waitUntil: 'domcontentloaded' }),
        puppeteer.Locator.race([
          page.locator('::-p-aria(Login)'),
          page.locator("#Catalog input[name='signon']"),
          page.locator('#Content form > input'),
        ])
          .setTimeout(ctx.config.timeoutMs)
          .click(),
      ]);
    });

    await ctx.step('Browse Fish Category', async (page) => {
      await Promise.all([
        page.waitForNavigation({ waitUntil: 'domcontentloaded' }),
        puppeteer.Locator.race([
          page.locator('#QuickLinks > a:nth-of-type(1) > img'),
          page.locator('::-p-xpath(//*[@id="QuickLinks"]/a[1]/img)'),
        ])
          .setTimeout(ctx.config.timeoutMs)
          .click(),
      ]);
    });

    await ctx.step('Select Product FI-FW-01', async (page) => {
      await Promise.all([
        page.waitForNavigation({ waitUntil: 'domcontentloaded' }),
        puppeteer.Locator.race([
          page.locator('::-p-text(FI-FW-01)'),
          page.locator('tr:nth-of-type(4) a'),
        ])
          .setTimeout(ctx.config.timeoutMs)
          .click(),
      ]);
    });

    await ctx.step('Add Item to Cart', async (page) => {
      await Promise.all([
        page.waitForNavigation({ waitUntil: 'domcontentloaded' }),
        puppeteer.Locator.race([
          page.locator('tr:nth-of-type(2) > td:nth-of-type(5) > a'),
          page.locator('::-p-xpath(//*[@id="Catalog"]/table/tbody/tr[2]/td[5]/a)'),
        ])
          .setTimeout(ctx.config.timeoutMs)
          .click(),
      ]);
      await page.waitForSelector('#Cart', { timeout: ctx.config.timeoutMs });
    });
  },
};

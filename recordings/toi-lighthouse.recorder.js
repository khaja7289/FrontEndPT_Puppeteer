import fs from 'fs';
import { Locator, launch } from 'puppeteer'; // v25.0.0 or later

const browser = await launch();
const page = await browser.newPage();
const timeout = 5000;
page.setDefaultTimeout(timeout);

const lhApi = await import('lighthouse'); // v10.0.0 or later
const flags = {
    screenEmulation: {
        disabled: true
    }
}
const config = lhApi.desktopConfig;
const lhFlow = await lhApi.startFlow(page, {name: 'dummy', config, flags});
{
    const targetPage = page;
    await targetPage.setViewport({
        width: 1366,
        height: 599
    })
}
await lhFlow.startNavigation();
{
    const targetPage = page;
    await targetPage.goto('chrome://new-tab-page/');
}
await lhFlow.endNavigation();
await lhFlow.startTimespan();
{
    const targetPage = page;
    await Locator.race([
        targetPage.locator('::-p-aria(Ask Google)'),
        targetPage.locator('ntp-app >>>> #searchbox >>>> #input >>>> #input'),
        targetPage.locator(':scope >>> #searchbox >>>> :scope >>> #input >>>> :scope >>> #input')
    ])
        .setTimeout(timeout)
        .click({
          offset: {
            x: 103.5,
            y: 34,
          },
        });
}
{
    const targetPage = page;
    await Locator.race([
        targetPage.locator('ntp-app >>>> #searchbox >>>> #matches >>>> #match-2 >>>> #primaryText > span'),
        targetPage.locator(':scope >>> #match-2 >>>> :scope >>> #primaryText > span'),
        targetPage.locator('::-p-text(hello hello)')
    ])
        .setTimeout(timeout)
        .click({
          offset: {
            x: 45.5,
            y: 7.5,
          },
        });
}
await lhFlow.endTimespan();
await lhFlow.startNavigation();
{
    const targetPage = page;
    await targetPage.goto('https://www.google.com/search?q=hello+hello&oq=&gs_lcrp=EgZjaHJvbWUqCQgCECMYJxjqAjIJCAAQIxgnGOoCMgkIARAjGCcY6gIyCQgCECMYJxjqAjIJCAMQIxgnGOoCMhIIBBAjGCcY6gIY8AUYngYYogcyEggFECMYJxjqAhjwBRieBhiiBzISCAYQIxgnGOoCGPAFGJ4GGKIHMhIIBxAjGCcY6gIY8AUYngYYogfSAQwxMTc1NTg4ajBqMTWoAgiwAgHxBfRFtXqjKY0E&sourceid=chrome&source=chrome.rb&ie=UTF-8');
}
await lhFlow.endNavigation();
await lhFlow.startNavigation();
{
    const targetPage = page;
    const promises = [];
    const startWaitingForEvents = () => {
        promises.push(targetPage.waitForNavigation());
    }
    await Locator.race([
        targetPage.locator('div.rZj61 div:nth-of-type(5) span'),
        targetPage.locator('::-p-xpath(//*[@id=\\"_dpMZa8KXI_museMP9_zesA4_81\\"]/div[1]/div/div[1]/div/div[1]/div[5]/a/div/span)'),
        targetPage.locator(':scope >>> div.rZj61 div:nth-of-type(5) span'),
        targetPage.locator('::-p-text(Images)')
    ])
        .setTimeout(timeout)
        .on('action', () => startWaitingForEvents())
        .click({
          offset: {
            x: 22.40625,
            y: 10,
          },
        });
    await Promise.all(promises);
}
await lhFlow.endNavigation();
await lhFlow.startTimespan();
{
    const targetPage = page;
    await Locator.race([
        targetPage.locator('::-p-aria(Hello Prema Movie: Showtimes, Review, Songs, Trailer, Posters, News & Videos | eTimes[role=\\"image\\"])'),
        targetPage.locator('#dimg_eZMZa8jZNafgseMPjoa-yA8_141'),
        targetPage.locator('::-p-xpath(//*[@id=\\"dimg_eZMZa8jZNafgseMPjoa-yA8_141\\"])'),
        targetPage.locator(':scope >>> #dimg_eZMZa8jZNafgseMPjoa-yA8_141')
    ])
        .setTimeout(timeout)
        .click({
          offset: {
            x: 130.8125,
            y: 88.1875,
          },
        });
}
{
    const targetPage = page;
    await Locator.race([
        targetPage.locator('div.HV5Yde > div > div:nth-of-type(2) div.u1UfGe div'),
        targetPage.locator('::-p-xpath(//*[@id=\\"ow20\\"]/c-wiz/div/div/div[3]/div[1]/div/div[1]/a[2]/div)'),
        targetPage.locator(':scope >>> div.HV5Yde > div > div:nth-of-type(2) div.u1UfGe div')
    ])
        .setTimeout(timeout)
        .click({
          offset: {
            x: 25.203125,
            y: 6.0625,
          },
        });
}
{
    const target = await browser.waitForTarget(t => t.url() === 'https://timesofindia.indiatimes.com/entertainment/telugu/movie-details/hello-prema/movieshow/134893214.cms', { timeout });
    const targetPage = await target.page();
    targetPage.setDefaultTimeout(timeout);
    await Locator.race([
        targetPage.locator('div.BmumH > div:nth-of-type(2) img'),
        targetPage.locator('::-p-xpath(//*[@id=\\"toi-moviereview-container-134893214\\"]/div[2]/div/div[4]/div[9]/div/div[1]/div[2]/div[1]/div/img)'),
        targetPage.locator(':scope >>> div.BmumH > div:nth-of-type(2) img')
    ])
        .setTimeout(timeout)
        .click({
          offset: {
            x: 72.2249755859375,
            y: 76.32968139648438,
          },
        });
}
await lhFlow.endTimespan();
await lhFlow.startNavigation();
{
    const target = await browser.waitForTarget(t => t.url() === 'https://timesofindia.indiatimes.com/entertainment/telugu/movie-details/hello-prema/movieshow/134893214.cms', { timeout });
    const targetPage = await target.page();
    targetPage.setDefaultTimeout(timeout);
    const promises = [];
    const startWaitingForEvents = () => {
        promises.push(targetPage.waitForNavigation());
    }
    await Locator.race([
        targetPage.locator('div.fAm1E nav > ul > li:nth-of-type(4) > a'),
        targetPage.locator('::-p-xpath(//*[@id=\\"app\\"]/div/div[2]/div[2]/div[2]/div/div[1]/div/div[2]/nav/ul/li[4]/a)'),
        targetPage.locator(':scope >>> div.fAm1E nav > ul > li:nth-of-type(4) > a'),
        targetPage.locator('::-p-text(movie reviews)')
    ])
        .setTimeout(timeout)
        .on('action', () => startWaitingForEvents())
        .click({
          offset: {
            x: 47.671875,
            y: 16,
          },
        });
    await Promise.all(promises);
}
await lhFlow.endNavigation();
const lhFlowReport = await lhFlow.generateReport();
fs.writeFileSync(import.meta.dirname + '/flow.report.html', lhFlowReport)

await browser.close();

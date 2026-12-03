import { Locator, launch } from 'puppeteer'; // v25.0.0 or later

const browser = await launch();
const page = await browser.newPage();
const timeout = 5000;
page.setDefaultTimeout(timeout);

{
    const targetPage = page;
    await targetPage.setViewport({
        width: 1366,
        height: 633
    })
}
{
    const targetPage = page;
    await targetPage.goto('https://petstore.octoperf.com/');
}
{
    const targetPage = page;
    await Locator.race([
        targetPage.locator('p:nth-of-type(1)'),
        targetPage.locator('::-p-xpath(//*[@id=\\"Content\\"]/p[1])'),
        targetPage.locator(':scope >>> p:nth-of-type(1)')
    ])
        .setTimeout(timeout)
        .click({
          offset: {
            x: 46.796875,
            y: 10.375,
          },
        });
}
{
    const targetPage = page;
    const promises = [];
    const startWaitingForEvents = () => {
        promises.push(targetPage.waitForNavigation());
    }
    await Locator.race([
        targetPage.locator('::-p-aria(Enter the Store)'),
        targetPage.locator('a'),
        targetPage.locator('::-p-xpath(//*[@id=\\"Content\\"]/p[1]/a)'),
        targetPage.locator(':scope >>> a'),
        targetPage.locator('::-p-text(Enter the Store)')
    ])
        .setTimeout(timeout)
        .on('action', () => startWaitingForEvents())
        .click({
          offset: {
            x: 32.96875,
            y: 5.546875,
          },
        });
    await Promise.all(promises);
}
{
    const targetPage = page;
    const promises = [];
    const startWaitingForEvents = () => {
        promises.push(targetPage.waitForNavigation());
    }
    await Locator.race([
        targetPage.locator('::-p-aria(Sign In)'),
        targetPage.locator('#Menu a:nth-of-type(2)'),
        targetPage.locator('::-p-xpath(//*[@id=\\"MenuContent\\"]/a[2])'),
        targetPage.locator(':scope >>> #Menu a:nth-of-type(2)'),
        targetPage.locator('::-p-text(Sign In)')
    ])
        .setTimeout(timeout)
        .on('action', () => startWaitingForEvents())
        .click({
          offset: {
            x: 27.375,
            y: 14,
          },
        });
    await Promise.all(promises);
}
{
    const targetPage = page;
    const promises = [];
    const startWaitingForEvents = () => {
        promises.push(targetPage.waitForNavigation());
    }
    await Locator.race([
        targetPage.locator('::-p-aria(Login)'),
        targetPage.locator('#Content form > input'),
        targetPage.locator('::-p-xpath(//*[@id=\\"Catalog\\"]/form/input)'),
        targetPage.locator(':scope >>> #Content form > input'),
        targetPage.locator('::-p-text(Login)')
    ])
        .setTimeout(timeout)
        .on('action', () => startWaitingForEvents())
        .click({
          offset: {
            x: 22.4375,
            y: 11.21875,
          },
        });
    await Promise.all(promises);
}
{
    const targetPage = page;
    await Locator.race([
        targetPage.locator('p:nth-of-type(2)'),
        targetPage.locator('::-p-xpath(//*[@id=\\"Catalog\\"]/form/p[2])'),
        targetPage.locator(':scope >>> p:nth-of-type(2)'),
        targetPage.locator('::-p-text(Username:j2ee)')
    ])
        .setTimeout(timeout)
        .click({
          delay: 360.09999999403954,
          offset: {
            x: 516.390625,
            y: 42.53125,
          },
        });
}
{
    const targetPage = page;
    await Locator.race([
        targetPage.locator("input[type='password']"),
        targetPage.locator('::-p-xpath(//*[@id=\\"Catalog\\"]/form/p[2]/input[2])'),
        targetPage.locator(":scope >>> input[type='password']")
    ])
        .setTimeout(timeout)
        .fill('j2ee');
}
{
    const targetPage = page;
    const promises = [];
    const startWaitingForEvents = () => {
        promises.push(targetPage.waitForNavigation());
    }
    await Locator.race([
        targetPage.locator('::-p-aria(Login)'),
        targetPage.locator('#Content form > input'),
        targetPage.locator('::-p-xpath(//*[@id=\\"Catalog\\"]/form/input)'),
        targetPage.locator(':scope >>> #Content form > input'),
        targetPage.locator('::-p-text(Login)')
    ])
        .setTimeout(timeout)
        .on('action', () => startWaitingForEvents())
        .click({
          offset: {
            x: 24.4375,
            y: 6.59375,
          },
        });
    await Promise.all(promises);
}
{
    const targetPage = page;
    await Locator.race([
        targetPage.locator("#Content input[type='text']"),
        targetPage.locator('::-p-xpath(//*[@id=\\"Catalog\\"]/form/p[2]/input[1])'),
        targetPage.locator(":scope >>> #Content input[type='text']")
    ])
        .setTimeout(timeout)
        .click({
          delay: 359.80000001192093,
          offset: {
            x: 9.59375,
            y: 14.703125,
          },
        });
}
{
    const targetPage = page;
    await Locator.race([
        targetPage.locator("input[type='password']"),
        targetPage.locator('::-p-xpath(//*[@id=\\"Catalog\\"]/form/p[2]/input[2])'),
        targetPage.locator(":scope >>> input[type='password']")
    ])
        .setTimeout(timeout)
        .click({
          count: 2,
          offset: {
            x: 527.390625,
            y: 47.53125,
          },
        });
}
{
    const targetPage = page;
    await Locator.race([
        targetPage.locator("input[type='password']"),
        targetPage.locator('::-p-xpath(//*[@id=\\"Catalog\\"]/form/p[2]/input[2])'),
        targetPage.locator(":scope >>> input[type='password']")
    ])
        .setTimeout(timeout)
        .fill('j2ee');
}
{
    const targetPage = page;
    const promises = [];
    const startWaitingForEvents = () => {
        promises.push(targetPage.waitForNavigation());
    }
    await Locator.race([
        targetPage.locator('::-p-aria(Login)'),
        targetPage.locator('#Content form > input'),
        targetPage.locator('::-p-xpath(//*[@id=\\"Catalog\\"]/form/input)'),
        targetPage.locator(':scope >>> #Content form > input'),
        targetPage.locator('::-p-text(Login)')
    ])
        .setTimeout(timeout)
        .on('action', () => startWaitingForEvents())
        .click({
          offset: {
            x: 17.4375,
            y: 4.59375,
          },
        });
    await Promise.all(promises);
}
{
    const targetPage = page;
    const promises = [];
    const startWaitingForEvents = () => {
        promises.push(targetPage.waitForNavigation());
    }
    await Locator.race([
        targetPage.locator('::-p-aria(Sign In)'),
        targetPage.locator('#Menu a:nth-of-type(2)'),
        targetPage.locator('::-p-xpath(//*[@id=\\"MenuContent\\"]/a[2])'),
        targetPage.locator(':scope >>> #Menu a:nth-of-type(2)'),
        targetPage.locator('::-p-text(Sign In)')
    ])
        .setTimeout(timeout)
        .on('action', () => startWaitingForEvents())
        .click({
          offset: {
            x: 14.375,
            y: 8,
          },
        });
    await Promise.all(promises);
}
{
    const targetPage = page;
    const promises = [];
    const startWaitingForEvents = () => {
        promises.push(targetPage.waitForNavigation());
    }
    await Locator.race([
        targetPage.locator('#QuickLinks > a:nth-of-type(1) > img'),
        targetPage.locator('::-p-xpath(//*[@id=\\"QuickLinks\\"]/a[1]/img)'),
        targetPage.locator(':scope >>> #QuickLinks > a:nth-of-type(1) > img')
    ])
        .setTimeout(timeout)
        .on('action', () => startWaitingForEvents())
        .click({
          offset: {
            x: 12.53125,
            y: 9.21875,
          },
        });
    await Promise.all(promises);
}
{
    const targetPage = page;
    const promises = [];
    const startWaitingForEvents = () => {
        promises.push(targetPage.waitForNavigation());
    }
    await Locator.race([
        targetPage.locator('::-p-aria(FI-FW-01[role=\\"link\\"])'),
        targetPage.locator('tr:nth-of-type(4) a'),
        targetPage.locator('::-p-xpath(//*[@id=\\"Catalog\\"]/table/tbody/tr[4]/td[1]/a)'),
        targetPage.locator(':scope >>> tr:nth-of-type(4) a'),
        targetPage.locator('::-p-text(FI-FW-01)')
    ])
        .setTimeout(timeout)
        .on('action', () => startWaitingForEvents())
        .click({
          offset: {
            x: 9.21875,
            y: 10.65625,
          },
        });
    await Promise.all(promises);
}
{
    const targetPage = page;
    const promises = [];
    const startWaitingForEvents = () => {
        promises.push(targetPage.waitForNavigation());
    }
    await Locator.race([
        targetPage.locator('tr:nth-of-type(2) > td:nth-of-type(5) > a'),
        targetPage.locator('::-p-xpath(//*[@id=\\"Catalog\\"]/table/tbody/tr[2]/td[5]/a)'),
        targetPage.locator(':scope >>> tr:nth-of-type(2) > td:nth-of-type(5) > a')
    ])
        .setTimeout(timeout)
        .on('action', () => startWaitingForEvents())
        .click({
          offset: {
            x: 29.0625,
            y: 2.25,
          },
        });
    await Promise.all(promises);
}

await browser.close();

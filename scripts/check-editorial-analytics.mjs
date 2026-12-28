
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { chromium } from 'playwright-core';

const origin = 'https://gachaversehub.com';
const mime = { '.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.txt':'text/plain', '.webp':'image/webp' };
const browser = await chromium.launch({ ...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE } : { channel: process.env.BETA_BROWSER_CHANNEL || 'chrome' }) });
try {
  for (const [locale, home] of [['pt-BR','/'],['en','/en/'],['es','/es/']]) {
    for (const [preference, width] of [['declined', 390], ['accepted', 390], ['declined', 1440], ['accepted', 1440]]) {
      const context = await browser.newContext({ viewport: { width, height: 900 } });
      let tagRequests = 0;
      try {
        await context.addInitScript(value => localStorage.setItem('gachaverse:analytics:v1', value), preference);
        await context.route('**/*', async route => {
          const url = new URL(route.request().url());
          if (url.origin !== origin) {
            if (url.hostname === 'www.googletagmanager.com') tagRequests++;
            return route.abort();
          }
          const file = join('out', decodeURIComponent(url.pathname), url.pathname.endsWith('/') ? 'index.html' : '');
          try { return await route.fulfill({ body: await readFile(file), contentType: mime[extname(file)] }); }
          catch { return route.fulfill({ status:404 }); }
        });
        const page = await context.newPage();
        await page.goto(origin + home + '?utm_source=editorial&utm_medium=test&utm_campaign=meta_center&private=exclude', { referer: 'https://example.org/private?q=exclude' });
        await page.locator('.editorial-card--lead h3 a').waitFor();
        // Exercise delegated tracking while keeping the events available in the same document.
        await page.evaluate(() => window.addEventListener('click', event => {
          if (event.target instanceof Element && event.target.closest('[data-editorial-card]')) event.preventDefault();
        }, true));
        const selector = 'iframe[src="/medicao.html"]';
        if (preference === 'accepted') {
          await page.waitForFunction(sel => document.querySelector(sel)?.contentWindow?.dataLayer?.length > 4, selector);
        } else {
          assert.equal(await page.locator(selector).count(), 0);
        }
        // Dispatch click events so Next's client link does not replace the current document in this fixture.
        await page.evaluate(() => {
          for (const variant of ['lead', 'compact']) {
            const link = document.querySelector('[data-editorial-card="' + variant + '"]');
            link.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
          }
        });
        if (preference === 'declined') {
          assert.equal(await page.locator(selector).count(), 0);
          assert.equal(tagRequests, 0);
        } else {
          await page.evaluate(() => window.dispatchEvent(new Event('blur')));
          const measurement = await page.locator(selector).evaluate(iframe => {
            const commands = iframe.contentWindow.dataLayer.map(args => Array.from(args));
            return {
              views: commands.filter(args => args[0] === 'event' && args[1] === 'page_view').map(args => args[2]),
              engagement: commands.find(args => args[1] === 'user_engagement')?.[2],
              context: commands.find(args => args[0] === 'set' && args[1]?.page_location)?.[1],
              config: commands.find(args => args[0] === 'config')?.[2],
            };
          });
          assert.equal(measurement.views.length, 1);
          assert.equal(measurement.views[0].page_referrer, 'https://example.org/');
          assert.equal(measurement.views[0].page_location, origin + home + '?utm_source=editorial&utm_medium=test&utm_campaign=meta_center');
          assert.ok(measurement.engagement.engagement_time_msec > 0);
          for (const key of ['page_location', 'page_referrer', 'page_title']) {
            assert.equal(measurement.engagement[key], measurement.views[0][key]);
            assert.equal(measurement.context[key], measurement.views[0][key]);
            assert.equal(measurement.config[key], undefined);
          }
          await page.evaluate(path => history.pushState({}, '', path), locale === 'pt-BR' ? '/noticias/' : locale === 'en' ? '/en/news/' : '/es/noticias/');
          await page.waitForFunction(sel => document.querySelector(sel)?.contentWindow?.dataLayer?.filter(args => args[1] === 'page_view').length === 2, selector);
          const nextView = await page.locator(selector).evaluate(iframe => iframe.contentWindow.dataLayer.filter(args => args[1] === 'page_view')[1][2]);
          assert.equal(nextView.page_referrer, origin + home);
          assert.equal(new URL(nextView.page_location).search, '');
          const metaPath = { 'pt-BR': '/ferramentas/build-lab/', en: '/en/meta-center/', es: '/es/centro-meta/' }[locale];
          await page.clock.install();
          await page.goto(origin + metaPath + '?utm_source=editorial&utm_medium=test&utm_campaign=meta_center');
          await page.waitForFunction(sel => document.querySelector(sel)?.contentWindow?.dataLayer?.some(args => args[1] === 'page_view'), selector);
          for (const seconds of [15, 30, 60]) {
            await page.evaluate(() => window.dispatchEvent(new Event('focus')));
            await page.clock.fastForward(seconds * 1000);
            await page.evaluate(() => {
              window.dispatchEvent(new Event('blur'));
              window.dispatchEvent(new Event('blur'));
            });
          }
          const metaEvents = await page.locator(selector).evaluate(iframe => iframe.contentWindow.dataLayer
            .map(args => Array.from(args)).filter(args => args[0] === 'event'));
          assert.deepEqual(metaEvents.filter(args => args[1] === 'page_view').map(args => args[2].page_location),
            [origin + metaPath + '?utm_source=editorial&utm_medium=test&utm_campaign=meta_center']);
          const durations = metaEvents.filter(args => args[1] === 'user_engagement').map(args => args[2].engagement_time_msec);
          assert.equal(durations.length, 3);
          for (const [index, seconds] of [15, 30, 60].entries()) {
            assert.ok(durations[index] >= seconds * 1000 && durations[index] < seconds * 1000 + 2000);
          }
          await page.goto(origin + home);
          await page.waitForFunction(sel => document.querySelector(sel)?.contentWindow?.dataLayer?.length > 4, selector);
          await page.evaluate(() => {
            for (const variant of ['lead', 'compact']) document.querySelector('[data-editorial-card=' + variant + ']').dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
          });
          const events = await page.locator(selector).evaluate(iframe => iframe.contentWindow.dataLayer
            .map(args => Array.from(args)).filter(args => args[0] === 'event' && /^editorial_/.test(args[1])));
          assert.deepEqual(events.map(([, event, data]) => [event, data.card_variant, data.locale]), [
            ['editorial_headline_click', 'lead', locale],
            ['editorial_card_click', 'compact', locale],
          ]);
          await page.evaluate(() => {
            localStorage.setItem('gachaverse:analytics:v1', 'declined');
            window.dispatchEvent(new StorageEvent('storage', { key:'gachaverse:analytics:v1' }));
          });
          await page.locator(selector).waitFor({ state:'detached' });
          // Reauthorization starts a new measurement context after cookie removal.
          await page.evaluate(() => {
            localStorage.setItem('gachaverse:analytics:v1', 'accepted');
            window.dispatchEvent(new StorageEvent('storage', { key:'gachaverse:analytics:v1' }));
          });
          await page.waitForFunction(sel => document.querySelector(sel)?.contentWindow?.dataLayer?.some(args => args[0] === 'config'), selector);
          const reaccepted = await page.locator(selector).evaluate(iframe => iframe.contentWindow.dataLayer
            .filter(args => args[0] === 'event' && args[1] === 'page_view'));
          assert.equal(reaccepted.length, 1, 'Reauthorization on the same path must send the first page_view of the new context');
        }
        console.log(locale + ' GA4 local com ' + preference + ' a ' + width + 'px: OK');
      } finally { await context.close(); }
    }
  }
} finally { await browser.close(); }


import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { chromium } from 'playwright-core';

const origin = 'https://gachaversehub.com';
const mime = { '.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.txt':'text/plain', '.webp':'image/webp' };
const browser = await chromium.launch({ channel: process.env.BETA_BROWSER_CHANNEL || 'chrome' });
try {
  for (const [locale, home] of [['pt-BR','/'],['en','/en/'],['es','/es/']]) {
    for (const preference of ['declined','accepted']) {
      const context = await browser.newContext();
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
        await page.goto(origin + home);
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
        }
        console.log(locale + ' GA4 local com ' + preference + ': OK');
      } finally { await context.close(); }
    }
  }
} finally { await browser.close(); }

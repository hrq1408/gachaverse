import assert from 'node:assert/strict';
import { mkdir, readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { chromium } from 'playwright-core';

const origin = 'https://gachaversehub.com';
const baseline = process.argv.includes('--baseline');
const root = process.env.EDITORIAL_EXPORT_DIR || 'out';
const shots = process.env.EDITORIAL_SCREENSHOTS;
const locales = [
  ['pt-BR', '/', '/noticias/'],
  ['en', '/en/', '/en/news/'],
  ['es', '/es/', '/es/noticias/'],
];
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css',
  '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.png': 'image/png', '.txt': 'text/plain' };
const destination = shots && join(shots, baseline ? 'antes' : 'depois');
if (destination) await mkdir(destination, { recursive: true });
const browser = await chromium.launch({ channel: process.env.BETA_BROWSER_CHANNEL || 'chrome' });
try {
  const hrefs = new Set();
  for (const theme of ['light', 'dark']) {
    const context = await browser.newContext({ colorScheme: theme, reducedMotion: 'reduce' });
    try {
      await context.addInitScript(value => {
        localStorage.setItem('gachaverse-theme', value);
        localStorage.setItem('gachaverse:analytics:v1', 'declined');
      }, theme);
      await context.route('**/*', async route => {
        const url = new URL(route.request().url());
        if (url.origin !== origin) return route.abort();
        const path = decodeURIComponent(url.pathname);
        const file = join(root, path + (path.endsWith('/') ? 'index.html' : ''));
        try { return await route.fulfill({ body: await readFile(file), contentType: mime[extname(file)] }); }
        catch { return route.fulfill({ status: 404 }); }
      });
      const page = await context.newPage();
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      page.on('response', response => {
        if (response.status() >= 400 && /\.(js|css|webp)$/.test(new URL(response.url()).pathname)) errors.push(response.url());
      });
      for (const width of [390, 768, 1280, 1440]) {
        await page.setViewportSize({ width, height: 960 });
        for (const [locale, home, news] of locales) {
          for (const [name, path] of [['home', home], ['noticias', news]]) {
            assert.equal((await page.goto(origin + path)).status(), 200);
            assert.equal(await page.locator('html').getAttribute('lang'), locale);
            assert.equal(await page.locator('html').getAttribute('data-theme') ?? 'light', theme);
            assert.equal(await page.locator('main h1').count(), 1);
            const nav = page.locator('.site-header nav');
            assert.equal(await nav.locator('a[href="' + news + '"]').count(), 1);
            if (!baseline) {
              assert.equal(await nav.locator('a').count(), 7);
              assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), path + ' ' + width);
              assert.equal(await page.locator('[data-editorial-showcase] article').count(), 3);
              const cards = page.locator('[data-editorial-showcase] article, [data-editorial-feed] article');
              const editorialLinks = await cards.locator('h3 a').evaluateAll(links => links.map(a => a.pathname));
              assert.equal(editorialLinks.length, new Set(editorialLinks).size);
              assert(await cards.evaluateAll(items => items.every(item => item.dataset.kind === 'news')));
              for (const link of editorialLinks) hrefs.add(link);
              for (const link of await nav.locator('a').evaluateAll(links => links.map(a => a.pathname))) hrefs.add(link);
            }
            const images = page.locator(baseline ? 'main img' : '[data-editorial-showcase] img');
            await images.evaluateAll(async list => {
              for (const image of list.slice(0, 3)) {
                image.loading = 'eager';
                await image.decode();
              }
            });
            if (!baseline && width === 390 && name === 'home') {
              const lead = page.locator('[data-editorial-showcase] .editorial-card--lead img');
              assert.equal(await lead.getAttribute('fetchpriority'), 'high', path);
              assert(await lead.evaluate(image => new URL(image.currentSrc).pathname.startsWith('/images/editorial-responsive/')), path);
            }
            await page.evaluate(() => document.fonts.ready);
            if (destination) await page.screenshot({ path: join(destination, locale + '-' + name + '-' + theme + '-' + width + '.png') });
          }
        }
      }
      if (!baseline) {
        await page.goto(origin + '/');
        await page.locator('.site-header nav a[href="/noticias/"]').click();
        await page.waitForURL(origin + '/noticias/');
        await page.locator('.header-tools button.theme-toggle').click();
        const nextTheme = theme === 'dark' ? 'light' : 'dark';
        await page.waitForFunction(value => document.documentElement.dataset.theme === value, nextTheme);
        assert.deepEqual(errors, []);
      }
    } finally { await context.close(); }
  }
  for (const path of hrefs) await readFile(join(root, decodeURIComponent(path), 'index.html'));
  console.log((baseline ? 'Antes' : 'Depois') + ': 48 telas, ' + hrefs.size + ' destinos de navegação e artigos.');
} finally { await browser.close(); }

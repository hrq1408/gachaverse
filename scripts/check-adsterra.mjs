import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';
import { chromium } from 'playwright-core';

const portal = 'https://gachaverse.pages.dev';
const tracker = 'https://gachaverse-tracker.pages.dev';
const article = '/artigos/honkai-star-rail-reliquias/';
const disabled = process.argv.includes('--disabled');
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.txt': 'text/plain', '.json': 'application/json' };
const mock = [
  '(async () => { let parentBlocked=false, storageBlocked=false;',
  'try { void parent.document.title; } catch { parentBlocked=true; }',
  'try { await indexedDB.databases(); } catch { storageBlocked=true; }',
  'const result=document.createElement("output");',
  'result.textContent=JSON.stringify({parentBlocked,storageBlocked,popup:window.open("about:blank")===null,width:atOptions.width});',
  'document.body.append(result);',
  'try { top.location.href="https://example.invalid/redirect"; } catch {}',
  'const blocked=document.createElement("script"); blocked.src="https://example.invalid/blocked.js"; document.body.append(blocked); })();',
].join('\n');
const browser = await chromium.launch({
  ...(process.env.PLAYWRIGHT_BROWSERS_PATH ? {} : { channel: 'chrome' }),
  headless: true, args: ['--host-resolver-rules=MAP * ~NOTFOUND', '--no-proxy-server'],
});
const frames = 'iframe[sandbox="allow-scripts"][src^="data:text/html"]';

async function scenario({ width = 1440, eligible = true, gpc = false, legacy = false } = {}) {
  const context = await browser.newContext({ viewport: { width, height: 900 } });
  const requests = [];
  await context.route('**/*', async route => {
    const url = new URL(route.request().url());
    if (url.hostname === 'bauval.org') {
      requests.push(url.pathname);
      if (process.env.ADSTERRA_TEST_DEBUG) console.log('Publicidade simulada', url.pathname);
      return route.fulfill({ contentType: 'text/javascript', body: mock });
    }
    if (url.origin !== portal && url.origin !== tracker) {
      requests.push(url.href);
      if (process.env.ADSTERRA_TEST_DEBUG) console.log('Bloqueado', url.href);
      return route.abort();
    }
    if (url.pathname === '/_publicidade/elegibilidade') return route.fulfill({ json: { eligible } });
    const path = url.pathname.endsWith('/') ? url.pathname + 'index.html' : url.pathname;
    const segment = path.match(/^(.*\/__next\.![^.]+)\.(.+)\.txt$/);
    try {
      const dir = url.origin === tracker ? 'tracker-out' : (process.env.ADSTERRA_EXPORT_DIR ?? 'out');
      const csp = url.origin === tracker
        ? (await readFile('tracker-out/_headers','utf8')).match(/Content-Security-Policy:\s*(.*)/i)?.[1]
        : undefined;
      return await route.fulfill({
        body: await readFile(dir + path).catch(error => {
          if (!segment || error.code !== 'ENOENT') throw error;
          return readFile(dir + segment[1] + '/' + segment[2].replaceAll('.', '/') + '.txt');
        }),
        contentType: mime[extname(path)] ?? 'application/octet-stream',
        headers: csp ? { 'Content-Security-Policy': csp } : {},
      });
    } catch {
      if (process.env.ADSTERRA_TEST_DEBUG) console.log('Arquivo ausente', path);
      return route.fulfill({ status: 404 });
    }
  });
  if (disabled) await context.addInitScript(() => {
    if (location.hostname === 'gachaverse.pages.dev') {
      localStorage.setItem('gachaverse:adsterra:advertising:v2', 'accepted');
      localStorage.setItem('gachaverse:advertising:v2', 'accepted');
    }
  });
  if (gpc) await context.addInitScript(() => Object.defineProperty(navigator, 'globalPrivacyControl', { value: true }));
  const page = await context.newPage();
  if (process.env.ADSTERRA_TEST_DEBUG) {
    page.on('console', message => console.log(message.type(), message.text()));
    page.on('pageerror', error => console.log(error.message));
  }
  if (legacy) {
    await page.goto(portal + '/');
    await page.evaluate(() => new Promise((resolve, reject) => {
      const request = indexedDB.open('gachaverse-warp-v1', 1);
      request.onsuccess = () => { request.result.close(); resolve(true); };
      request.onerror = reject;
    }));
  }
  let popups = 0;
  page.on('popup', () => popups++);
  return { context, page, requests, popups: () => popups };
}

async function preferences(page) {
  await page.getByRole('button', { name: 'Preferências de cookies', exact: true }).click();
  return page.getByRole('checkbox', { name: 'Permitir publicidade do Adsterra' });
}

async function accept(page) {
  await (await preferences(page)).check();
  await page.getByRole('button', { name: 'Salvar preferências' }).click();
}

async function inspect(page, width) {
  const frame = page.locator(frames);
  await frame.waitFor({ state: 'attached' });
  await frame.scrollIntoViewIfNeeded();
  const result = frame.contentFrame().locator('output');
  await result.waitFor();
  assert.equal(await frame.count(), 1);
  assert.equal(await frame.getAttribute('title'), 'Publicidade');
  assert.equal(await frame.getAttribute('referrerpolicy'), 'no-referrer');
  assert.deepEqual(JSON.parse(await result.textContent()), { parentBlocked: true, storageBlocked: true, popup: true, width });
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
}

async function noAds(page, requests) {
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  assert.equal(await page.locator(frames).count(), 0);
  assert.deepEqual(requests, []);
}

try {
  for (const width of disabled ? [390] : [390, 1440]) {
    const { page, context, requests, popups } = await scenario({ width });
    await page.goto(portal + article);
    const decline = page.getByRole('button', { name: 'Recusar', exact: true });
    await decline.waitFor();
    await noAds(page, requests);
    await decline.click();
    await noAds(page, requests);
    if (!disabled) {
      await accept(page);
      await inspect(page, 300);
      assert.deepEqual(requests, ['/22/1d7b69f6c690ee8183cc22fe261aa77e']);
      assert.equal(popups(), 0);
      assert.equal(page.url(), portal + article);
      await (await preferences(page)).uncheck();
      await page.getByRole('button', { name: 'Salvar preferências' }).click();
      await page.locator(frames).waitFor({ state: 'detached' });
      await page.reload();
      requests.length = 0;
      await noAds(page, requests);
      await accept(page);
      await inspect(page, 300);
      requests.length = 0;
      for (const path of ['/', '/artigos/genshin-miliastra-moments-to-treasure/', '/en/guides/honkai-star-rail-relics/', '/es/guias/honkai-star-rail-reliquias/']) {
        await page.goto(portal + path);
        await noAds(page, requests);
      }
      await page.goto(portal + '/ferramentas/warp-tracker/painel/');
      assert.equal(await page.locator(frames).count(), 0);
    }
    const trackerRequests = requests.length;
    await page.goto(tracker + '/');
    assert.match(await page.title(), /Warp Tracker/i);
    assert.equal(await page.locator(frames).count(), 0);
    assert.equal(requests.length, trackerRequests);
    await context.close();
  }
  if (!disabled) for (const options of [{ eligible: false }, { gpc: true }, { legacy: true }]) {
    const { page, requests, context } = await scenario(options);
    await page.goto(portal + article);
    await page.getByRole('button', { name: 'Recusar', exact: true }).click();
    await accept(page);
    await noAds(page, requests);
    await context.close();
  }
  console.log(disabled ? 'Produção simulada: nenhuma requisição publicitária.' : 'Consentimento, revogação, região, GPC, IndexedDB, CSP, sandbox e formatos conferidos com mocks.');
} finally {
  await browser.close();
}

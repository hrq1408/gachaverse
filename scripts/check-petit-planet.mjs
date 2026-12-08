import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';
import { chromium } from 'playwright-core';

const origin = 'https://gachaversehub.com';
const live = process.argv.includes('--live');
const paths = [
  { locale:'pt-BR', hub:'/jogos/petit-planet/', tool:'/ferramentas/petit-planet/', codes:'/jogos/petit-planet/codigos/', calendar:'/jogos/petit-planet/calendario/' },
  { locale:'en', hub:'/en/games/petit-planet/', tool:'/en/petit-planet-center/', codes:'/en/codes/petit-planet/', calendar:'/en/banner-calendar/#petit-planet' },
  { locale:'es', hub:'/es/juegos/petit-planet/', tool:'/es/centro-petit-planet/', codes:'/es/codigos/petit-planet/', calendar:'/es/calendario/#petit-planet' },
];
const type = { '.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.webp':'image/webp', '.txt':'text/plain' };
const browser = await chromium.launch({ channel:process.env.BETA_BROWSER_CHANNEL || 'chrome' });
try {
  const context = await browser.newContext();
  await context.addInitScript(() => localStorage.setItem('gachaverse:analytics:v1', 'declined'));
  await context.route('**/*', async route => {
    const url = new URL(route.request().url());
    if (url.origin !== origin) return route.abort();
    if (live) return route.continue();
    const path = decodeURIComponent(url.pathname) + (url.pathname.endsWith('/') ? 'index.html' : '');
    try { return await route.fulfill({ body:await readFile('out' + path), contentType:type[extname(path)] }); }
    catch { return route.fulfill({ status:404 }); }
  });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('response', response => {
    if (response.status() >= 400 && /\.(js|css|webp)$/.test(response.url())) errors.push(response.url());
  });
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height:900 });
    for (const { locale, hub, tool, codes, calendar } of paths) {
      const home = locale === 'pt-BR' ? '/' : '/' + locale + '/';
      assert.equal((await page.goto(origin + home)).status(), 200);
      assert.equal(await page.locator('#jogos .game-card').count(), 5);
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), home + ' ' + width);
      assert.equal((await page.goto(origin + hub)).status(), 200);
      assert.equal(await page.locator('html').getAttribute('lang'), locale);
      assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'), origin + hub);
      for (const alt of paths) {
        assert.equal(await page.locator('link[hreflang="' + alt.locale + '"]').getAttribute('href'), origin + alt.hub);
      }
      await page.getByRole('heading', { name:'Petit Planet', exact:true }).waitFor();
      await page.locator('#guias .editorial-grid article').first().waitFor();
      if (width === 1440) {
        const articles = await page.locator('#guias .editorial-grid article').evaluateAll(cards =>
          cards.map(card => card.querySelector('h3 a')?.href ?? card.querySelector('a')?.href));
        assert.equal(articles.length, 21, locale + " deve mostrar os 21 guias publicados de Petit Planet.");
        for (const link of articles) {
          assert(link?.startsWith(origin));
          assert.equal((await page.goto(link)).status(), 200);
          assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'), link);
          await page.locator('script[type="application/ld+json"]').first().waitFor({ state:'attached' });
        }
        await page.goto(origin + hub);
      }
      await page.locator('a[href="' + tool + '"]').first().waitFor();
      assert.equal((await page.goto(origin + codes)).status(), 200);
      await page.getByText('PTPL1204', { exact:true }).first().waitFor();
      assert.equal((await page.goto(origin + calendar)).status(), 200);
      await page.getByRole('heading', { name:/Seven Cups/ }).waitFor();
      assert.equal((await page.goto(origin + tool)).status(), 200);
      await page.getByRole('heading', { name:/Petit Planet/ }).first().waitFor();
      await page.locator('img[src*="/images/jogos/petit-planet.webp"]').evaluate(image => image.decode());
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), tool + ' ' + width);
    }
  }
  await page.goto(origin + paths[0].tool);
  const center = page.locator('.planet-center');
  await center.getByLabel('Nome da tarefa ou item').fill('Planejar a colheita');
  await center.getByRole('button', { name:'Adicionar', exact:true }).click();
  const item = center.getByRole('checkbox', { name:/Planejar a colheita/ });
  await item.check();
  await center.getByRole('button', { name:/Só favoritos · Planejar a colheita/ }).click();
  await page.reload();
  assert(await item.isChecked());
  await center.getByLabel('Só favoritos', { exact:true }).check();
  await item.waitFor();
  await center.getByRole('button', { name:'Desmarcar tarefas diárias' }).click();
  assert.equal(await item.isChecked(), false);
  await center.getByLabel('Meta', { exact:true }).fill('11');
  await center.getByLabel('Em estoque').fill('3');
  await center.getByLabel('Rendimento por lote').fill('3');
  await center.getByText('Faltam 8 unidades · 3 lotes').waitFor();
  await center.getByRole('button', { name:/Remover · Planejar a colheita/ }).click();
  await item.waitFor({ state:'detached' });
  await center.getByLabel('Só favoritos', { exact:true }).uncheck();
  await center.getByLabel('Nome da tarefa ou item').fill('Yunguo');
  await center.locator('form select').selectOption('neighbors');
  await center.getByRole('button', { name:'Adicionar', exact:true }).click();
  await center.getByLabel('Notas, ingredientes ou amizade').fill('Amizade em evolução');
  await page.reload();
  await center.getByLabel('Buscar na coleção').fill('EVOLUCAO yunguo');
  await center.getByRole('checkbox', { name:/Yunguo/ }).waitFor();
  await center.getByRole('combobox').nth(2).selectOption('done');
  await center.getByRole('checkbox', { name:/Yunguo/ }).waitFor({ state:'detached' });
  await page.setViewportSize({ width:320, height:900 });
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  const neighbors = page.locator('#planet-neighbors');
  assert.equal(await neighbors.locator('article').count(), 11);
  await neighbors.getByRole('searchbox').fill('Yunguo');
  assert.equal(await neighbors.locator('article').count(), 1);
  await neighbors.getByRole('checkbox', { name:/Yunguo/ }).check();
  await page.reload();
  await neighbors.getByRole('checkbox', { name:/Yunguo/ }).waitFor();
  await page.waitForFunction(() => document.querySelector('#planet-neighbors input[type=checkbox]')?.checked);
  const offers = page.locator('#starsea-offers');
  assert.equal(await offers.locator('article').count(), 6);
  assert.equal(await offers.locator('time').count(), 1);
  assert.deepEqual(errors, []);
  console.log('Petit Planet: hub, códigos, calendário, canonical, hreflang, imagem, estado local e cálculo validados em três idiomas.');
} finally {
  await browser.close();
}

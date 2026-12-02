import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { extname, resolve } from 'node:path';
import { chromium } from 'playwright-core';

const origin = 'https://gachaverse.pages.dev';
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.txt': 'text/plain', '.webp': 'image/webp', '.svg': 'image/svg+xml' };
const browser = await chromium.launch({
  channel: process.env.BETA_BROWSER_CHANNEL || 'chrome',
  args: ['--host-resolver-rules=MAP * ~NOTFOUND', '--no-proxy-server'],
});
try {
  const context = await browser.newContext();
  await context.addInitScript(() => localStorage.setItem('gachaverse:analytics:v1', 'declined'));
  // Render the actual static export with all outside traffic blocked, including ad requests.
  await context.route('**/*', async route => {
    const url = new URL(route.request().url());
    if (url.protocol === 'blob:') return route.continue();
    if (url.origin !== origin) return route.abort();
    const pathname = decodeURIComponent(url.pathname);
    const path = pathname.endsWith('/') ? pathname + 'index.html' : pathname;
    try { return await route.fulfill({ body: await readFile(resolve('out', '.' + path)), contentType: types[extname(path)] }); }
    catch { return route.fulfill({ status: 404 }); }
  });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('response', response => {
    if (response.status() >= 400 && response.url().startsWith(origin + '/_next/')) {
      errors.push(response.status() + ' ' + response.url());
    }
  });
  const editor = page.locator('[data-team-editor="team"]');
  for (const [path, role] of [['/ferramentas/build-lab/', 'Defesa'], ['/en/meta-center/', 'Defense'], ['/es/centro-meta/', 'Defensa']]) {
    await page.goto(origin + path + '#team/zenless-zone-zero');
    await editor.waitFor().catch(error => { throw new Error(page.url() + ' · ' + errors.join(', '), { cause: error }); });
    const search = editor.getByRole('searchbox');
    const names = editor.locator('ul h4');
    for (const alias of ['álVorAda', 'sunbringer']) {
      await search.fill(alias);
      await page.waitForFunction(() => document.querySelectorAll('[data-team-editor] ul h4').length === 1);
      assert.match(await names.innerText(), /Sunbringer|Alvorada|Dama del Albor/i);
    }
    await search.fill(role);
    await editor.getByRole('heading', { name: 'Robin', exact: true }).waitFor();
    await search.fill('zzzz-no-character');
    await editor.locator('ul').waitFor({ state: 'detached' });
  }
  await page.goto(origin + '/en/meta-center/#team/zenless-zone-zero');
  const button = (label) => editor.getByRole('button', { name: label, exact: true });
  await button('Favorite · Robin').click();
  await button('Favorites only').click();
  await editor.getByRole('combobox', { name: 'Role or specialty' }).selectOption({ label: 'Defense' });
  await editor.getByRole('searchbox').fill('rOb');
  assert.deepEqual(await editor.locator('ul h4').allTextContents(), ['Robin']);
  await button('Clear filters').click();
  assert.ok(await editor.locator('ul h4').count() >= 3);
  await button('Add · Robin').click();
  assert.ok(await button('In team · Robin').isDisabled());
  await button('Replace Robin').click();
  await button('Add · Sunbringer').click();
  assert.equal(await button('Remove Robin').count(), 0);
  await button('Save team').click();
  await page.reload();
  await button('Remove Sunbringer').waitFor();
  await page.locator('a[href="#team/genshin-impact"]').first().click();
  await editor.locator('ol li').nth(3).waitFor();
  assert.equal(await editor.locator('ol li').count(), 4);
  await button('Add · Zibai').click();
  await button('Add · Linnea').click();
  await editor.getByText(/pair enables Geo Resonance/).waitFor();
  const download = page.waitForEvent('download');
  await button('Export PNG').click();
  assert.equal((await readFile(await (await download).path())).subarray(1,4).toString(), 'PNG');
  await page.locator('a[href="#team/zenless-zone-zero"]').first().click();
  await button('Remove Sunbringer').click();
  await button('Add · Robin').click();
  await button('Clear team').click();
  assert.ok(await button('Export PNG').isDisabled());
  await page.locator('a[href="#team/genshin-impact"]').first().click();
  await button('Remove Zibai').waitFor();
  await button('Remove Linnea').waitFor();
  await page.goto(origin + '/ferramentas/build-lab/#builds/zenless-zone-zero');
  const disc = page.getByRole('button', { name: /Slot 1/ });
  await disc.click();
  await page.reload();
  await page.getByRole('button', { name: /Slot 1/, pressed: true }).waitFor();
  await page.locator('main a[href="#materials/zenless-zone-zero"]').click();
  await page.getByRole('textbox', { name: 'Nome do material' }).fill('Material de teste');
  await page.getByRole('button', { name: 'Adicionar material' }).click();
  await page.getByRole('spinbutton', { name: 'Necessário · Material de teste' }).fill('10');
  await page.getByRole('button', { name: 'Aumentar · Obtido · Material de teste' }).click();
  await page.reload();
  assert.equal(await page.getByRole('spinbutton', { name: 'Obtido · Material de teste' }).inputValue(), '1');
  await page.getByRole('button', { name: 'Remover material · Material de teste' }).click();
  assert.equal(await page.getByRole('heading', { name: 'Material de teste' }).count(), 0);
  assert.deepEqual(errors, []);
  console.log('Busca e funções em PT/EN/ES, filtros combinados, favoritos, troca de jogo, posições, substituição, duplicatas, remoção, persistência, limpeza, sinergia e PNG aprovados no navegador.');
} finally { await browser.close(); }

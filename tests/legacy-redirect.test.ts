import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import worker from '../public/_worker';

const routes = JSON.parse(readFileSync(new URL('../public/_routes.json', import.meta.url), 'utf8')) as {
  include: string[];
  exclude: string[];
};
// Mesmas regras do Cloudflare Pages: "/pasta/*" cobre a pasta, e "/*.ext" cobre a extensão em qualquer nível.
const matches = (rule: string, path: string) =>
  rule.startsWith('/*.') ? path.endsWith(rule.slice(2)) :
    rule.endsWith('/*') ? path === rule.slice(0, -2) || path.startsWith(rule.slice(0, -1)) : path === rule;
const runsWorker = (path: string) =>
  routes.include.some(rule => matches(rule, path)) && !routes.exclude.some(rule => matches(rule, path));

test('o Worker roda nas páginas que o domínio antigo precisa redirecionar', () => {
  for (const path of ['/', '/contato/', '/artigos/qualquer-materia/', '/en/', '/_publicidade/elegibilidade']) {
    assert.ok(runsWorker(path), path);
  }
});

test('arquivos estáticos e pré-carregamentos do Next não gastam a cota do Worker', () => {
  for (const path of ['/__next._full.txt', '/artigos/qualquer-materia/__next._tree.txt', '/index.txt', '/theme-init.js',
    '/sitemap.xml', '/robots.txt', '/portal.webp', '/favicon.ico', '/_next/static/chunks/a.js', '/images/capa.webp']) {
    assert.ok(!runsWorker(path), path);
  }
});

test('o domínio antigo responde 301 só com a variável ligada e preserva caminho e consulta', async () => {
  const assets = { fetch: async () => new Response('asset') };
  const request = new Request('https://gachaverse.pages.dev/contato/?a=1');
  const on = await worker.fetch(request, { PORTAL_REDIRECT_LEGACY: 'true', ASSETS: assets } as never);
  assert.equal(on.status, 301);
  assert.equal(on.headers.get('Location'), 'https://gachaversehub.com/contato/?a=1');
  const off = await worker.fetch(request, { ASSETS: assets } as never);
  assert.equal(await off.text(), 'asset');
  const adsTxt = await worker.fetch(new Request('https://gachaverse.pages.dev/ads.txt'), { PORTAL_REDIRECT_LEGACY: 'true', ASSETS: assets } as never);
  assert.equal(await adsTxt.text(), 'asset');
});

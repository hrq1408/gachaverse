import assert from 'node:assert/strict';
import test from 'node:test';
import { matchesPortalHtml } from '../scripts/portal-html.mjs';

const html = '<html><head><link rel="canonical" href="https://gachaversehub.com/"></head><body>Conteúdo<script src="/app.js"></script></body></html>';
const beacon = '<script type="module" src="https://static.cloudflareinsights.com/beacon.min.js/vabc123" integrity="sha512-' +
  'A'.repeat(86) + '==" data-cf-beacon=\'{"version":"test","token":"' + 'a'.repeat(32) +
  '","r":1,"spa":2}\' crossorigin="anonymous"></script>\n';
const insert = (value: string, addition = beacon) => value.replace('</body>', addition + '</body>');
const matches = (value: string) => matchesPortalHtml(Buffer.from(html), Buffer.from(value));

test('aceita somente o beacon Cloudflare observado, se o restante coincide byte a byte', () => {
  assert.equal(matches(html), true);
  assert.equal(matches(insert(html)), true);
  assert.equal(matches(insert(html.replace('Conteúdo', 'Alterado'))), false);
  assert.equal(matches(insert(html.replace('gachaversehub.com', 'example.com'))), false);
  assert.equal(matches(insert(html.replace('/app.js', '/outro.js'))), false);
  assert.equal(matches(insert(html, beacon + beacon)), false);
  assert.equal(matches(insert(html, beacon.replace('anonymous', 'use-credentials'))), false);
  assert.equal(matches(insert(html, beacon.replace('static.cloudflareinsights.com', 'example.com'))), false);
  assert.equal(matches(insert(html, beacon.replace('><\/script>', '>console.log(1)</script>'))), false);
  assert.equal(matches(html.replace('<body>', '<body>' + beacon)), false);
});

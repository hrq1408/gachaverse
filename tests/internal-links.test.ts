import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { brokenLinks } from '../scripts/check-internal-links.mjs';

test('a conferência de links aponta só endereços internos que não existem no export', () => {
  const dir = mkdtempSync(join(tmpdir(), 'links-'));
  mkdirSync(join(dir, 'jogos', 'genshin-impact', 'calendario'), { recursive: true });
  writeFileSync(join(dir, 'jogos', 'genshin-impact', 'calendario', 'index.html'), '<p>ok</p>');
  writeFileSync(join(dir, 'ads.txt'), 'x');
  writeFileSync(join(dir, 'index.html'), [
    '<a href="/jogos/genshin-impact/calendario/#banners">ok</a>',
    '<a href="https://gachaversehub.com/ads.txt">ok</a>',
    '<a href="/jogos/arknights-endfield/calendario/">quebrado</a>',
    '<a href="https://example.com/fora/">externo</a>',
    '<script src="/_next/static/chunk.js"></script>',
  ].join(''));
  assert.deepEqual([...brokenLinks(dir).keys()], ['/jogos/arknights-endfield/calendario/']);
});

test('o calendário só liga para jogos que têm página de calendário', async () => {
  const { hasCalendar } = await import('../src/components/banner-calendar');
  const { banners } = await import('../src/content/banners');
  const { games, sections } = await import('../src/content/catalog');
  const { sectionHasContent } = await import('../src/content/editorial');
  const calendar = sections.find(section => section.slug === 'calendario')!;
  for (const game of games.filter(hasCalendar(banners))) assert.ok(sectionHasContent(calendar, game), game.slug);
});

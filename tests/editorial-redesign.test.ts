import assert from 'node:assert/strict';
import test from 'node:test';
import { isEditorialNews, selectEditorialNews, selectHeadlines } from '../src/lib/editorial-news';
import { localizedArticles, localizedArticlePath } from '../src/i18n/visual-content';
import { toolPath } from '../src/i18n/tools';

test('seleção editorial separa guias, elimina duplicatas e usa data de publicação', () => {
  const articles = localizedArticles('pt-BR');
  const stories = selectEditorialNews([...articles].reverse().concat(articles.slice(0, 8)));
  assert(stories.length >= 3);
  assert.equal(new Set(stories.map(row => row.slug)).size, stories.length);
  assert.deepEqual(stories.map(row => row.publicacao), stories.map(row => row.publicacao).sort().reverse());
  assert(stories.every(isEditorialNews));
  for (const slug of ['zzz-robin-guia', 'zzz-alvorada-guia', 'onde-resgatar-codigos']) {
    assert(!stories.some(row => row.slug === slug));
  }
});

test('editoria tem as mesmas matérias publicadas e links localizados nos três idiomas', () => {
  const stories = selectEditorialNews(localizedArticles('pt-BR'));
  assert.equal(toolPath('news', 'pt-BR'), '/noticias/');
  for (const locale of ['en', 'es'] as const) {
    const actual = selectEditorialNews(localizedArticles(locale)).map(row => localizedArticlePath(row.slug, locale)).sort();
    const expected = stories.map(row => localizedArticlePath(row.slug, locale)).sort();
    assert.deepEqual(actual, expected);
    assert(actual.every(path => path.startsWith('/' + locale + '/')));
    assert(toolPath('news', locale).startsWith('/' + locale + '/'));
  }
});

test('destaque manual expira, relevância tem recorte temporal e a vitrine evita repetir assuntos', () => {
  const base = { noticia: true as const, categoria: 'noticias' as const, jogos: [], publicacao: '2026-12-08' };
  const items = [
    { ...base, slug: 'tau', editorial: { subject: 'warframe', importance: 'major' as const } },
    { ...base, slug: 'xeno', editorial: { subject: 'warframe', importance: 'notable' as const } },
    { ...base, slug: 'marathon', editorial: { subject: 'marathon' } },
    { ...base, slug: 'cpp', editorial: { subject: 'petit-planet' } },
    { ...base, slug: 'antiga', publicacao: '2026-11-01', editorial: { featuredUntil: '2026-12-08' } },
    { ...base, slug: 'futura', publicacao: '2026-12-10' },
  ];
  const first = selectHeadlines(items, '2026-12-08');
  assert.deepEqual(first.highlights.map(row => row.slug), ['antiga', 'tau', 'marathon']);
  const second = selectHeadlines(items, '2026-12-09');
  assert.deepEqual(second.highlights.map(row => row.slug), ['tau', 'marathon', 'cpp']);
  assert.deepEqual(second.feed.map(row => row.slug), ['xeno', 'antiga']);
});

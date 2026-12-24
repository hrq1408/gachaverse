import assert from 'node:assert/strict';
import { test } from 'node:test';
import { articleWords, indexingDecision, minimumIndexableWords } from '../src/lib/editorial-quality';
import { readContactEmail } from '../src/features/contact/config';

// O sitemap só é gerado com a origem pública configurada, como no build de produção.
async function load() {
  process.env.SITE_URL ??= 'https://gachaversehub.com';
  const [{ default: sitemap }, { articles }, i18n] = await Promise.all([
    import('../src/app/sitemap'), import('../src/content/editorial'), import('../src/i18n/articles'),
  ]);
  return { sitemap, articles, ...i18n };
}

const words = (count: number) => '<p>' + Array.from({ length: count }, (_, index) => 'palavra' + index).join(' ') + '</p>';
const now = Date.parse('2026-12-11T12:00:00Z');

test('conta palavras do texto visível, sem marcação nem entidades', () => {
  assert.equal(articleWords('<h2 id="secao-1">Banner de Kafka</h2><p>Guarde &amp; planeje <a href="/x/">as fitas</a>.</p>', 'pt-BR'), 7);
});

test('matéria curta sai do índice; completa entra', () => {
  const base = { categoria: 'artigos', publicacao: '2026-12-01' };
  assert.deepEqual(indexingDecision({ ...base, html: words(minimumIndexableWords - 1) }, 'pt-BR', now),
    { index: false, reason: 'curta', words: minimumIndexableWords - 1 });
  assert.deepEqual(indexingDecision({ ...base, html: words(minimumIndexableWords) }, 'pt-BR', now), { index: true });
});

test('banner e oferta grátis saem do índice 30 dias depois do prazo', () => {
  const html = words(600);
  const banner = { html, categoria: 'calendario', publicacao: '2026-10-01',
    periodo: { inicio: '2026-10-01T10:00:00+08:00', fim: '2026-10-21T15:00:00+08:00' } };
  assert.equal(indexingDecision(banner, 'pt-BR', now).index, false);
  assert.equal(indexingDecision({ ...banner, periodo: { ...banner.periodo, fim: '2026-11-20T15:00:00+08:00' } }, 'pt-BR', now).index, true);
  assert.equal(indexingDecision({ html, categoria: 'jogos-gratuitos', publicacao: '2026-10-20' }, 'pt-BR', now).index, false);
  assert.equal(indexingDecision({ html, categoria: 'jogos-gratuitos', publicacao: '2026-11-20' }, 'pt-BR', now).index, true);
});

test('sitemap e hreflang listam só versões indexáveis', async () => {
  const { sitemap, articles, noindexedArticles, publishedTranslations, searchAlternates, searchIndexableArticle, translationPath } = await load();
  const outside = noindexedArticles();
  const urls = new Set(sitemap().map(row => new URL(row.url).pathname));
  for (const row of outside) assert(!urls.has(row.path), row.path);
  for (const article of articles) {
    const path = '/artigos/' + article.slug + '/';
    assert.equal(urls.has(path), searchIndexableArticle(article.slug), path);
    const alternates = searchAlternates(article.slug);
    if (!searchIndexableArticle(article.slug)) assert.deepEqual(alternates, {});
    for (const href of Object.values(alternates)) assert(!outside.some(row => row.path === href), href);
  }
  for (const entry of publishedTranslations) {
    assert.equal(urls.has(translationPath(entry)), entry.searchIndexable, translationPath(entry));
    if (entry.searchIndexable) assert(searchIndexableArticle(entry.editorialId));
  }
});

test('o sitemap não fica vazio: as páginas completas continuam indexáveis', async () => {
  const { articles, publishedTranslations, searchIndexableArticle } = await load();
  assert(articles.some(article => searchIndexableArticle(article.slug)));
  assert(publishedTranslations.some(entry => entry.searchIndexable));
});

test('e-mail de contato é opcional e validado', () => {
  assert.equal(readContactEmail(undefined), undefined);
  assert.equal(readContactEmail('  '), undefined);
  assert.equal(readContactEmail(' Contato@GachaverseHub.com '), 'contato@gachaversehub.com');
  assert.throws(() => readContactEmail('contato'));
});

test('guia conciso revisado volta ao sitemap com alternativas recíprocas', async () => {
  const { sitemap } = await load();
  const rows = sitemap();
  const paths = ['/artigos/petit-planet-amizade-presentes/', '/en/guides/petit-planet-friendship-gifts/', '/es/guias/petit-planet-amistad-regalos/'];
  for (const path of paths) {
    const row = rows.find(item => new URL(item.url).pathname === path);
    assert(row, path);
    const languages = row.alternates?.languages;
    assert(languages);
    for (const target of paths) assert(Object.values(languages).some(href => href && new URL(href).pathname === target));
    const fallback = languages['x-default'];
    assert(fallback);
    assert.equal(new URL(fallback).pathname, paths[0]);
  }
});

test('a revisão vale apenas para a versão registrada e preserva a expiração', () => {
  const article = { slug: 'genshin-anastasya-vs-danica', html: words(12), categoria: 'artigos', publicacao: '2026-10-01' };
  assert.equal(indexingDecision(article, 'en', now).index, true);
  assert.equal(indexingDecision(article, 'es', now).index, false);
  assert.equal(indexingDecision({ ...article, html: '<p></p>' }, 'en', now).index, false);
  assert.equal(indexingDecision({ ...article, categoria: 'jogos-gratuitos' }, 'en', now).index, false);
});

test('preserva a elegibilidade e alternância do guia de instalação de Petit Planet', async () => {
  const { searchAlternates, searchIndexableArticle } = await load();
  assert(searchIndexableArticle('petit-planet-como-baixar'));
  const alternates = searchAlternates('petit-planet-como-baixar');
  assert.equal(alternates.en, '/en/guides/how-to-download-petit-planet/');
  assert.equal(alternates.es, '/es/guias/como-descargar-petit-planet/');
});

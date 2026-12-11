import assert from 'node:assert/strict';
import test from 'node:test';
import { matchesPlanetItem, planResources, readPlanetItems } from '../src/features/petit-planet/planning';
import { publicPaths } from '../src/content/editorial';
import { articles } from '../src/content/articles';
import { publishedTranslations } from '../src/i18n/articles';
import { internationalSitemapPaths } from '../src/i18n/seo';
import { redemptionCodes } from '../src/content/redemption';
import { codeStatus } from '../src/lib/redemption-status';

test('planejamento de cultivo usa rendimento informado e arredonda lotes para cima', () => {
  assert.deepEqual(planResources(11, 3, 3), {missing:8, batches:3});
  assert.deepEqual(planResources(2, 5, 1), {missing:0, batches:0});
  assert.equal(planResources(2, 0, 0), null);
  assert.equal(planResources(2.5, 0, 1), null);
  assert.deepEqual(readPlanetItems('{"broken":true}'), []);
  assert.equal(readPlanetItems('[{"id":"a","name":"Colher","kind":"daily","done":true,"favorite":false}]')[0].done, true);
});

test('Petit Planet indexa hub, central e traduções aprovadas e diferencia os códigos', () => {
  assert.ok(publicPaths().includes('/ferramentas/petit-planet/'));
  assert.ok(publicPaths().includes('/jogos/petit-planet/calendario/'));
  assert.ok(internationalSitemapPaths().some(row => row.path === '/en/petit-planet-center/'));
  assert.ok(internationalSitemapPaths().some(row => row.path === '/es/juegos/petit-planet/'));
  const translated = publishedTranslations.filter(row => row.source.jogos.includes('petit-planet'));
  const editorialIds = articles.filter(row => row.jogos.includes('petit-planet')).map(row => row.slug).sort();
  for (const locale of ['en', 'es']) {
    assert.deepEqual(translated.filter(row => row.locale === locale).map(row => row.editorialId).sort(), editorialIds);
  }
  assert.ok(translated.every(row => !row.stale));
  const official = redemptionCodes.find(row => row.code === 'PTPL1204')!;
  const unconfirmed = redemptionCodes.find(row => row.code === 'PTPL1204LOOPY')!;
  const countdown = redemptionCodes.find(row => row.code === 'CUPTPL1204')!;
  assert.equal(codeStatus(official, Date.parse('2026-12-04T12:00:00Z')), 'no-prazo');
  assert.equal(codeStatus(official, Date.parse('2027-01-03T02:00:00Z')), 'expirado');
  assert.equal(codeStatus(unconfirmed, Date.parse('2026-12-08T12:00:00Z')), 'revisao');
  assert.equal(unconfirmed.expiresAt, undefined);
  assert.deepEqual(unconfirmed.rewards, []);
  assert.equal(codeStatus(countdown, Date.parse('2026-12-08T12:00:00Z')), 'no-prazo');
  assert.equal(countdown.expiresAt, '2027-02-24T23:59:00+08:00');
  const winterGift = redemptionCodes.find(row => row.code === 'PTPLCOZYGIFT')!;
  assert.equal(codeStatus(winterGift, Date.parse('2026-12-11T21:00:00Z')), 'no-prazo');
  assert.equal(codeStatus(winterGift, Date.parse('2027-01-05T15:59:00Z')), 'expirado');
  const community = redemptionCodes.find(row => row.code === 'PTPL1204LIFE3')!;
  assert.equal(codeStatus(community, Date.parse('2026-12-11T21:00:00Z')), 'revisao');
});

test('a coleção preserva registros antigos e encontra notas com ou sem acentos', () => {
  const [record] = readPlanetItems(JSON.stringify([
    {id:'1', name:'Yunguo', kind:'neighbors', done:false, favorite:true, notes:'Amizade em evolução'},
  ]));
  assert.ok(matchesPlanetItem(record, 'EVOLUCAO yunguo', 'pt-BR'));
  assert.ok(!matchesPlanetItem(record, 'evolução pesca', 'pt-BR'));
  assert.equal(readPlanetItems(JSON.stringify([{...record, kind:'events', notes:undefined}]))[0].kind, 'events');
});

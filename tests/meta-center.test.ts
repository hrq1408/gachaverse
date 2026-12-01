import assert from 'node:assert/strict';
import test from 'node:test';
import { metaRoster, teamSize, tierListSchema } from '../src/features/build-lab/meta';

test('Meta Center usa somente personagens cadastrados e suporta as quatro composições', () => {
  assert.equal(new Set(metaRoster.map(row => row.game)).size, 4);
  assert.deepEqual(Object.values(teamSize).sort(), [3, 3, 4, 4]);
  assert.equal(new Set(metaRoster.map(row => row.game + '/' + row.id)).size, metaRoster.length);
});

test('classificações vazias e referências a outro jogo são inválidas', () => {
  const localized = { 'pt-BR': 'Metodologia', en: 'Methodology', es: 'Metodología' };
  const base = { game: 'genshin-impact', version: '7.2', mode: 'combate', methodology: localized, reviewedOn: '2026-12-01' };
  assert.equal(tierListSchema.safeParse({ ...base, entries: [] }).success, false);
  assert.equal(tierListSchema.safeParse({ ...base, entries: [{
    character: 'acheron', tier: 'fixture', explanation: localized, sources: ['https://hsr.hoyoverse.com/'],
  }] }).success, false);
});

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import sharp from 'sharp';
import { z } from 'zod';
import { approvalSchema, matchCandidates } from '../scripts/portrait-sources';
import { metaRoster } from '../src/features/build-lab/meta';
import { characterPortraits } from '../src/features/build-lab/portraits';

test('a correspondência respeita jogo, IDs numéricos, variantes e aliases exatos', () => {
  const asset = { assets:[], source:'https://example.org' };
  const sources = [
    { ...asset, game:'honkai-star-rail', externalId:'1309', label:'Robin' },
    { ...asset, game:'honkai-star-rail', externalId:'1512', label:'Robin · Summeretto' },
    { ...asset, game:'zenless-zone-zero', externalId:'1', label:'Robin' },
    { ...asset, game:'zenless-zone-zero', externalId:'2', label:'Alice' },
    { ...asset, game:'zenless-zone-zero', externalId:'3', label:'Alice Variant' },
    { ...asset, game:'wuthering-waves', externalId:'4', label:'Rover: Aero' },
    { ...asset, game:'wuthering-waves', externalId:'5', label:'Rover: Aero' },
    { ...asset, game:'wuthering-waves', externalId:'6', label:'Rover: Electro' },
    { ...asset, game:'genshin-impact', externalId:'10000005', label:'Aether' },
  ] as const;
  const matches = (game: typeof sources[number]['game'], id: string, name: string) =>
    matchCandidates({ game, id, name }, [...sources]).map(row => row.externalId);
  assert.deepEqual(matches('honkai-star-rail','hsr-1309','Robin'), ['1309']);
  assert.deepEqual(matches('honkai-star-rail','hsr-1512','Robin'), ['1512']);
  assert.deepEqual(matches('zenless-zone-zero','robin','Robin'), ['1']);
  assert.deepEqual(matches('zenless-zone-zero','alice-thymefield','Alice Thymefield'), ['2']);
  assert.deepEqual(matches('wuthering-waves','rover-aero','Rover: Aero'), ['4','5']);
  assert.deepEqual(matches('genshin-impact','traveler-anemo','Aether'), []);
});

test('cada arte de imprensa publicada tem recibo e WebP quadrado abaixo de 40 KB', async () => {
  const permissions = z.array(approvalSchema).parse(JSON.parse(readFileSync(
    'content/characters/portrait-permissions.json', 'utf8',
  )));
  const editorial = characterPortraits.filter(row => row.kind === 'editorial');
  assert.equal(permissions.length, editorial.length);
  for (const image of editorial) {
    const receipt = permissions.find(row => row.game === image.game && row.id === image.id);
    assert.equal(receipt?.source, image.source);
    assert.equal(receipt.credit, image.credit);
    const bytes = readFileSync('public' + image.path);
    const { format, width, height } = await sharp(bytes).metadata();
    assert.deepEqual([format, width, height], ['webp',320,320]);
    assert.ok(bytes.length < 40_000);
  }
  assert.equal(approvalSchema.safeParse({ ...permissions[0], scope:'fan-art' }).success, false);
});

test('o relatório cobre todos os registros, com a imagem publicada e sem URLs de arte inédita', () => {
  const rows = new Map(readFileSync('docs/relatorio-retratos.tsv','utf8').trimEnd().split(/\r?\n/).slice(1)
    .map(line => line.split('\t')).map(row => [row[0] + '/' + row[1], row]));
  assert.equal(rows.size, metaRoster.length);
  for (const member of metaRoster) {
    const row = rows.get(member.game + '/' + member.id);
    assert.ok(row);
    assert.equal(row[3], member.availability);
    assert.equal(row[8], member.portrait ?? '-');
    if (member.availability !== 'released') assert.equal(row[7], '-');
  }
});

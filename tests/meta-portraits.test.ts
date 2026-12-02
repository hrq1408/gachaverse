import assert from 'node:assert/strict';
import test from 'node:test';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { metaRoster } from '../src/features/build-lab/meta';
import { characterPortraits, findPortrait } from '../src/features/build-lab/portraits';

test('cada retrato aponta para um WebP local do personagem certo e os créditos editoriais são registrados', () => {
  const expected = new Set<string>();
  for (const record of characterPortraits) {
    const member = metaRoster.find(row => row.game === record.game && row.id === record.id);
    assert.equal(member?.portrait, record.path);
    if (record.kind === 'editorial') {
      assert.ok(record.source.startsWith('https://'));
      assert.ok(record.credit);
      assert.equal(member?.availability, 'released');
    }
    expected.add(record.path);
    const image = readFileSync(join('public', record.path));
    assert.equal(image.toString('ascii', 0, 4), 'RIFF');
    assert.equal(image.toString('ascii', 8, 12), 'WEBP');
    assert.ok(image.length <= 60_000, record.path);
  }
  assert.deepEqual([...expected].sort(), readdirSync('public/images/characters', { recursive:true })
    .filter(value => String(value).endsWith('.webp')).map(value => '/images/characters/' + String(value).replaceAll('\\','/')).sort());
});

test('nomes traduzidos não alteram o retrato e variantes de outro jogo usam placeholder até terem vínculo próprio', () => {
  assert.equal(findPortrait('zenless-zone-zero', 'sunbringer')?.path, '/images/characters/sunbringer.webp');
  assert.equal(findPortrait('zenless-zone-zero', 'robin')?.path, '/images/characters/robin.webp');
  assert.equal(findPortrait('honkai-star-rail','hsr-1309'), null);
  assert.equal(findPortrait('honkai-star-rail','hsr-1512'), null);
  assert.equal(findPortrait('zenless-zone-zero','soldier-0-anby'), null);
  assert.equal(metaRoster.find(row => row.game === 'wuthering-waves' && row.id === 'rover-aero')?.portrait, null);
  assert.notEqual(findPortrait('wuthering-waves','qingxiao')?.path, findPortrait('wuthering-waves','jingran')?.path);
});

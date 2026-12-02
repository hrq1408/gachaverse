import assert from 'node:assert/strict';
import test from 'node:test';
import { metaRoster } from '../src/features/build-lab/meta';
import { displayedName, matchesCharacter, placeMember, readSlots } from '../src/features/build-lab/team-model';

test('o catálogo reconhece nomes alternativos e funções nos três idiomas', () => {
  const dawn = metaRoster.find(row => row.id === 'sunbringer')!;
  const robin = metaRoster.find(row => row.id === 'robin')!;
  assert.equal(displayedName(dawn, 'pt-BR'), 'Alvorada');
  for (const query of ['ÀLvorÁda', 'sunBRINGER']) assert.ok(matchesCharacter(dawn, query));
  assert.ok(robin.role);
  for (const role of Object.values(robin.role)) assert.ok(matchesCharacter(robin, role));
  assert.equal(matchesCharacter(robin, 'unlisted-identity'), false);
});

test('equipes locais preservam posições e descartam duplicatas ou IDs de outros jogos', () => {
  const data = JSON.stringify(['zibai', 'zibai', 'acheron', 'linnea']);
  assert.deepEqual(readSlots(data, 'genshin-impact'), ['zibai', '', '', 'linnea']);
  assert.deepEqual(readSlots('{', 'zenless-zone-zero'), ['', '', '']);
  assert.deepEqual(readSlots('null', 'wuthering-waves'), ['', '', '']);
});

test('adição automática e substituição explícita preservam as demais posições', () => {
  const current = ['zibai', '', ''];
  assert.deepEqual(placeMember(current, 'linnea', null), ['zibai', 'linnea', '']);
  assert.deepEqual(placeMember(current, 'linnea', 0), ['linnea', '', '']);
  assert.equal(placeMember(current, 'zibai', 2), current);
  assert.equal(placeMember(current, 'linnea', 3), current);
  const full = ['zibai', 'linnea'];
  assert.equal(placeMember(full, 'third', null), full);
});

import { restoreSilverPlans } from '../src/features/pity/domain/silver-storage';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { silverPalaceBanners, silverPalaceGuarantee, silverPalaceRoster } from '../src/content/silver-palace';
import { games } from '../src/content/catalog';

test('Silver Palace separa as famílias e calcula o máximo restante e a reserva', () => {
  assert.deepEqual(silverPalaceGuarantee('character', 80, 20), { remaining: 20, shortage: 0 });
  assert.deepEqual(silverPalaceGuarantee('motive', 60, 10), { remaining: 20, shortage: 10 });
  assert.deepEqual(silverPalaceGuarantee('character', 99, 3), { remaining: 1, shortage: 0 });
  assert.equal(silverPalaceGuarantee('motive', 80, 2), null);
  assert.equal(silverPalaceGuarantee('character', -1, 0), null);
  assert.equal(silverPalaceGuarantee('motive', 20, 1.5), null);
  assert.notEqual(silverPalaceBanners.character.ticket, silverPalaceBanners.motive.ticket);
});

test('elenco e resgate de Silver Palace apontam para fontes da produtora', () => {
  assert.ok(silverPalaceRoster.every(character => new URL(character.source).hostname === 'silverpalace.elementagames.com' ||
    character.source === 'https://www.gamespress.com/Silver-Palace-Officially-Launches-Today'));
  assert.equal(new Set(silverPalaceRoster.map(character => character.name)).size, silverPalaceRoster.length);
  assert.equal(games.find(game => game.slug === 'silver-palace')?.redemption,
    'https://silverpalace.elementagames.com/special/gift/');
});

test('restaura reservas de Silver Palace separadamente e rejeita categoria inválida', () => {
  const good = { pity: '84', available: '12' };
  const invalid = { pity: '80', available: '19' };
  const stored = JSON.stringify({ character: good, motive: invalid });
  assert.deepEqual(restoreSilverPlans(stored), {
    character: good, motive: { pity: '0', available: '0' },
  });
  assert.deepEqual(restoreSilverPlans('{'), restoreSilverPlans('{}'));
  assert.deepEqual(restoreSilverPlans(JSON.stringify({ character: { pity: '', available: '10' } })), restoreSilverPlans('{}'));
});

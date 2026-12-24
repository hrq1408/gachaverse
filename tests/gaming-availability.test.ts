import assert from 'node:assert/strict';
import test from 'node:test';
import { availability, platformMatches } from '../src/lib/gaming-availability';
import { freeGameCalendar, gamingCalendar } from '../src/content/gaming-calendar';
import { endfieldOperators } from '../src/content/endfield';

test('usa o limite da oferta com fuso e marca a expiração no instante exato', () => {
  const start = '2026-12-10T11:00:00-05:00';
  const end = '2026-12-17T16:00:00Z';
  assert.equal(availability(start,end,Date.parse(start)-1),'announced');
  assert.equal(availability(start,end,Date.parse(start)),'available');
  assert.equal(availability(start,end,Date.parse(end)),'expired');
  assert.equal(availability('2026-12-10','2026-12-17',Date.parse('2026-12-17T15:00:00Z')),'available');
});

test('distingue ofertas para manter da modalidade permanente e preserva plataformas múltiplas', () => {
  assert.equal(freeGameCalendar.find(row => row.title === 'Skull and Bones Deluxe Edition')?.kind,'keep');
  assert.equal(freeGameCalendar.find(row => row.title === 'Arknights: Endfield')?.kind,'permanent');
  assert.ok(platformMatches('PlayStation · Xbox','Xbox'));
  assert.ok(gamingCalendar.some(row => row.title === 'The Witcher IV' && row.precision === 'year'));
  assert.equal(new Set(endfieldOperators.map(row => row.name)).size, endfieldOperators.length);
});

test('mantém o Festival Invernal com datas civis, sem inventar horário de encerramento', () => {
  const winterfest = gamingCalendar.find(row => row.article === 'fortnite-festival-invernal-2026-presentes');
  assert.equal(winterfest?.startsAt, '2026-12-17');
  assert.equal(winterfest?.endsAt, '2027-01-08');
});

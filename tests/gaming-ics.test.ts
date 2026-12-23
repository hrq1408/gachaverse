import assert from 'node:assert/strict';
import test from 'node:test';
import { calendarFile } from '../src/lib/gaming-ics';

const entry = { article: 'event', title: 'Férias, jogos; e diversão', source: 'https://example.com' };
test('exporta datas civis com fim exclusivo', () => {
  const file = calendarFile({ ...entry, startsAt: '2026-12-17', endsAt: '2027-01-08' }, 0);
  assert.match(file, /DTSTART;VALUE=DATE:20261217\r\nDTEND;VALUE=DATE:20270109/);
  assert.ok(file.includes('Férias\\, jogos\\; e diversão'));
});
test('exporta horários em UTC e dobra linhas longas em UTF-8', () => {
  const file = calendarFile({ ...entry, title: 'época'.repeat(40), startsAt: '2026-12-17T10:00:00-08:00',
    endsAt: '2027-01-04T10:00:00-08:00' }, 0);
  assert.match(file, /DTSTART:20261217T180000Z\r\nDTEND:20270104T180000Z/);
  assert.ok(file.split('\r\n').every(line => Buffer.byteLength(line) <= 75));
});


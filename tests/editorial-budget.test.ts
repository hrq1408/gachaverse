import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { dailyRevisionSlots, editorialDay, editorialSlots, slotsForPublished } from '../scripts/editorial-engine/daily-budget';

test('editorial budget limits distinct topics among new publications', () => {
  assert.equal(editorialSlots([]), 5);
  assert.equal(editorialSlots(['a']), 4);
  assert.equal(editorialSlots(['a', 'a']), 4);
  assert.equal(editorialSlots(['a', 'b', 'c', 'd', 'e']), 0);
});

test('revision budget counts each applicable receipt independently of new articles', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'gachaverse-revision-budget-'));
  try {
    for (const [file, date] of [['a.json', '2026-12-10'], ['b.json', '2026-12-10'], ['previous.json', '2026-12-09']]) {
      await writeFile(join(directory, file), JSON.stringify({ date, slug: 'same-topic' }));
    }
    assert.equal(await dailyRevisionSlots('2026-12-10', directory), 3);
    assert.equal(await dailyRevisionSlots('2026-12-11', directory), 5);
    assert.equal(editorialSlots(['new-topic']), 4);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test('a virada da cota ocorre à meia-noite em Brasília e inclui originais fora da fila', () => {
  const day = editorialDay(new Date('2026-12-15T02:59:59Z'));
  assert.equal(day, '2026-12-14');
  assert.equal(editorialDay(new Date('2026-12-15T03:00:00Z')), '2026-12-15');
  assert.equal(slotsForPublished([{ slug: 'palia', publicacao: day }, { slug: 'guia-manual', publicacao: day }], day), 3);
  assert.equal(editorialSlots(['a','b','c','d','e','f']), 0);
});

test('workflow serializa geração e confere a main antes do push convencional', async () => {
  const config = await readFile('.github/workflows/publicacao-editorial.yml', 'utf8');
  assert.match(config, /group: publicacao-editorial-main\s+cancel-in-progress: false/);
  for (const slot of ['9', '13', '18']) assert.match(config, new RegExp("cron: '0 " + slot + " \\* \\* \\*'\\s+timezone: America/Sao_Paulo"));
  assert.match(config, /github.event_name == 'workflow_dispatch' && inputs.dry_run/);
  assert.match(config, /git fetch origin main[\s\S]+git rev-parse HEAD\^[\s\S]+git push origin HEAD:refs\/heads\/main/);
  assert.doesNotMatch(config, /git push --force/);
});

import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { dailyRevisionSlots, editorialSlots } from '../scripts/editorial-engine/daily-budget';

test('editorial budget limits distinct topics among new publications', () => {
  assert.equal(editorialSlots([]), 1);
  assert.equal(editorialSlots(['a']), 0);
  assert.equal(editorialSlots(['a', 'a']), 0);
  assert.equal(editorialSlots(['a', 'b', 'c']), 0);
});

test('revision budget counts each applicable receipt independently of new articles', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'gachaverse-revision-budget-'));
  try {
    for (const [file, date] of [['a.json', '2026-12-10'], ['b.json', '2026-12-10'], ['previous.json', '2026-12-09']]) {
      await writeFile(join(directory, file), JSON.stringify({ date, slug: 'same-topic' }));
    }
    assert.equal(await dailyRevisionSlots('2026-12-10', directory), 3);
    assert.equal(await dailyRevisionSlots('2026-12-11', directory), 5);
    assert.equal(editorialSlots(['new-topic']), 0);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

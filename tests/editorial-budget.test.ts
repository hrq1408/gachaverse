import assert from 'node:assert/strict';
import { test } from 'node:test';
import { editorialSlots } from '../scripts/editorial-engine/daily-budget';

test('editorial budget limits distinct topics across publications and revisions', () => {
  assert.equal(editorialSlots([]), 5);
  assert.equal(editorialSlots(['a', 'b', 'a', 'c', 'd']), 1);
  assert.equal(editorialSlots(['a', 'b', 'c', 'd', 'e', 'f']), 0);
});

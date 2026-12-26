import test from 'node:test';
import assert from 'node:assert/strict';
import { BOTTLE_NOTES, getBottleNoteByIndex } from './bottleNotes.ts';

test('BOTTLE_NOTES has 16 unique Indonesian notes and getBottleNoteByIndex wraps safely', () => {
  assert.equal(BOTTLE_NOTES.length, 16);
  const titles = new Set(BOTTLE_NOTES.map((n) => n.title));
  assert.equal(titles.size, 16, 'all bottle note titles must be unique');
  for (const n of BOTTLE_NOTES) {
    assert.ok(n.title.trim().length > 0 && n.body.trim().length > 0);
  }
  assert.equal(getBottleNoteByIndex(0).id, 1);
  assert.equal(getBottleNoteByIndex(15).id, 16);
  assert.equal(getBottleNoteByIndex(16).id, 1);
  assert.equal(getBottleNoteByIndex(-1).id, 16);
});

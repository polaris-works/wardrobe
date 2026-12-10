import { test } from 'node:test';
import assert from 'node:assert/strict';
import { neighbour, leaveAction, escAction, syncAction, historyMode } from '#editor';

test('neighbour returns the next or the previous id of the order', () => {
  assert.equal(neighbour(['a', 'b', 'c'], 'b', 1), 'c');
  assert.equal(neighbour(['a', 'b', 'c'], 'b', -1), 'a');
});

test('neighbour is null at both ends, for an id not in the order and for an empty order', () => {
  assert.equal(neighbour(['a', 'b', 'c'], 'c', 1), null);
  assert.equal(neighbour(['a', 'b', 'c'], 'a', -1), null);
  assert.equal(neighbour(['a', 'b', 'c'], 'x', 1), null);
  assert.equal(neighbour([], 'a', 1), null);
});

test('leaveAction saves a draft first and goes when there is none', () => {
  assert.equal(leaveAction({ draft: true }), 'save');
  assert.equal(leaveAction({ draft: false }), 'go');
});

test('escAction discards a draft and closes when there is none', () => {
  assert.equal(escAction({ draft: true }), 'discard');
  assert.equal(escAction({ draft: false }), 'close');
});

test('syncAction refreshes or closes without a draft, keeps or orphans with one', () => {
  assert.equal(syncAction({ draft: false, exists: true }), 'refresh');
  assert.equal(syncAction({ draft: false, exists: false }), 'close');
  assert.equal(syncAction({ draft: true, exists: true }), 'keep');
  assert.equal(syncAction({ draft: true, exists: false }), 'orphan');
});

test('historyMode replaces from the editor and pushes on the first open', () => {
  assert.equal(historyMode(true), 'replace');
  assert.equal(historyMode(false), 'push');
});

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { trapStep, returnTarget } from '#ui/layer';

test('Tab wraps from the last control to the first', () => {
  assert.equal(trapStep(3, 2, false), 0);
});

test('Shift+Tab wraps from the first control to the last', () => {
  assert.equal(trapStep(3, 0, true), 2);
});

test('Tab moves to the next control', () => {
  assert.equal(trapStep(3, 1, false), 2);
});

test('a focus out of the layer goes to its first control, or with Shift to its last', () => {
  assert.equal(trapStep(3, -1, false), 0);
  assert.equal(trapStep(3, -1, true), 2);
});

test('the focus goes back to the trigger while it is on the page', () => {
  const trigger = { isConnected: true, hidden: false };
  assert.equal(returnTarget(trigger, {}), trigger);
});

test('a trigger that is gone or hidden gives the focus to the fallback', () => {
  const fallback = {};
  assert.equal(returnTarget({ isConnected: false }, fallback), fallback);
  assert.equal(returnTarget({ isConnected: true, hidden: true }, fallback), fallback);
  assert.equal(returnTarget(null, fallback), fallback);
});

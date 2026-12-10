import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BREAKPOINTS, deviceClass, pointerOf, atLeast, watchPointer } from '#device';

test('deviceClass names the width class of a width', () => {
  const cases = [[0, 'phone'], [599, 'phone'], [600, 'foldable'], [839, 'foldable'],
    [840, 'tablet'], [1023, 'tablet'], [1024, 'desktop'], [1920, 'desktop']];
  for (const [width, name] of cases) assert.equal(deviceClass(width), name, String(width));
});

test('pointerOf names a fine and a coarse pointer', () => {
  assert.equal(pointerOf(true), 'fine');
  assert.equal(pointerOf(false), 'coarse');
});

test('atLeast gives the media query of a width class', () => {
  assert.equal(atLeast('desktop'), '(min-width: 1024px)');
  assert.equal(atLeast('tablet'), '(min-width: 840px)');
  assert.equal(atLeast('foldable'), '(min-width: 600px)');
});

test('watchPointer sets the pointer now and on a change', () => {
  let listener;
  const query = { matches: true, addEventListener: (type, fn) => { if (type === 'change') listener = fn; } };
  const root = { dataset: {} };
  watchPointer(query, root);
  assert.equal(root.dataset.pointer, 'fine');
  listener({ matches: false });
  assert.equal(root.dataset.pointer, 'coarse');
});

test('styles.css uses no media width other than the breakpoints', () => {
  const css = readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
  const allowed = Object.values(BREAKPOINTS).map((px) => `min-width: ${px}px`);
  const widths = [...css.matchAll(/@media[^{]*?\(((?:min|max)-width:[^)]*)\)/g)].map(([, width]) => width.trim());
  assert.ok(widths.length > 0);
  for (const width of widths) assert.ok(allowed.includes(width), width);
});

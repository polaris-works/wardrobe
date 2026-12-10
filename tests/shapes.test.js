import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { boxesOf, shadingOf, SHEET_ORDER } from '../scripts/shapes.mjs';
import { SHAPES } from '../src/garments.js';

// A sheet of `width`×`height`, transparent, with opaque rectangles [x0, y0, x1, y1] of grey `grey(x, y)`.
const sheet = (width, height, rects, grey = () => 128) => {
  const rgba = Buffer.alloc(width * height * 4);
  for (const [x0, y0, x1, y1] of rects) for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    const i = (y * width + x) * 4;
    rgba[i] = rgba[i + 1] = rgba[i + 2] = grey(x, y);
    rgba[i + 3] = 255;
  }
  return { width, height, rgba };
};

test('SHEET_ORDER names every shape of GAR-14 once', () => {
  assert.deepEqual([...SHEET_ORDER].sort(), [...SHAPES].sort());
});

test('boxesOf finds the garments in reading order, rows of uneven tops included', () => {
  const image = sheet(200, 200, [[10, 10, 60, 70], [110, 20, 190, 60], [10, 120, 90, 190], [120, 110, 180, 180]]);
  assert.deepEqual(boxesOf(image, 100).map(({ x0, y0 }) => [x0, y0]), [[10, 10], [110, 20], [10, 120], [120, 110]]);
});

test('boxesOf merges a small part into the garment box it falls in', () => {
  const image = sheet(100, 100, [[10, 10, 80, 80], [82, 20, 84, 23]]);
  const boxes = boxesOf(image, 100);
  assert.equal(boxes.length, 1);
  assert.deepEqual(boxes[0], { x0: 10, y0: 10, x1: 84, y1: 80, area: 70 * 70 });
});

test('shadingOf centres the shading on 50% grey in a square with a margin', () => {
  const image = sheet(100, 60, [[0, 0, 100, 60]], (x) => (x < 50 ? 40 : 200));
  const out = shadingOf(image, { x0: 0, y0: 0, x1: 100, y1: 60 });
  assert.equal(out.width, 106);
  const solid = [];
  for (let i = 0; i < out.rgba.length; i += 4) if (out.rgba[i + 3] === 255) solid.push(out.rgba[i]);
  assert.equal(solid.length, 100 * 60);
  const mean = solid.reduce((a, b) => a + b, 0) / solid.length;
  assert.ok(Math.abs(mean - 127.5) < 1, `mean ${mean}`);
  assert.ok(out.rgba[3] === 0, 'the corner is transparent');
});

test('icons/shapes has a map for each shape of GAR-14, 320 px, grey', () => {
  for (const shape of SHAPES) {
    const png = readFileSync(new URL(`../icons/shapes/${shape}.png`, import.meta.url));
    assert.equal(png.readUInt32BE(16), 320, shape);
    assert.equal(png[25], 4, `${shape} is grey and alpha`);
  }
});

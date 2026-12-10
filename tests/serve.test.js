import { test } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { fileOf } from '../scripts/serve.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));

test('fileOf gives the file of a path', async () => {
  assert.equal(await fileOf(root, '/styles.css'), join(root, 'styles.css'));
});

test('fileOf gives index.html for the root, a section and a path out of the root', async () => {
  for (const path of ['/', '/palettes', '/../package.json', '/no/such.js']) assert.equal(await fileOf(root, path), join(root, 'index.html'));
});

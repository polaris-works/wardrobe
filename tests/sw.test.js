import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { LANGUAGES } from '#i18n';
import { SHAPES } from '#garments';

// sw.js is a classic script: run it with a stub `self` and return its pure functions.
const source = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
const { localizeManifest, pageKey, SHELL, staleCaches } = vm.runInNewContext(`${source}\n;({ localizeManifest, pageKey, SHELL, staleCaches })`, {
  self: { addEventListener: () => {} },
  URL,
});

// An object of the vm realm has another Object.prototype: compare a plain copy.
const plain = (value) => JSON.parse(JSON.stringify(value));

const build = () => ({
  name: 'Attire',
  short_name: 'Attire',
  description: 'Plantilla',
  lang: 'es',
  id: './',
  icons: [{ src: 'icons/icon-192.png' }],
});

test('localizeManifest takes the language, the name and the description of the text', () => {
  const manifest = localizeManifest(build(), { lang: 'en', name: 'Template app', description: 'Template' });
  assert.equal(manifest.lang, 'en');
  assert.equal(manifest.name, 'Template app');
  assert.equal(manifest.description, 'Template');
});

test('localizeManifest keeps the short name and the other members', () => {
  const manifest = localizeManifest(build(), { lang: 'en', name: 'Template app', description: 'Template' });
  assert.equal(manifest.short_name, 'Attire');
  assert.equal(manifest.id, build().id);
  assert.deepEqual(manifest.icons, build().icons);
});

test('localizeManifest with no text returns the manifest as it is', () => {
  assert.deepEqual(plain(localizeManifest(build(), null)), build());
});

test('localizeManifest ignores a member of the text that is not a non-empty string', () => {
  const manifest = localizeManifest(build(), { lang: 'en', name: '', description: 42, short_name: 'Other' });
  assert.equal(manifest.lang, 'en');
  assert.equal(manifest.name, build().name);
  assert.equal(manifest.description, build().description);
  assert.equal(manifest.short_name, 'Attire');
});

test('localizeManifest does not change its input', () => {
  const input = build();
  localizeManifest(input, { lang: 'en', name: 'Template app', description: 'Template' });
  assert.deepEqual(input, build());
});

const { isRemoteImage, staleImages, IMAGES } = vm.runInNewContext(`${source}\n;({ isRemoteImage, staleImages, IMAGES })`, {
  self: { addEventListener: () => {}, location: { origin: 'https://app.example' } },
  URL,
});

test('the image cache has a name of its own (SW-14)', () => {
  assert.equal(IMAGES, 'wardrobe-images');
});

test('isRemoteImage takes a GET image of another origin only (SW-14)', () => {
  const request = (url, destination = 'image', method = 'GET') => ({ url, destination, method });
  assert.equal(isRemoteImage(request('https://cdn.example/a.jpg')), true);
  assert.equal(isRemoteImage(request('https://app.example/icons/logo.png')), false);
  assert.equal(isRemoteImage(request('https://cdn.example/a.jpg', '')), false);
  assert.equal(isRemoteImage(request('https://r.jina.ai/https://shop.example/p', '')), false);
  assert.equal(isRemoteImage(request('https://cdn.example/a.jpg', 'image', 'POST')), false);
});

test('staleImages gives the cached URLs that no garment keeps (SW-14)', () => {
  const cached = ['https://a/1.jpg', 'https://a/2.jpg', 'https://a/3.jpg'];
  assert.deepEqual(plain(staleImages(cached, ['https://a/2.jpg'])), ['https://a/1.jpg', 'https://a/3.jpg']);
  assert.deepEqual(plain(staleImages(cached, cached)), []);
  assert.deepEqual(plain(staleImages([], ['https://a/1.jpg'])), []);
});

test('SHELL has the release notes of each language, so they show offline (VER-21)', () => {
  for (const lang of LANGUAGES) assert.ok(SHELL.includes(`./release-notes/${lang}.md`), lang);
});

// A shared origin holds the caches of every app there.
test('the activate deletes only the old caches of this app, never those of another app (SW-4)', () => {
  const keys = ['wardrobe-shell-v15', 'wardrobe-shell-v16', 'wardrobe-manifest', 'wardrobe-images', 'shopping-shell-v29', 'shopping-manifest', 'lists-shell-v1'];
  assert.deepEqual(plain(staleCaches(keys)), ['wardrobe-shell-v15']);
});

test('SHELL has the photo of each shape, so a garment with no image shows one offline (GAR-14)', () => {
  for (const shape of SHAPES) assert.ok(SHELL.includes(`./icons/shapes/${shape}.png`), shape);
});

test('pageKey answers a navigation to a section with the index.html of its directory', () => {
  assert.equal(pageKey('https://x.io/wardrobe/palettes', true), 'https://x.io/wardrobe/index.html');
  assert.equal(pageKey('https://x.io/wardrobe/', true), 'https://x.io/wardrobe/index.html');
  assert.equal(pageKey('http://localhost:4890/settings?code=1', true), 'http://localhost:4890/index.html');
  assert.equal(pageKey('https://x.io/wardrobe/?garment=a1', true), 'https://x.io/wardrobe/index.html');
});

test('pageKey keeps a file and a request that is no navigation', () => {
  assert.equal(pageKey('https://x.io/wardrobe/form-landing.html', true), 'https://x.io/wardrobe/form-landing.html');
  assert.equal(pageKey('https://x.io/wardrobe/palettes', false), 'https://x.io/wardrobe/palettes');
});

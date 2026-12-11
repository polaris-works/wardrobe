import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { RULES } from '../vendor/design-system/rules.js';
import { parseCatalog } from '../vendor/design-system/catalog.js';

// The rules of the design system (docs/spec/04-design-system.md) over the files of the app.
const root = new URL('../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');
const optional = (path) => (existsSync(new URL(path, root)) ? read(path) : '');

const files = {
  css: [read('vendor/design-system/design-system.css'), read('styles.css')],
  html: read('index.html'),
  scripts: readdirSync(new URL('src/ui/', root)).map((file) => [file, read(`src/ui/${file}`)]),
  sprite: optional('icons.svg'),
  page: optional('designs/page.js'),
  pageHtml: optional('designs/index.html'),
};

test('the rules read the shared stylesheet and styles.css', () => {
  // LAY-4 reads the body rule of the app only when there are two sheets.
  assert.equal(files.css.length, 2);
});

test('the design system has rules to run', () => {
  assert.ok(RULES.length > 0);
});

for (const rule of RULES) test(rule.title, () => assert.deepEqual(rule.check(files), []));

test('styles.css has a top bar version of nav-bar and of app-header, and leaves the sheets to the design system (DSV-5)', () => {
  const app = read('styles.css');
  assert.match(app, /\/\* @extends nav-bar \*\//);
  assert.match(app, /\/\* @extends app-header \*\//);
  assert.doesNotMatch(app, /@extends sheet\b/);
});

test('the components of the app are documented in styles.css (DSV-3)', () => {
  const names = parseCatalog({ css: read('styles.css'), sprite: files.sprite }).components.map((part) => part.name);
  for (const name of ['swatch', 'strip', 'color-fields', 'swatch-grid', 'garment-picture', 'color-band', 'garment-detail', 'image-slider', 'image-grid', 'color-pick', 'outfits', 'look', 'combo-row', 'combo-head']) {
    assert.ok(names.includes(name), name);
  }
});

test('styles.css has the versions of a shared component: field for the selects of the garment form, switch, nav-bar, app-header, pane in Wardrobe, segmented in season-filter, wardrobe-cards, fit-pick, slot-pick and season-pick, list-group in settings (DSV-3)', () => {
  assert.deepEqual([...read('styles.css').matchAll(/\/\*\s*@extends\s+([\w-]+)/g)].map(([, name]) => name), ['field', 'segmented', 'switch', 'nav-bar', 'app-header', 'pane', 'segmented', 'segmented', 'segmented', 'segmented', 'list-group']);
});

test('the season and style filters are segmented switches of segments, the style one of five (OUT-16)', () => {
  const outfit = read('src/ui/outfit.js');
  assert.match(outfit, /chips\('segmented season-filter', SEASON_FILTERS/);
  assert.match(outfit, /chips\('segmented season-filter style-filter', STYLE_FILTERS/);
  assert.match(outfit, /className: 'segment', type: 'button'/);
  const css = read('styles.css');
  assert.match(css, /\.style-filter:has\(> \.segment:nth-child\(5\)\) \{\s*--segment-count: 5;/);
  assert.match(css, /\.style-filter:has\(> \.segment:nth-child\(5\)\[aria-pressed="true"\]\) \{\s*--segment-index: 4;/);
  assert.doesNotMatch(css, /\.season-filter > \.chip/);
});

test('below 600px the random outfit comes before the grid, in the reading order of the DOM (WAR-9)', () => {
  const css = read('styles.css');
  assert.match(css, /\.pane\.single:not\(\[data-detail\]\) > \.pane-list:has\(> \.wardrobe-side\) \{\s*display: flex;\s*flex-direction: column;/);
  assert.match(css, /\.wardrobe-side \{\s*order: -1;/);
  assert.match(css, /@media \(min-width: 600px\) \{\s*\.pane\.single:not\(\[data-detail\]\) > \.pane-list:has\(> \.wardrobe-side\) \{\s*display: revert-layer;\s*\}\s*\.wardrobe-side \{\s*order: 0;/);
});

test('no screen has a wordmark bar on a phone, and the header clears the status bar itself (NAV-4)', () => {
  for (const [name, text] of [['index.html', files.html], ['styles.css', read('styles.css')], ...files.scripts]) {
    assert.doesNotMatch(text, /phone-brand/, name);
  }
  assert.match(read('styles.css'), /\.app-header \{[^}]*padding-top: calc\(var\(--space-5\) \+ env\(safe-area-inset-top\)\);/);
});

test('a sheet body keeps its scroll, the installed app has its own rules, and phone fields are 16px (UX FORM-9, PWA-6, PWA-7, PWA-8)', () => {
  const app = read('styles.css');
  assert.match(app, /\.sheet-body\s*\{[^}]*overscroll-behavior:\s*contain/);
  assert.match(app, /@media \(display-mode: standalone\)/);
  assert.match(app, /--field-text: 1rem;/);
  assert.match(app, /\n  input,\s*select,\s*textarea\s*\{\s*font-size: var\(--field-text\)/);
  assert.match(app, /@media \(min-width: 840px\)\s*\{\s*input,\s*select,\s*textarea\s*\{\s*font-size: revert-layer/);
  assert.match(app, /\[data-pointer="coarse"\] \.image-slider > \.image-slider-prev/);
});

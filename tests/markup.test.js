import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CATALOGS } from '#i18n';
import { PAGES } from '#onboarding';
import { pathOf } from '#sections';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const body = html.slice(html.indexOf('<body'), html.indexOf('</body>'));

const textKeys = [...body.matchAll(/data-i18n="([^"]+)"/g)].map(([, key]) => key);
const attrKeys = [...body.matchAll(/data-i18n-attr="([^"]+)"/g)].flatMap(([, pairs]) =>
  pairs.split(',').map((pair) => pair.split(':')[1]));

test('the page has translated text and translated attributes', () => {
  assert.ok(textKeys.length > 0);
  assert.ok(attrKeys.length > 0);
});

test('each key of the page is in the Spanish catalog', () => {
  for (const key of [...textKeys, ...attrKeys]) assert.ok(Object.hasOwn(CATALOGS.es, key), key);
});

test('an element with a text key is empty in the markup', () => {
  for (const [, key, text] of body.matchAll(/data-i18n="([^"]+)"[^>]*>([^<]*)</g)) assert.equal(text.trim(), '', key);
});

test('the markup has no text of its own', () => {
  const visible = body
    .replace(/<svg[\s\S]*?<\/svg>/g, '')
    .replace(/<span class="chevron"[^>]*>[^<]*<\/span>/g, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[+\s]/g, '');
  assert.equal(visible, '');
  assert.doesNotMatch(body, /\s(aria-label|placeholder|title)="/);
});

test('the garment sheet has a veil, a dialog, a name field with the maximum length and the colour pick', () => {
  const [layer = ''] = body.match(/<div id="garment-sheet" class="sheet-layer"[\s\S]*?<\/form>\s*<\/div>/) ?? [];
  assert.match(layer, /<div id="garment-veil" class="sheet-veil">/);
  // The dialog role sits on the layer: a form may not take it (axe aria-allowed-role).
  assert.match(body, /<div id="garment-sheet" class="sheet-layer" role="dialog" aria-modal="true" aria-labelledby="garment-sheet-title" hidden>/);
  assert.match(layer, /<form id="garment-form" class="sheet" autocomplete="off">/);
  assert.match(layer, /<input id="garment-name"[^>]*maxlength="60"/);
  assert.match(layer, /<input id="garment-color-input"[^>]*type="color"/);
  assert.match(layer, /<div id="garment-swatches" class="swatch-grid">/);
});

test('the garment sheet has a head with its title and Close, a body, and Save in its foot', () => {
  const [layer = ''] = body.match(/<div id="garment-sheet" class="sheet-layer"[\s\S]*?<\/form>\s*<\/div>/) ?? [];
  assert.match(layer, /<header class="sheet-head"><h2 id="garment-sheet-title" class="sheet-title main"><\/h2><button id="garment-close" class="button tonal" type="button" data-i18n="action.close"><\/button><\/header>\s*<div class="sheet-body garment-form">/);
  assert.match(layer, /<footer class="sheet-foot"><button class="button primary wide" type="submit" data-i18n="action.save" aria-keyshortcuts="Control\+Enter"><\/button><button id="garment-discard" class="button outline garment-discard" type="button" data-i18n="editor.discard" aria-keyshortcuts="Escape"><\/button><\/footer>\s*<\/form>/);
});

test('the detail head has Back, then Previous and Next of the editor; the form has the notice and its two parts (WAR-13)', () => {
  assert.match(body, /<div class="garment-detail-head">\s*<button id="garment-back"[\s\S]*?<div id="garment-steps" class="cluster garment-steps">\s*<button id="garment-previous"[^>]*aria-keyshortcuts="Alt\+ArrowUp"[\s\S]*?<button id="garment-next"[^>]*aria-keyshortcuts="Alt\+ArrowDown"/);
  assert.match(body, /<div class="sheet-body garment-form">\s*<p id="garment-notice" class="garment-editor-notice" role="status" hidden><\/p>\s*<div class="garment-form-part">/);
  assert.equal(body.match(/<div class="garment-form-part">/g)?.length, 2);
});

test('the garment sheet has the slot as a photo picker, the size with its maximum length, the fit, the measures and Add measure (WAR-3)', () => {
  const [layer = ''] = body.match(/<div id="garment-sheet" class="sheet-layer"[\s\S]*?<\/form>\s*<\/div>/) ?? [];
  assert.match(layer, /<input id="garment-size"[^>]*maxlength="20"/);
  assert.match(layer, /<div id="garment-fit" class="segmented fit-pick" role="group"/);
  assert.match(layer, /<div class="field"><div id="garment-slot" class="segmented slot-pick" role="group" aria-labelledby="garment-slot-label"><\/div><span id="garment-slot-label" class="field-label" data-i18n="wardrobe.slot"><\/span><\/div>/);
  assert.doesNotMatch(layer, /<select id="garment-slot"/);
  assert.match(layer, /<div class="field"><div id="garment-season" class="segmented season-pick" role="group" aria-labelledby="garment-season-label"><\/div><span id="garment-season-label" class="field-label" data-i18n="wardrobe.season"><\/span><\/div>/);
  assert.doesNotMatch(layer, /<select id="garment-season"/);
  assert.match(layer, /<div id="garment-measures" class="measure-lines"><\/div>/);
  assert.match(layer, /<button id="garment-measure-add"[^>]*data-i18n="wardrobe.addMeasure"/);
});

test('the walkthrough has one drawing for each page, in the order of the pages', () => {
  const [layer = ''] = body.match(/<div id="onboarding"[\s\S]*?<input id="import-file"/) ?? [];
  const drawings = [...layer.matchAll(/<svg data-page="([^"]+)"/g)].map(([, page]) => page);
  assert.deepEqual(drawings, PAGES);
});

test('the walkthrough shows the app icon first, out of the page that changes, with no text', () => {
  const [, layer = ''] = body.match(/<div id="onboarding"[^>]*>\s*([\s\S]*?)<div id="onboarding-page"/) ?? [];
  assert.match(layer, /^<img class="onboarding-logo" src="\.\/icons\/logo\.png" alt="">\s*$/);
});

test('the walkthrough has Saltar and the next button in one bar at the bottom, Saltar first', () => {
  const [bar = ''] = body.match(/<div class="onboarding-actions">[\s\S]*?<\/div>/) ?? [];
  const buttons = [...bar.matchAll(/<button id="([^"]+)"/g)].map(([, id]) => id);
  assert.deepEqual(buttons, ['onboarding-skip', 'onboarding-next']);
  assert.doesNotMatch(body, /onboarding-top/);
});

test('the What\'s new sheet has a veil, a dialog with its title and Close, and a body (VER-22)', () => {
  const [layer = ''] = body.match(/<div id="whatsnew-sheet" class="sheet-layer"[\s\S]*?<\/section>\s*<\/div>/) ?? [];
  assert.match(layer, /<div id="whatsnew-veil" class="sheet-veil">/);
  assert.match(layer, /<section id="whatsnew" class="sheet" role="dialog" aria-modal="true" aria-labelledby="whatsnew-title">/);
  assert.match(layer, /<h2 id="whatsnew-title" class="sheet-title main" data-i18n="whatsNew.title"><\/h2><button id="whatsnew-close" class="button tonal" type="button" data-i18n="whatsNew.close"><\/button>/);
  assert.match(layer, /<div id="whatsnew-body" class="sheet-body whatsnew-body"><\/div>/);
});

test('Help in Settings has the What\'s new row after the introduction, hidden until there are notes (VER-23)', () => {
  assert.match(body, /<button id="show-onboarding"[^\n]*<\/button>\s*<button id="show-whatsnew" class="settings-row" type="button" hidden><span class="settings-row-label" data-i18n="settings.whatsNew"><\/span><span class="chevron" aria-hidden="true">›<\/span><\/button>/);
});


test('the account screens cover the app: Sign in with Google or offline, and Waiting for approval (ACC-2)', () => {
  const [layer = ''] = body.match(/<section id="auth" class="account" role="dialog" aria-modal="true"[\s\S]*?<\/section>/) ?? [];
  assert.match(layer, /<div id="login" class="account-page">/);
  assert.match(layer, /<h2 id="login-title" class="account-title" tabindex="-1" data-i18n="account.login.title">/);
  assert.match(layer, /<button id="login-google" class="button tonal wide" type="button"><svg class="icon small" aria-hidden="true"><use href="icons.svg#google"\/><\/svg>/);
  assert.match(layer, /<p id="login-error" class="input-help danger" role="alert" hidden><\/p>\s*<button id="login-offline" class="button accent" type="button" data-i18n="account.offline"><\/button>/);
  assert.match(layer, /<div id="waiting" class="account-page" hidden>/);
  assert.match(layer, /<h2 id="waiting-title" class="account-title" tabindex="-1" data-i18n="account.waiting.title">/);
  const buttons = [...layer.matchAll(/<button id="(waiting-[^"]+)"/g)].map(([, id]) => id);
  assert.deepEqual(buttons, ['waiting-check', 'waiting-logout']);
});

test('Settings has the Account group: the email and the last sync, and Log out, or Sign in with Google (ACC-8)', () => {
  const [group = ''] = body.match(/<div id="account-group" class="settings-section" hidden>[\s\S]*?<\/div>\s*<\/div>/) ?? [];
  assert.match(group, /data-i18n="settings.account"/);
  assert.match(group, /<span id="account-email" class="settings-row-label"><\/span>/);
  assert.match(group, /<div id="account-row" class="settings-row account-row"><span id="account-email" class="settings-row-label"><\/span><span id="account-sync" class="settings-row-value"><\/span><\/div>/);
  assert.match(group, /<button id="logout" class="settings-row" type="button">/);
  assert.match(group, /<button id="account-login" class="settings-row" type="button"><span class="settings-row-label" data-i18n="account.signIn"><\/span>/);
});

test('the offline note is the first child of main, a hidden status with the offline icon (SYNC-11)', () => {
  assert.match(body, /<main id="main" tabindex="-1">\s*<p id="sync-offline" class="sync-note" role="status" hidden><svg class="icon small" aria-hidden="true"><use href="icons.svg#offline"\/><\/svg><span data-i18n="sync.offline"><\/span><\/p>/);
});

test('Backup ends with Delete all data, a danger row with a chevron (SET-3)', () => {
  assert.match(body, /<button id="import" class="settings-row" type="button">.*?<\/button>\s*<button id="reset" class="settings-row danger" type="button"><span class="settings-row-label" data-i18n="settings.reset"><\/span><span class="chevron" aria-hidden="true">›<\/span><\/button>\s*<\/div>/);
});

test('the header has the title and the subtitle of the view (NAV-8)', () => {
  assert.match(body, /<h1 id="title" class="app-header-title" tabindex="-1"><\/h1>\s*<p id="subtitle" class="app-header-subtitle"><\/p>/);
});

test('Wardrobe has the grid of groups, the empty state, then the side with the random panel and the favourites (WAR-1, WAR-9, WAR-14)', () => {
  assert.match(body, /<div class="pane-list">\s*<div id="garment-groups" class="garment-groups"><\/div>\s*<div id="wardrobe-empty" class="empty-state" hidden>[\s\S]*?<\/div>\s*<div id="wardrobe-side" class="wardrobe-side">\s*<aside id="random-panel" class="random-panel" aria-labelledby="random-title" hidden><\/aside>\s*<section id="favourites" class="favourites" aria-labelledby="favourites-title" hidden><\/section>\s*<\/div>\s*<\/div>/);
  assert.doesNotMatch(body, /id="wardrobe-random"|id="random-outfit"|id="garment-list"|id="garment-detail-empty"|id="basics-panel"/);
});

test('the garment detail holds Back, the actions, the media, the info and the outfits, in that order (WAR-4)', () => {
  const detail = body.slice(body.indexOf('<article id="garment-detail"'), body.indexOf('</article>', body.indexOf('<article id="garment-detail"')));
  const order = ['garment-back', 'garment-steps', 'garment-actions', 'garment-media', 'garment-info', 'garment-outfits'].map((id) => detail.indexOf(`id="${id}"`));
  assert.ok(order.every((at) => at > 0), String(order));
  assert.deepEqual([...order].sort((a, b) => a - b), order);
  assert.match(detail, /id="garment-back"[^>]*>.*data-i18n="nav.wardrobe"/);
  const head = detail.slice(detail.indexOf('<div class="garment-detail-head">'), detail.indexOf('id="garment-media"'));
  assert.match(head, /<div id="garment-actions" class="cluster garment-detail-tools">/, 'the actions are in the head');
  assert.match(head, /<button id="garment-edit" class="button icon" type="button" data-i18n-attr="aria-label:action.edit"><svg class="icon" aria-hidden="true"><use href="icons.svg#edit"\/><\/svg><\/button>/);
  assert.match(head, /<a id="garment-open" class="button icon" target="_blank" rel="noopener noreferrer" data-i18n-attr="aria-label:wardrobe.openLink" hidden><svg class="icon" aria-hidden="true"><use href="icons.svg#external"\/><\/svg><\/a>/);
  assert.match(head, /<button id="garment-delete" class="button icon danger" type="button" data-i18n-attr="aria-label:action.delete"><svg class="icon" aria-hidden="true"><use href="icons.svg#trash"\/><\/svg><\/button>/);
});

test('the first element of the body is the skip link to main (UX NAV-13)', () => {
  assert.match(body, /^<body>\s*<a class="skip-link" href="#main" data-i18n="nav.skip"><\/a>/);
  assert.match(body, /<main id="main" tabindex="-1">/);
});

test('every select of the garment form sits in a labelled field (UX FORM-3)', () => {
  const [form = ''] = body.match(/<form id="garment-form"[\s\S]*?<\/form>/) ?? [];
  const selects = [...form.matchAll(/<select id="([^"]+)"/g)];
  assert.ok(selects.length > 0);
  for (const [, id] of selects) {
    assert.match(form, new RegExp(`<label class="field"( hidden)?><select id="${id}"[^>]*></select><span class="field-label" data-i18n="[^"]+"></span></label>`), id);
  }
});

test('the name field names its error line (UX FORM-2)', () => {
  assert.match(body, /<input id="garment-name"[^>]*aria-describedby="garment-name-error"/);
  assert.match(body, /<p id="garment-name-error" class="input-help danger" hidden><\/p>/);
});

test('each item of the navigation is a link to the path of its section (UX NAV-6)', () => {
  const items = [...body.matchAll(/<(\w+) class="nav-item"([^>]*)>/g)];
  assert.equal(items.length, 4);
  for (const [, tag, attrs] of items) {
    const [, view] = attrs.match(/data-view="(\w+)"/);
    assert.equal(tag, 'a', view);
    assert.match(attrs, new RegExp(`href="${pathOf(view).replace('.', '\\.')}"`), view);
  }
});

test('the not-found view links each section (UX NAV-8, NAV-9)', () => {
  const [view = ''] = body.match(/<section id="not-found"[\s\S]*?<\/section>/) ?? [];
  assert.match(view, /hidden/);
  for (const name of ['wardrobe', 'fill', 'combinations', 'settings']) assert.match(view, new RegExp(`href="${pathOf(name).replace('.', '\\.')}" data-view="${name}"`), name);
});

test('the confirm dialog has its question, its text, then Cancel and the action (UX TOUCH-10)', () => {
  const [dialog = ''] = body.match(/<dialog id="confirm"[\s\S]*?<\/dialog>/) ?? [];
  assert.match(dialog, /<form method="dialog"/);
  assert.match(dialog, /id="confirm-title"[\s\S]*id="confirm-text"[\s\S]*id="confirm-no"[^>]*value="no"[\s\S]*id="confirm-yes"[^>]*value="yes"/);
});

test('the add of Wardrobe floats as an icon-only fab with the name Add garment (NAV-6)', () => {
  const fab = body.match(/<button id="fab"[^>]*>[\s\S]*?<\/button>/)?.[0];
  assert.ok(fab, 'index.html has a #fab');
  assert.match(fab, /class="fab"/);
  assert.match(fab, /data-i18n-attr="aria-label:wardrobe\.add"/);
  assert.match(fab, /<use href="icons\.svg#plus"\/>/);
  assert.ok(body.indexOf('id="fab"') > body.indexOf('</main>'), 'the fab follows main');
  const sprite = readFileSync(new URL('../icons.svg', import.meta.url), 'utf8');
  assert.match(sprite, /<symbol id="plus"/);
});

test('below 600px the header shows no add: the fab is the add there (NAV-6)', () => {
  const css = readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
  assert.doesNotMatch(css, /\.app-header > \.header-add:not\(\[hidden\]\)/);
  assert.match(css, /body:has\(main \.pane\.single\[data-detail\]\) \.fab \{\s*display: none;/);
});

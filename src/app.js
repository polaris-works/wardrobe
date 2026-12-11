import { $, ui, off, shortcuts, state, storage, t, family, setRender, render, showToast, hideToast, toastAction, clickGuardUntil } from '#ui/context';
import { bind as bindNav, renderNav, syncHistory, setView } from '#ui/nav';
import { bind as bindWardrobe, renderWardrobe, leaveGarmentSheet, addNewGarment, stepEditor, escEditor } from '#ui/wardrobe';
import { keyAction, titleOf } from '#sections';
import { visibleSections } from '#modules';
import { bind as bindCombinations, renderCombinations } from '#ui/combinations';
import { bind as bindFill, renderFill, fillNow, candidateNow, nameOf } from '#ui/fill';
import { bind as bindSettings, applyLanguage, renderSettings } from '#ui/settings';
import { bind as bindInstall, renderInstall } from '#ui/install';
import { readVersion, renderVersion, offerUpdate } from '#ui/update';
import { bind as bindOnboarding, closeOnboarding, turnOnboarding } from '#ui/onboarding';
import { bind as bindWhatsNew, startWhatsNew, isWhatsNewOpen, closeWhatsNew } from '#ui/whatsnew';
import { bind as bindAccount, renderAccount, startAccount, goOnline, goOffline, goVisible, goStale, isAccountOpen, closeAccount, sessionNow } from '#ui/account';
import { isAsking } from '#ui/dialog';
import { readOAuthReturn } from '#session';
import { familyOf } from '#families';
import { findGarment } from '#garments';
import { countOutfits } from '#outfits';
import { outfitsOf } from '#ui/outfit';

// The return of the Google sign-in (ACC-4): `code`, `state` and `error` leave the URL at once.
const { oauth, clean } = readOAuthReturn(new URL(location.href));
if (oauth) history.replaceState(history.state, '', clean);

// The summary under the title of each view (NAV-8). An empty wardrobe has none.
const subtitle = () => {
  const { garments } = state;
  if (ui.view === 'settings') {
    const user = sessionNow()?.user;
    return user ? user.email || user.name : t('nav.local');
  }
  if (ui.view === 'fill') {
    const count = fillNow().length;
    return count ? t('fill.summary', { count }) : '';
  }
  if (garments.length === 0) return '';
  if (ui.view === 'combinations') {
    const { combinations } = familyOf(family);
    const wearable = combinations.filter(({ number }) => outfitsOf(number).length > 0).length;
    return t('combinations.summary', { wearable, total: combinations.length, family: t(`family.${family}`) });
  }
  const photos = garments.filter((garment) => garment.images.length > 0).length;
  const outfits = countOutfits(garments, { season: ui.season, family, of: outfitsOf });
  const total = familyOf(family).combinations.length;
  return t('wardrobe.summary', { garments: t('garments.count', { count: garments.length }), photos, outfits: t('combinations.count', { count: outfits }), total, family: t(`family.${family}`) });
};

// The name of the open detail: a garment of Wardrobe, a combination of Palettes or a Fill candidate (NAV-11).
const detailName = () => {
  if (ui.view === 'wardrobe' && ui.garmentId !== null) return findGarment(state, ui.garmentId)?.name ?? null;
  if (ui.view === 'combinations' && ui.combination !== null) return t('outfit.number', { number: ui.combination });
  if (ui.view === 'fill' && ui.candidate !== null) {
    const row = candidateNow();
    return row && nameOf(row);
  }
  return null;
};

const renderHeader = () => {
  // Below 840px an open garment shows with no title row: styles.css hides it (WAR-4).
  if (ui.notFound) {
    $('title').textContent = t('notFound.title');
    document.title = `${t('notFound.title')} - ${t('app.name')}`;
    $('subtitle').textContent = '';
    return;
  }
  $('title').textContent = t(`nav.${ui.view}`);
  document.title = titleOf({ view: ui.view, detail: detailName() }, t);
  $('subtitle').textContent = subtitle();
};

// The detail in view: its id, its heading and the list of the card or the row that opens it. The
// editor of the pane keeps its own focus (WAR-13).
const detailShown = () => {
  if (ui.view === 'wardrobe' && ui.garmentId !== null && !ui.pane) return { id: ui.garmentId, heading: '.garment-detail-title', list: 'garment-groups' };
  if (ui.view === 'combinations' && ui.combination !== null) return { id: ui.combination, heading: '.combo-head-title', list: 'combination-list' };
  if (ui.view === 'fill' && ui.candidate !== null) return { id: ui.candidate, heading: '#fill-info .garment-detail-title', list: 'fill-list' };
  return null;
};

// A detail that opens takes the focus on its heading; one that closes gives it back to the card or
// the row that opened it, else to the title of the view (NAV-11).
let shownBefore = null;
const moveFocus = () => {
  const shown = detailShown();
  if (shown?.id === shownBefore?.id) return;
  if (shown) document.querySelector(shown.heading)?.focus();
  else (document.querySelector(`#${shownBefore.list} [data-id="${CSS.escape(String(shownBefore.id))}"] button`) ?? $('title')).focus();
  shownBefore = shown;
};

const renderAll = () => {
  renderNav();
  renderHeader();
  renderWardrobe();
  renderFill();
  renderCombinations();
  $('settings').hidden = ui.view !== 'settings';
  renderSettings();
  renderVersion();
  renderInstall();
  renderAccount();
  // The not-found view shows alone (NAV-14).
  if (ui.notFound) document.querySelectorAll('main > section:not(#not-found), #header-add').forEach((node) => (node.hidden = true));
  syncHistory();
  moveFocus();
};
setRender(renderAll);
// The side sheets from 840px start below the header (DSV-6).
new ResizeObserver(([entry]) => {
  document.documentElement.style.setProperty('--header-height', `${Math.round(entry.borderBoxSize[0].blockSize)}px`);
}).observe(document.querySelector('.app-header'));

bindNav();
bindWardrobe();
bindFill();
bindCombinations();
bindSettings();
bindInstall();
bindOnboarding();
bindWhatsNew();
bindAccount();

document.addEventListener(
  'click',
  (event) => {
    if (Date.now() >= clickGuardUntil) return;
    event.preventDefault();
    event.stopPropagation();
  },
  true,
);

document.addEventListener('keydown', (event) => {
  // The confirm dialog answers its own keys: Esc dismisses it (NAV-15).
  if (isAsking()) return;
  // The account screens cover the app, the walkthrough too. Only Sign in over an open app closes (ACC-2).
  if (isAccountOpen()) {
    if (event.key === 'Escape') closeAccount();
    return;
  }
  if (ui.onboarding !== null) {
    if (event.key === 'Escape') closeOnboarding();
    else if (event.key === 'ArrowRight') turnOnboarding(1);
    else if (event.key === 'ArrowLeft') turnOnboarding(-1);
    return;
  }
  // The editor of the pane (WAR-13): Alt+↓/↑ move to the next or the previous garment, also from a
  // field; Ctrl or ⌘+Enter saves the form of the pane or of the sheet.
  if (ui.pane && event.altKey && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
    event.preventDefault();
    stepEditor(event.key === 'ArrowDown' ? 1 : -1);
    return;
  }
  if ((ui.pane || ui.sheetOpen) && (event.ctrlKey || event.metaKey) && event.key === 'Enter') {
    event.preventDefault();
    $('garment-form').requestSubmit();
    return;
  }
  if (event.key !== 'Escape') {
    // The section keys (NAV-9) act on the app only: not over a sheet or a dialog, not in a field.
    if (ui.sheetOpen || isWhatsNewOpen()) return;
    const inField = Boolean(event.target.closest?.('input, textarea, select, [contenteditable]'));
    const action = keyAction(
      { key: event.key, ctrl: event.ctrlKey, alt: event.altKey, meta: event.metaKey, inField },
      { sections: visibleSections(off), view: ui.view, shortcuts },
    );
    if (!action) return;
    event.preventDefault();
    if (action.view) setView(action.view);
    else addNewGarment();
    return;
  }
  if (isWhatsNewOpen()) {
    closeWhatsNew();
    return;
  }
  // The Esc that opens the confirm dialog must not also cancel it.
  if (ui.sheetOpen) {
    event.preventDefault();
    leaveGarmentSheet();
  }
  else if (ui.pane) escEditor();
  else if (ui.garmentId !== null || ui.combination !== null) {
    Object.assign(ui, { garmentId: null, combination: null });
    render();
  }
});

$('toast-action').addEventListener('click', () => {
  const action = toastAction;
  hideToast();
  action?.run();
});
$('toast-close').addEventListener('click', hideToast);

applyLanguage();
if (ui.onboarding !== null) $('onboarding-next').focus();
// The account and the sync (ACC-1, SYNC-3): the start refreshes the session and runs the sync; so do
// the `online` event and a return to the app.
startAccount(oauth);
window.addEventListener('online', goOnline);
window.addEventListener('offline', goOffline);
document.addEventListener('visibilitychange', goVisible);
// SYNC-12: a change of the stored garments or sync by another tab loads this tab again.
window.addEventListener('storage', goStale);
if (!storage) showToast(t('error.noStorage'));
// SW-16: the first worker to take control of a page with none makes the app work offline.
if (navigator.serviceWorker && !navigator.serviceWorker.controller) {
  navigator.serviceWorker.addEventListener('controllerchange', () => showToast(t('toast.offlineReady')), { once: true });
}
navigator.serviceWorker?.register('./sw.js').catch(() => {});
// The worker drops the cached images that no garment keeps any more (SW-14).
navigator.serviceWorker?.ready
  .then((registration) => registration.active?.postMessage({ type: 'images', urls: state.garments.flatMap((garment) => garment.images) }))
  .catch(() => {});
// Read once at the start: the worker answers from the cache, then stores the file of the next deploy.
readVersion('./version.json').then((running) => {
  ui.version.running = running;
  renderVersion();
  startWhatsNew(running);
  navigator.serviceWorker?.ready.then(offerUpdate).catch(() => {});
});

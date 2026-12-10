// Mockup only: just enough behaviour to click through the pages. Each nav item opens its page,
// a garment card opens the garment page, Back returns to the wardrobe, Add garment opens the sheet.
const PAGES = { wardrobe: 'wardrobe.html', fill: 'fill.html', combinations: 'palettes.html', settings: 'settings.html' };
const desktop = matchMedia('(min-width: 1024px)');

// From 1024px the one garment form is the editor of the open garment: it moves into the detail
// pane, and back into the sheet below 1024px. `?notice=changed|deleted` shows the sync notice.
const NOTICES = { changed: 'Changed on another device. Save keeps your version.', deleted: 'Deleted on another device. Save adds it again.' };
const hostForm = () => {
  const form = document.getElementById('garment-form');
  const detail = document.getElementById('garment-detail');
  if (!form || !detail?.closest('[data-detail]')) return;
  const pane = desktop.matches;
  detail.toggleAttribute('data-editor', pane);
  form.classList.toggle('sheet', !pane);
  form.classList.toggle('garment-editor', pane);
  if (pane) {
    form.removeAttribute('role');
    form.removeAttribute('aria-modal');
    document.getElementById('garment-actions').after(form);
  } else {
    form.setAttribute('role', 'dialog');
    form.setAttribute('aria-modal', 'true');
    document.getElementById('garment-sheet').append(form);
  }
  const notice = document.getElementById('garment-notice');
  const kind = new URLSearchParams(location.search).get('notice');
  notice.hidden = !NOTICES[kind];
  notice.textContent = NOTICES[kind] ?? '';
};
hostForm();
desktop.addEventListener('change', hostForm);

document.addEventListener('click', (event) => {
  const nav = event.target.closest('.nav-item[data-view]');
  if (nav) return location.assign(PAGES[nav.dataset.view]);
  if (event.target.closest('.garment-card-open')) return location.assign('wardrobe--garment.html');
  if (event.target.closest('.pane-back')) return location.assign('wardrobe.html');
  if (event.target.closest('#garment-edit')) return (document.getElementById('garment-sheet').hidden = false);
  if (event.target.closest('#header-add, #wardrobe-add')) return (document.getElementById('garment-sheet').hidden = false);
  if (event.target.closest('#garment-close, #garment-veil')) return (document.getElementById('garment-sheet').hidden = true);
});

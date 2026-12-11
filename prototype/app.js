// Mockup only: just enough behaviour to click through the pages. Each nav item opens its page,
// a garment card opens the garment page, a Fill row its candidate page, Back returns to the list, Add garment opens the sheet,
// Delete shows the Undo toast. The mockup panel's "offline ready" shows the toast of a first install.
// Delete all data, Import and closing the garment sheet with a draft ask in the confirm dialog.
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
    document.getElementById('garment-info').after(form);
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

// The toast. An Undo stays with a Close sign until the user closes it, takes it, or does something
// else (UX FORM-11); a toast with no action is a status that leaves on its own.
const toast = { el: document.getElementById('toast'), timer: 0, sticky: false };
const showToast = (text, action) => {
  const { el } = toast;
  if (!el) return;
  clearTimeout(toast.timer);
  document.getElementById('toast-text').textContent = text;
  const button = document.getElementById('toast-action');
  button.hidden = !action;
  button.textContent = action ?? '';
  document.getElementById('toast-close').hidden = !action;
  toast.sticky = Boolean(action);
  el.hidden = false;
  if (!action) toast.timer = setTimeout(hideToast, 4000);
};
const hideToast = () => {
  if (toast.el) toast.el.hidden = true;
  toast.sticky = false;
};

// The garment form: a name left empty shows its error under the field, not in a toast (UX FORM-2).
const nameError = (show) => {
  const input = document.getElementById('garment-name');
  document.getElementById('garment-name-error').hidden = !show;
  if (show) input.setAttribute('aria-invalid', 'true');
  else input.removeAttribute('aria-invalid');
  return input;
};
document.getElementById('garment-form')?.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!document.getElementById('garment-name').value.trim()) return nameError(true).focus();
  draft = false;
  document.getElementById('garment-sheet').hidden = true;
});
document.getElementById('garment-name')?.addEventListener('input', () => nameError(false));

// The confirm dialog takes the place of window.confirm (UX TOUCH-10, TOUCH-11, FORM-12). It answers
// true only for the named action; Cancel, Escape and a tap on the backdrop answer false.
const ask = ({ title, text = '', action, danger = false }) => new Promise((resolve) => {
  const dialog = document.getElementById('confirm');
  document.getElementById('confirm-title').textContent = title;
  document.getElementById('confirm-text').textContent = text;
  const yes = document.getElementById('confirm-yes');
  yes.textContent = action;
  yes.classList.toggle('danger', danger);
  dialog.returnValue = 'no';
  dialog.addEventListener('close', () => resolve(dialog.returnValue === 'yes'), { once: true });
  dialog.showModal();
});
document.getElementById('confirm')?.addEventListener('click', (event) => {
  if (event.target === event.currentTarget) event.currentTarget.close('no');
});
const ASKS = {
  reset: { title: 'Delete all data?', text: 'This deletes the garments and the preferences. Export a backup first to keep them.', action: 'Delete', danger: true },
  import: { title: 'Replace the data with the backup?', text: 'The garments of this device are replaced by the 17 of the file.', action: 'Replace', danger: true },
};

// The garment sheet remembers a change: closing it with a draft asks first (FORM-12).
let draft = false;
document.getElementById('garment-form')?.addEventListener('input', () => (draft = true));
const closeSheet = async () => {
  if (draft && !(await ask({ title: 'Discard changes?', text: 'The changes to this garment are lost.', action: 'Discard', danger: true }))) return;
  draft = false;
  document.getElementById('garment-sheet').hidden = true;
};

document.addEventListener('click', (event) => {
  if (toast.sticky && !event.target.closest('#toast')) hideToast();
  if (event.target.closest('#toast-action, #toast-close')) return hideToast();
  if (event.target.closest('#garment-delete')) return showToast('Garment deleted.', 'Undo');
  if (event.target.closest('[data-mock="offline-ready"]')) return showToast('Ready to use offline');
  const asking = event.target.closest('#reset, #import');
  if (asking) return ask(ASKS[asking.id]);
  const nav = event.target.closest('.nav-item[data-view]');
  if (nav) return location.assign(PAGES[nav.dataset.view]);
  if (event.target.closest('.garment-card-open')) return location.assign('wardrobe--garment.html');
  const chip = event.target.closest('.season-filter > .segment, .slot-pick > .segment, .season-pick > .segment');
  if (chip) return chip.parentElement.querySelectorAll('.segment').forEach((b) => b.setAttribute('aria-pressed', String(b === chip)));
  const show = event.target.closest('#fill-show .segment');
  if (show) {
    document.querySelectorAll('#fill-show .segment').forEach((b) => b.setAttribute('aria-pressed', String(b === show)));
    document.getElementById('fill-list').dataset.show = show.textContent === 'Photos' ? 'photos' : 'color';
    return;
  }
  if (event.target.closest('.fill-item')) return location.assign('fill--candidate.html');
  if (event.target.closest('#fill-back')) return location.assign('fill.html');
  if (event.target.closest('#fill-add')) return (document.getElementById('garment-sheet').hidden = false);
  if (event.target.closest('.pane-back')) return location.assign('wardrobe.html');
  if (event.target.closest('#garment-edit')) return (document.getElementById('garment-sheet').hidden = false);
  if (event.target.closest('#header-add, #fab, #wardrobe-add')) return (document.getElementById('garment-sheet').hidden = false);
  if (event.target.closest('#garment-close, #garment-veil')) return closeSheet();
});

// The favourites of the random panel (WAR-14): Save opens the alias form, an empty alias shows its
// error, a saved alias takes the place of Save, and Remove takes a favourite out of the list.
const favouriteForm = document.getElementById('favourite-form');
if (favouriteForm) {
  const alias = document.getElementById('favourite-alias');
  const error = document.getElementById('favourite-alias-error');
  const save = document.getElementById('favourite-save');
  const saved = document.getElementById('favourite-saved');
  const showForm = (open) => {
    favouriteForm.hidden = !open;
    save.hidden = open;
    error.hidden = true;
    alias.removeAttribute('aria-invalid');
    if (open) alias.focus();
    else save.focus();
  };
  save.addEventListener('click', () => showForm(true));
  document.getElementById('favourite-cancel').addEventListener('click', () => showForm(false));
  favouriteForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const name = alias.value.trim();
    if (!name) {
      error.hidden = false;
      alias.setAttribute('aria-invalid', 'true');
      alias.focus();
      return;
    }
    favouriteForm.hidden = true;
    saved.lastElementChild.textContent = name;
    saved.hidden = false;
    const list = document.querySelector('#favourites .outfits-list');
    const copy = list.firstElementChild.cloneNode(true);
    copy.querySelector('.look-alias').textContent = name;
    copy.querySelector('.look-remove').setAttribute('aria-label', `Remove ${name}`);
    list.prepend(copy);
  });
  document.getElementById('favourites').addEventListener('click', (event) => {
    const remove = event.target.closest('.look-remove');
    if (!remove) return;
    remove.closest('.look').remove();
    const section = document.getElementById('favourites');
    section.hidden = !section.querySelector('.look');
  });
}

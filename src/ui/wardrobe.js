import { addGarment, editGarment, deleteGarment, findGarment, sortGarments, brandsOf, toggleImage, makeMain, missingOf, measuresSet, detailBlocks, isWebUrl, shapeOf, SLOTS, SEASONS, FORMALITIES } from '#garments';
import { bindSheetDrag } from '#ds/sheet';
import { loadPageImages } from '#links';
import { COLORS, colorOf, nearestColor, parseColor } from '#palette';
import { outfitsWith, outfitKey, randomOutfit, countKey, fitsStyle } from '#outfits';
import { FITS, measuresOf } from '#measures';
import { suggestBrands } from '#brands';
import { $, el, ui, state, t, lang, textOf, apply, render, showToast, cards, matching, family, favourites, setFavourites } from '#ui/context';
import { ALIAS_MAX, favouriteOf, favouriteOutfits, saveFavourite, removeFavourite } from '#favourites';
import { openLayer, closeLayer } from '#ui/layer';
import { ask } from '#ui/dialog';
import { icon } from '#ui/controls';
import { swatch, remoteImage, renderOutfits, picture, smallPicture, colorBand, seasonFilter, styleFilter, outfitList, look, garmentsNow } from '#ui/outfit';
import { neighbour, leaveAction, escAction, syncAction } from '#editor';
import { atLeast } from '#device';

// From 1024px the detail pane is the editor of the garment (WAR-13); below it, the sheet.
const desktop = matchMedia(atLeast('desktop'));

const options = (select, values, prefix, chosen) =>
  select.replaceChildren(...values.map((value) => el('option', { value, textContent: t(`${prefix}.${value}`), selected: value === chosen })));

// Shows the colour of the sheet: its name, its place in the grid and, from a pick, the input.
const showColor = ({ fromInput = false } = {}) => {
  const color = ui.draftColor === null ? null : colorOf(ui.draftColor);
  $('garment-color-name').textContent = color ? color.name : t('wardrobe.colorNone');
  if (color && !fromInput) $('garment-color-input').value = color.hex;
  $('garment-swatches').querySelectorAll('[data-color]').forEach((button) => {
    button.setAttribute('aria-pressed', String(Number(button.dataset.color) === ui.draftColor));
  });
};

const clearColorText = () => {
  $('garment-color-text').value = '';
  $('garment-color-text').removeAttribute('aria-invalid');
};

// The Load images button: on for an http or https link, while no load runs.
const showLoad = () => {
  const button = $('garment-load');
  button.disabled = ui.loadingImages || !isWebUrl($('garment-link').value.trim());
  button.textContent = t(ui.loadingImages ? 'wardrobe.loading' : 'wardrobe.loadImages');
};

// The grid of the images that the sheet offers: a tap keeps or drops one; the star of a kept one
// makes it the main image (WAR-6).
const showImages = () => {
  const grid = $('garment-images');
  grid.hidden = ui.candidates.length === 0;
  grid.replaceChildren(...ui.candidates.map((url, index) => {
    const kept = ui.draftImages.includes(url);
    const pick = el('button', { className: 'image-grid-pick', type: 'button', onclick: () => {
      const { images, error } = toggleImage(ui.draftImages, url);
      if (error) showToast(textOf(error));
      ui.draftImages = images;
      showImages();
    } }, [remoteImage(url, 'image-grid-img')]);
    pick.setAttribute('aria-pressed', String(kept));
    pick.setAttribute('aria-label', t('wardrobe.image', { number: index + 1 }));
    const item = el('div', { className: 'image-grid-item' }, [pick]);
    if (kept) {
      const main = ui.draftImages[0] === url;
      const star = el('button', { className: 'button icon toggle image-grid-main', type: 'button', onclick: () => {
        ui.draftImages = makeMain(ui.draftImages, url);
        showImages();
      } }, [icon('star')]);
      star.setAttribute('aria-pressed', String(main));
      star.setAttribute('aria-label', t(main ? 'wardrobe.main' : 'wardrobe.setMain'));
      item.append(star);
    }
    // An image that does not load is not offered.
    pick.firstChild.addEventListener('error', () => {
      if (!kept) item.hidden = true;
    });
    return item;
  }));
};

const offer = (urls) => {
  ui.candidates = [...new Set([...ui.candidates, ...urls])];
  showImages();
};

const loadImages = async () => {
  const link = $('garment-link').value.trim();
  ui.loadingImages = true;
  showLoad();
  const result = await loadPageImages(link);
  ui.loadingImages = false;
  if (!ui.sheetOpen && !ui.pane) return;
  showLoad();
  if (result.error) showToast(textOf(result.error));
  else offer(result.images);
};

const addImageUrl = () => {
  const url = $('garment-image-url').value.trim();
  if (!isWebUrl(url)) {
    showToast(t('error.imagesInvalid'));
    return;
  }
  $('garment-image-url').value = '';
  const { images, error } = ui.draftImages.includes(url) ? { images: ui.draftImages } : toggleImage(ui.draftImages, url);
  if (error) showToast(textOf(error));
  ui.draftImages = images;
  offer([url]);
};

// The units that the sheet offers before the wardrobe has its own.
const UNITS = ['cm', 'mm', 'in', 'EU', 'US', 'UK'];

const number = (value, grouping = true) =>
  new Intl.NumberFormat(lang, { maximumFractionDigits: 3, useGrouping: grouping }).format(value);

// The price in euros, and a day or an instant, in the format of the language (WAR-4).
const money = (value) => new Intl.NumberFormat(lang, { style: 'currency', currency: 'EUR' }).format(value);
const day = (date) => new Intl.DateTimeFormat(lang, { dateStyle: 'medium' }).format(date);
const today = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60_000).toISOString().slice(0, 10);

const fillList = (id, values) => $(id).replaceChildren(...values.map((value) => el('option', { value })));

// The brands that start with the text of the brand field, at most MAX_BRAND_ROWS, in a list under the
// field; none while it is empty or when the text is already the one brand it gives (WAR-3). The app
// draws the list: the browsers did not show a datalist whose options change as the field is typed.
const MAX_BRAND_ROWS = 5;
const hideBrands = () => {
  $('garment-brands').hidden = true;
  $('garment-brands').replaceChildren();
  $('garment-brand').setAttribute('aria-expanded', 'false');
};
const showBrands = () => {
  const text = $('garment-brand').value;
  const brands = suggestBrands(brandsOf(state.garments), text).slice(0, MAX_BRAND_ROWS);
  const done = brands.length === 1 && brands[0].toLowerCase() === text.trim().toLowerCase();
  if (!brands.length || done) return hideBrands();
  $('garment-brands').replaceChildren(...brands.map((brand) => el('li', { role: 'option' }, [
    el('button', { type: 'button', className: 'list-row', textContent: brand, tabIndex: -1, onclick: () => pickBrand(brand) }),
  ])));
  $('garment-brands').hidden = false;
  $('garment-brand').setAttribute('aria-expanded', 'true');
};
const pickBrand = (brand) => {
  $('garment-brand').value = brand;
  hideBrands();
  $('garment-brand').focus();
};

// One line of the measures of the sheet: name, value and unit, and a button that removes it.
const measureLine = ({ name = '', value = '', unit = '' } = {}) => {
  const input = (props, list, label) => {
    const node = el('input', { type: 'text', placeholder: t(label), ...props });
    if (list) node.setAttribute('list', list);
    node.setAttribute('aria-label', t(label));
    return node;
  };
  const line = el('div', { className: 'measure-line' }, [
    input({ className: 'input measure-line-name', value: name, maxLength: 30 }, 'garment-measure-names', 'wardrobe.measureName'),
    input({ className: 'input measure-line-value', value: value === '' ? '' : number(value, false), inputMode: 'decimal' }, null, 'wardrobe.measureValue'),
    input({ className: 'input measure-line-unit', value: unit, maxLength: 10 }, 'garment-units', 'wardrobe.unit'),
  ]);
  const remove = el('button', { className: 'button icon', type: 'button', onclick: () => line.remove() }, [icon('trash')]);
  remove.setAttribute('aria-label', t('wardrobe.removeMeasure'));
  line.append(remove);
  return line;
};

const readMeasures = () =>
  [...$('garment-measures').querySelectorAll('.measure-line')].map((line) => ({
    name: line.querySelector('.measure-line-name').value,
    value: line.querySelector('.measure-line-value').value,
    unit: line.querySelector('.measure-line-unit').value,
  }));

// The icon of each fit: '' is not said.
const FIT_ICONS = { '': 'fit-unknown', good: 'check-circle', small: 'fit-small', large: 'fit-large' };

// The fits as one segmented control, an icon over a short label (WAR-3).
const showFit = () => {
  $('garment-fit').replaceChildren(
    ...FITS.map((fit) => {
      const segment = el('button', { className: 'segment', type: 'button' }, [
        icon(FIT_ICONS[fit]),
        el('span', { className: 'fit-pick-label', textContent: t(`fit.${fit || 'unknown'}`) }),
      ]);
      segment.setAttribute('aria-pressed', String(ui.draftFit === fit));
      segment.addEventListener('click', () => {
        ui.draftFit = fit;
        showFit();
        // The redraw drops the pressed button: the focus goes to its new one.
        $('garment-fit').children[FITS.indexOf(fit)].focus();
      });
      return segment;
    }),
  );
};

// The slots as one segmented control, the default shape photo of each over its name (WAR-3).
const showSlot = () => {
  $('garment-slot').replaceChildren(
    ...SLOTS.map((slot) => {
      const segment = el('button', { className: 'segment', type: 'button' }, [
        el('img', { className: 'slot-pick-photo', src: `icons/shapes/${shapeOf({ slot })}.png`, alt: '' }),
        el('span', { className: 'slot-pick-label', textContent: t(`slot.${slot}`) }),
      ]);
      segment.setAttribute('aria-pressed', String(ui.draftSlot === slot));
      segment.addEventListener('click', () => {
        ui.draftSlot = slot;
        showSlot();
        $('garment-slot').children[SLOTS.indexOf(slot)].focus();
        offerMeasures();
      });
      return segment;
    }),
  );
};

const SEASON_ICONS = { all: 'season-all', warm: 'season-warm', cold: 'season-cold' };

// The seasons as one segmented control, an icon over each name (WAR-3).
const showSeason = () => {
  $('garment-season').replaceChildren(
    ...SEASONS.map((season) => {
      const segment = el('button', { className: 'segment', type: 'button' }, [
        icon(SEASON_ICONS[season]),
        el('span', { className: 'season-pick-label', textContent: t(`season.${season}`) }),
      ]);
      segment.setAttribute('aria-pressed', String(ui.draftSeason === season));
      segment.addEventListener('click', () => {
        ui.draftSeason = season;
        showSeason();
        $('garment-season').children[SEASONS.indexOf(season)].focus();
      });
      return segment;
    }),
  );
};

// A new garment of a slot in use, with no measure written yet, gets the measure lines of that
// slot, empty (WAR-8).
const offerMeasures = () => {
  if (ui.editing) return;
  if (readMeasures().some((line) => line.name.trim() || line.value.trim())) return;
  const known = measuresOf(state.garments, ui.draftSlot);
  $('garment-measures').replaceChildren(...(known.length ? known : [{}]).map(measureLine));
};

// The fields of the form, as a save reads them.
const formFields = () => ({
  name: $('garment-name').value,
  slot: ui.draftSlot,
  season: ui.draftSeason,
  color: ui.draftColor,
  brand: $('garment-brand').value,
  reference: $('garment-reference').value,
  link: $('garment-link').value,
  images: ui.draftImages,
  buy_date: $('garment-buy-date').value,
  price: $('garment-price').value,
  size: $('garment-size').value,
  fit: ui.draftFit,
  measures: readMeasures(),
  formality: $('garment-formality').value === 'unknown' ? '' : $('garment-formality').value,
});

// The fields of the editor as it opened, and the garment it opened with: a draft differs from the
// first, a sync from the second (WAR-13).
let snapshot = '';
let opened = null;

const markDraft = () => {
  if (ui.pane) ui.draft = JSON.stringify(formFields()) !== snapshot;
};

// `garment` edits a garment; with none, `fill` gives the name, the slot, the season and the colour
// of a new one, such as a missing basic (WAR-10).
const fillForm = (garment, fill = null) => {
  const id = garment?.id ?? null;
  const base = garment ?? fill;
  ui.editing = id;
  ui.draftColor = base?.color ?? null;
  clearColorText();
  $('garment-sheet-title').textContent = t(id ? 'wardrobe.editTitle' : 'wardrobe.new');
  $('garment-name').value = base?.name ?? '';
  fieldError();
  $('garment-brand').value = garment?.brand ?? '';
  $('garment-reference').value = garment?.reference ?? '';
  hideBrands();
  $('garment-link').value = garment?.link ?? '';
  $('garment-image-url').value = '';
  ui.draftImages = [...(garment?.images ?? [])];
  ui.candidates = [...ui.draftImages];
  ui.loadingImages = false;
  showLoad();
  showImages();
  ui.draftSlot = base?.slot ?? 'top';
  showSlot();
  ui.draftSeason = base?.season ?? 'all';
  showSeason();
  // Kept in the hidden select while the rule is off, so that a save keeps the stored level (GAR-15).
  options($('garment-formality'), FORMALITIES.map((level) => level || 'unknown'), 'formality', base?.formality || 'unknown');
  $('garment-formality').closest('.field').hidden = !matching.formality;
  showColor();
  $('garment-buy-date').value = garment ? garment.buy_date : today();
  $('garment-buy-date').max = today();
  $('garment-price').value = garment?.price == null ? '' : number(garment.price, false);
  $('garment-size').value = garment?.size ?? '';
  ui.draftFit = garment?.fit ?? '';
  showFit();
  $('garment-measures').replaceChildren(...(garment?.measures.length ? garment.measures : [{}]).map(measureLine));
  const measures = state.garments.flatMap((each) => each.measures);
  fillList('garment-measure-names', [...new Set(measures.map((measure) => measure.name))].sort());
  fillList('garment-units', [...new Set([...measures.map((measure) => measure.unit).filter(Boolean), ...UNITS])]);
  offerMeasures();
  snapshot = JSON.stringify(formFields());
  opened = garment;
  ui.draft = false;
  ui.notice = null;
};

// The one form is the sheet, or from 1024px the editor in the detail pane; it moves with its values.
const hostForm = (where) => {
  const form = $('garment-form');
  const pane = where === 'pane';
  form.classList.toggle('sheet', !pane);
  form.classList.toggle('garment-editor', pane);
  // The pane hides the head and its h2, so a part title ranks under the page h1.
  form.querySelectorAll('.sheet-title.part').forEach((title) => title.setAttribute('aria-level', pane ? '2' : '3'));
  if (pane) $('garment-info').after(form);
  else $('garment-sheet').append(form);
};

const openSheet = (id = null, fill = null) => {
  hostForm('sheet');
  ui.pane = false;
  ui.sheetOpen = true;
  fillForm(id ? findGarment(state, id) : null, fill);
  render();
  $('garment-name').focus();
};

// The editor in the detail pane: `id` opens a garment, null a new one. `order` is the grid of the
// first open, kept while Next and Previous move through it.
const openPane = (id, order = sortGarments(state.garments).map((garment) => garment.id)) => {
  hostForm('pane');
  Object.assign(ui, { pane: true, sheetOpen: false, garmentId: id, detailImage: null, order });
  fillForm(id === null ? null : findGarment(state, id));
  render();
  if (id === null) $('garment-name').focus();
};

// An error that names a field shows under it, with aria-invalid; null clears it (UX FORM-2).
const fieldError = (error = null) => {
  const input = $('garment-name');
  $('garment-name-error').hidden = !error;
  $('garment-name-error').textContent = error ? textOf(error) : '';
  if (error) input.setAttribute('aria-invalid', 'true');
  else input.removeAttribute('aria-invalid');
};

// Saves the form, the edit of a garment or a new one, and closes nothing. In the editor a garment
// that a sync deleted under a draft is added again with its id (WAR-13). False keeps the error.
const saveForm = () => {
  const fields = formFields();
  const id = ui.editing;
  const savedId = id ?? crypto.randomUUID();
  const result = id !== null && (!ui.pane || findGarment(state, id)) ? editGarment(state, id, fields) : addGarment(state, fields, savedId);
  // Only the name has a line of its own; any other error is a toast.
  if (result.error?.field === 'name') {
    fieldError(result.error);
    $('garment-name').focus();
    return false;
  }
  if (result.error) return apply(result);
  // The render of the save fills the editor again from the saved garment.
  if (ui.pane) {
    Object.assign(ui, { draft: false, garmentId: savedId, notice: null });
    if (!ui.order.includes(savedId)) ui.order = sortGarments(result.state.garments).map((garment) => garment.id);
  }
  apply(result);
  return true;
};

// A move away from the editor saves a draft first (leaveAction); false: the save failed, stay.
export const leaveEditor = () => !ui.pane || leaveAction({ draft: ui.draft }) === 'go' || saveForm();

export const closePane = () => {
  Object.assign(ui, { pane: false, draft: false, garmentId: null, editing: null, notice: null });
};

// Next (1) or Previous (-1) in the order of the grid (WAR-13).
export const stepEditor = (way) => {
  if (!ui.pane || ui.editing === null) return;
  const id = neighbour(ui.order, ui.garmentId, way);
  if (id === null || !leaveEditor()) return;
  openPane(id, ui.order);
};

const discardEditor = () => {
  fillForm(opened);
  render();
};

// Esc in the editor drops a draft, else closes the pane (escAction).
export const escEditor = () => {
  if (escAction({ draft: ui.draft }) === 'discard') return discardEditor();
  closePane();
  render();
};

// Add garment and N: from 1024px in Wardrobe an empty editor in the pane, else the sheet (WAR-3).
export const addNewGarment = () => {
  if (!desktop.matches || ui.view !== 'wardrobe') return openSheet();
  if (leaveEditor()) openPane(null);
};

// A new garment filled with a suggestion of the Fill tab (FIL-7).
export const openNewGarment = (fields) => openSheet(null, fields);

export const closeGarmentSheet = () => {
  ui.sheetOpen = false;
  ui.editing = null;
  render();
};

// Close, Esc, the veil and a drag down: a sheet whose fields changed asks first (WAR-3).
export const leaveGarmentSheet = async () => {
  const changed = JSON.stringify(formFields()) !== snapshot;
  if (changed && !(await ask({ title: t('editor.discardAsk'), text: t('editor.discardText'), confirm: t('editor.discard'), danger: true }))) return;
  closeGarmentSheet();
};

const openGarment = (id) => {
  if (ui.pane && id !== null && id === ui.garmentId) return;
  if (!leaveEditor()) return;
  if (id !== null && desktop.matches) return openPane(id);
  closePane();
  ui.garmentId = id;
  ui.detailImage = null;
  render();
};

// A pick for the doc and the season filter in view; a change of either picks again (WAR-9).
const pickRandom = (except = null) => {
  ui.favouriteForm = null;
  ui.random = { garments: garmentsNow(), season: ui.season, matching, family, outfit: randomOutfit(garmentsNow(), { season: ui.season, match: matching, family, except }) };
};

// Picks another outfit than the one in view.
const anotherRandom = () => {
  pickRandom(ui.random?.outfit ? outfitKey(ui.random.outfit) : null);
  render();
};

const remove = (id) => {
  if (ui.garmentId === id) closePane();
  apply(deleteGarment(state, id), { undoText: t('toast.garmentDeleted') });
};

const fact = (term, value, className = 'garment-facts-item') => [el('div', { className }, [el('dt', { textContent: term }), el('dd', {}, [value])])];

// The link of a garment as its host name, opened in a new tab.
const linkOf = (url) => el('a', { className: 'garment-facts-link', href: url, target: '_blank', rel: 'noopener noreferrer', textContent: URL.canParse(url) ? new URL(url).hostname.replace(/^www\./, '') : url });

// The facts of each field of a card of the detail, in the formats of the language (WAR-4).
const FACTS = {
  brand: (garment) => fact(t('wardrobe.brand'), garment.brand),
  reference: (garment) => fact(t('wardrobe.reference'), garment.reference),
  price: (garment) => fact(t('wardrobe.price'), money(garment.price)),
  buy_date: (garment) => fact(t('wardrobe.buyDate'), day(new Date(`${garment.buy_date}T12:00:00`))),
  link: (garment) => fact(t('wardrobe.link'), linkOf(garment.link), 'garment-facts-item wide'),
  size: (garment) => fact(t('wardrobe.size'), garment.size),
  fit: (garment) => fact(t('wardrobe.fit'), t(`fit.${garment.fit}`)),
  measures: (garment) => measuresSet(garment).flatMap(({ name, value, unit }) => fact(name, `${number(value)}${unit ? ` ${unit}` : ''}`)),
  formality: (garment) => fact(t('wardrobe.formality'), t(`formality.${garment.formality}`)),
  season: (garment) => fact(t('wardrobe.season'), t(`season.${garment.season}`)),
  creation_date: (garment) => fact(t('wardrobe.added'), day(new Date(garment.creation_date))),
};

// The cards Product, Fit and Style of a detail, each with the facts that are set (WAR-4).
const blocks = (garment) => detailBlocks(garment).map(([block, fields]) => {
  const id = `garment-block-${block}`;
  const section = el('section', { className: 'garment-block' }, [
    el('h3', { id, className: 'garment-block-title', textContent: t(`wardrobe.block.${block}`) }),
    el('dl', { className: 'garment-facts' }, fields.flatMap((field) => FACTS[field](garment))),
  ]);
  section.setAttribute('aria-labelledby', id);
  return section;
});

// The outfits of a garment under the season and style filters: none when it does not fit the style (OUT-16).
const outfitsNow = (garment) => (fitsStyle(garment, ui.style) ? outfitsWith(garment, garmentsNow(), { season: ui.season, match: matching, family }) : []);

// The count of outfits of each garment, for one doc and the filters of now (WAR-1).
let counts = { garments: null, season: null, matching: null, family: null, byId: new Map() };
const outfitCount = (garment) => {
  if (counts.garments !== garmentsNow() || counts.season !== ui.season || counts.matching !== matching || counts.family !== family) {
    counts = { garments: garmentsNow(), season: ui.season, matching, family, byId: new Map() };
  }
  if (!counts.byId.has(garment.id)) counts.byId.set(garment.id, outfitsNow(garment).length);
  return counts.byId.get(garment.id);
};

const cardMeta = (garment) => {
  const count = outfitCount(garment);
  return [garment.brand, garment.size && t('wardrobe.sizeShort', { size: garment.size }), t(countKey(count), { count })].filter(Boolean).join(' · ');
};

// The marks of missing data, shown from 1024px (WAR-12). The visible line leaves out the image,
// which the Auto-generated pill already says; the screen-reader text names every field.
const cardMissing = (garment) => {
  const missing = missingOf(garment);
  if (!missing.length) return [];
  const line = (fields) => t('wardrobe.missing', { list: fields.map((field) => t(`missing.${field}`)).join(', ') });
  const shown = missing.filter((field) => field !== 'image');
  return [
    ...(shown.length ? [el('span', { className: 'garment-card-missing', textContent: line(shown), ariaHidden: 'true' })] : []),
    el('span', { className: 'garment-card-missing-label', textContent: line(missing) }),
  ];
};

// A card opens its garment; Delete is in the detail (WAR-2).
const card = (garment) => {
  const open = el('button', { className: 'garment-card-open', type: 'button', onclick: () => openGarment(garment.id) }, [
    smallPicture(garment, 'card', cards === 'color'),
    el('span', { className: 'garment-card-name', textContent: garment.name }),
    el('span', { className: 'garment-card-color' }, [swatch(garment.color, 'dot'), colorOf(garment.color).name]),
    el('span', { className: 'garment-card-meta', textContent: cardMeta(garment) }),
    ...cardMissing(garment),
  ]);
  const node = el('li', { className: 'garment-card' }, [open]);
  node.dataset.id = garment.id;
  return node;
};

// The garments by slot, in the order of SLOTS, each slot with its count (WAR-1).
const groups = () => {
  const sorted = sortGarments(state.garments);
  const list = SLOTS.map((slot) => sorted.filter((garment) => garment.slot === slot))
    .filter((list) => list.length)
    .map((list) => el('section', { className: 'garment-groups-group' }, [
      el('div', { className: 'garment-groups-head' }, [
        el('h2', { className: 'garment-groups-title', textContent: t(`slot.${list[0].slot}`) }),
        el('span', { className: 'garment-groups-count', textContent: t('garments.count', { count: list.length }) }),
      ]),
      el('ul', { className: 'garment-groups-grid' }, list.map(card)),
    ]));
  return list;
};

// The alias form of the random outfit (WAR-14). The field keeps its text in `ui.favouriteForm`, and
// renderWardrobe gives the focus and the caret back, so a render while it is open (a sync status)
// does not close the keyboard. A new pick closes the form.
const showFavouriteForm = (open) => {
  ui.favouriteForm = open ? { alias: '', error: null } : null;
  render();
  $(open ? 'favourite-alias' : 'favourite-save')?.focus();
};

const saveRandom = (event) => {
  event.preventDefault();
  const result = saveFavourite(favourites, ui.random.outfit, ui.favouriteForm.alias);
  if (result.error) {
    ui.favouriteForm = { ...ui.favouriteForm, error: result.error };
    render();
    $('favourite-alias').focus();
    return;
  }
  ui.favouriteForm = null;
  if (!setFavourites(result.doc)) showToast(t('error.notSaved'));
  $('random-again')?.focus();
};

const favouriteForm = () => {
  const { alias, error } = ui.favouriteForm;
  const input = el('input', { id: 'favourite-alias', className: 'input field-input', type: 'text', maxLength: ALIAS_MAX, required: true, value: alias, placeholder: t('favourites.alias') });
  input.addEventListener('input', () => { ui.favouriteForm.alias = input.value; });
  input.setAttribute('aria-describedby', 'favourite-alias-error');
  if (error) input.setAttribute('aria-invalid', 'true');
  const form = el('form', { className: 'favourite-form', noValidate: true }, [
    el('label', { className: 'field' }, [input, el('span', { className: 'field-label', textContent: t('favourites.alias') })]),
    el('p', { id: 'favourite-alias-error', className: 'input-help danger', textContent: error ? textOf(error) : '', hidden: !error }),
    el('div', { className: 'cluster' }, [
      el('button', { className: 'button primary', type: 'submit', textContent: t('favourites.save') }),
      el('button', { className: 'button quiet', type: 'button', textContent: t('action.cancel'), onclick: () => showFavouriteForm(false) }),
    ]),
  ]);
  form.addEventListener('submit', saveRandom);
  return form;
};

// Another, then Save, or the alias of the look in view when it is a favourite (WAR-14).
const randomActions = (outfit) => {
  const saved = favouriteOf(favourites, outfit);
  const save = el('button', { id: 'favourite-save', className: 'button quiet', type: 'button', onclick: () => showFavouriteForm(true) }, [icon('star'), el('span', { textContent: t('favourites.save') })]);
  return el('div', { className: 'cluster random-panel-actions' }, [
    el('button', { id: 'random-again', className: 'button outline', type: 'button', textContent: t('wardrobe.randomAgain'), onclick: anotherRandom }),
    ...(saved ? [el('span', { className: 'random-panel-saved' }, [icon('star'), el('span', { textContent: saved.alias })])] : ui.favouriteForm ? [] : [save]),
  ]);
};

// The random outfit beside the grid, or after it below 1024px (WAR-9).
const randomPanel = () => {
  const { outfit } = ui.random;
  const saved = outfit && favouriteOf(favourites, outfit);
  return [
    el('div', { className: 'random-panel-head' }, [el('h2', { id: 'random-title', className: 'random-panel-title', textContent: t('wardrobe.random') }), seasonFilter(), styleFilter()]),
    outfitList(outfit ? [outfit] : [], t('wardrobe.noRandom'), { colorOnly: cards === 'color' }),
    ...(outfit ? [randomActions(outfit)] : []),
    ...(outfit && ui.favouriteForm && !saved ? [favouriteForm()] : []),
  ];
};

const removeSaved = async (key, alias) => {
  if (!(await ask({ title: t('favourites.removeTitle', { alias }), confirm: t('favourites.remove'), danger: true }))) return;
  if (!setFavourites(removeFavourite(favourites, key))) showToast(t('error.notSaved'));
  // The trash button is gone with its look.
  $('random-again')?.focus();
};

// The favourites under the random panel, newest first (WAR-14).
const favouritesBlock = (shown) => [
  el('h2', { id: 'favourites-title', className: 'random-panel-title', textContent: t('favourites.title') }),
  el('ul', { className: 'outfits-list' }, shown.map(({ key, alias, outfit }) => look(outfit, { colorOnly: cards === 'color', alias, onRemove: () => removeSaved(key, alias) }))),
];

// The media of a detail: the image shown large, the band of its colour and, with two images or
// more, the strip of all of them, where a tap on one shows it large (WAR-4).
const sliderArrow = (className, label, onclick) => {
  const button = el('button', { className, type: 'button', onclick }, [icon('back')]);
  button.setAttribute('aria-label', t(label));
  return button;
};

// The media of a detail: the picture and the colour band; with two or more images, a slider that a
// swipe or an arrow moves, and the place of the shown image in the band (WAR-4). The shown image
// stays across renders in `ui.detailImage`.
const media = (garment) => {
  const { images } = garment;
  const band = colorBand(garment.color);
  if (images.length < 2) return [picture(garment, 'hero'), band];
  const count = el('span', { className: 'image-slider-count' });
  band.append(count);
  const track = el('div', { className: 'image-slider-track' }, images.map((url) => picture(garment, 'hero', url)));
  const go = (step) => track.scrollBy({ left: step * track.clientWidth, behavior: 'smooth' });
  const prev = sliderArrow('image-slider-prev', 'wardrobe.prevImage', () => go(-1));
  const next = sliderArrow('image-slider-next', 'wardrobe.nextImage', () => go(1));
  const show = (index) => {
    count.textContent = t('wardrobe.imageCount', { index: index + 1, count: images.length });
    prev.disabled = index === 0;
    next.disabled = index === images.length - 1;
    ui.detailImage = images[index];
  };
  track.addEventListener('scroll', () => {
    if (track.clientWidth) show(Math.min(images.length - 1, Math.round(track.scrollLeft / track.clientWidth)));
  }, { passive: true });
  const start = Math.max(0, images.indexOf(ui.detailImage));
  show(start);
  // The track has a width once it is in the page.
  requestAnimationFrame(() => { track.scrollLeft = start * track.clientWidth; });
  return [el('div', { className: 'image-slider' }, [track, prev, next]), band];
};

const info = (garment) => [
  el('h2', { className: 'garment-detail-title', tabIndex: -1, textContent: garment.name }),
  el('p', { className: 'garment-detail-meta', textContent: t(`slot.${garment.slot}`) }),
  ...blocks(garment),
];

export const renderWardrobe = () => {
  const visible = ui.view === 'wardrobe';
  $('wardrobe').hidden = !visible;
  const some = state.garments.length > 0;
  $('wardrobe-empty').hidden = some;
  // The add is the fab below 600px and the button of the header from 600px (NAV-6). The add of the
  // empty state replaces both.
  $('header-add').hidden = !visible || ui.sheetOpen || !some;
  $('fab').hidden = $('header-add').hidden;
  let garment = ui.garmentId === null ? null : findGarment(state, ui.garmentId);
  // A sync never drops a draft of the editor (WAR-13, syncAction).
  if (ui.pane && ui.garmentId !== null) {
    const action = syncAction({ draft: ui.draft, exists: Boolean(garment) });
    if (action === 'refresh' && garment !== opened) fillForm(garment);
    else if (action === 'keep' && JSON.stringify(garment) !== JSON.stringify(opened)) ui.notice = 'editor.changedElsewhere';
    else if (action === 'orphan') {
      ui.notice = 'editor.deletedElsewhere';
      garment = opened;
    }
  }
  if (!garment) {
    if (ui.pane && ui.garmentId !== null) closePane();
    ui.garmentId = null;
  }
  // The random outfit is picked at the first render, and again on a change of the doc or the filter.
  if (!some) ui.random = null;
  else if (!ui.random || ui.random.garments !== garmentsNow() || ui.random.season !== ui.season || ui.random.matching !== matching || ui.random.family !== family) pickRandom();
  // Below 840px the detail of a garment shows alone; from 840px it stands beside the grid (LAY-3, WAR-4).
  const editor = ui.pane && visible;
  if (garment || editor) $('wardrobe').dataset.detail = '';
  else delete $('wardrobe').dataset.detail;
  $('garment-groups').hidden = !some;
  $('garment-groups').replaceChildren(...(some && visible ? groups() : []));
  $('random-panel').hidden = !some;
  const typing = document.activeElement?.id === 'favourite-alias' ? document.activeElement : null;
  $('random-panel').replaceChildren(...(some && visible && !garment ? randomPanel() : []));
  if (typing && $('favourite-alias')) {
    $('favourite-alias').focus();
    $('favourite-alias').setSelectionRange(typing.selectionStart, typing.selectionEnd);
  }
  const shown = some && visible && !garment ? favouriteOutfits(favourites, state.garments) : [];
  $('favourites').hidden = !shown.length;
  $('favourites').replaceChildren(...(shown.length ? favouritesBlock(shown) : []));
  $('garment-media').replaceChildren(...(garment ? media(garment) : []));
  $('garment-info').replaceChildren(...(garment ? info(garment) : []));
  $('garment-actions').hidden = !garment;
  $('garment-open').hidden = !garment?.link;
  if (garment?.link) $('garment-open').href = garment.link;
  $('garment-outfits').hidden = !garment;
  if (garment && visible) {
    const outfits = outfitsNow(garment);
    renderOutfits($('garment-outfits'), t('wardrobe.outfits'), outfits, t('wardrobe.noOutfits'));
  }
  $('garment-detail').toggleAttribute('data-editor', editor);
  $('garment-notice').hidden = !ui.notice;
  $('garment-notice').textContent = ui.notice ? t(ui.notice) : '';
  // Next and Previous: none on a new garment, off at an end of the grid.
  $('garment-steps').hidden = ui.editing === null;
  $('garment-previous').disabled = neighbour(ui.order, ui.garmentId, -1) === null;
  $('garment-next').disabled = neighbour(ui.order, ui.garmentId, 1) === null;
  $('garment-sheet').hidden = !ui.sheetOpen;
  // Every open and close of the sheet passes here, also the move across 1024px (NAV-12).
  if (ui.sheetOpen) openLayer($('garment-sheet'), document.activeElement);
  else closeLayer($('title'), $('garment-sheet'));
};

export const bind = () => {
  $('header-add').addEventListener('click', addNewGarment);
  $('fab').addEventListener('click', addNewGarment);
  $('wardrobe-add').addEventListener('click', addNewGarment);
  $('garment-previous').addEventListener('click', () => stepEditor(-1));
  $('garment-next').addEventListener('click', () => stepEditor(1));
  $('garment-discard').addEventListener('click', discardEditor);
  // A click too: the fit, a swatch, an image or a removed measure line change no field value.
  ['input', 'change', 'click'].forEach((type) => $('garment-form').addEventListener(type, markDraft));
  // Across 1024px the editor and its draft move to the sheet, and an open garment back to the pane.
  desktop.addEventListener('change', () => {
    if (!desktop.matches && ui.pane) {
      hostForm('sheet');
      Object.assign(ui, { pane: false, sheetOpen: true });
      render();
    } else if (desktop.matches && ui.garmentId !== null && !ui.sheetOpen && ui.view === 'wardrobe') openPane(ui.garmentId);
  });
  $('garment-veil').addEventListener('click', leaveGarmentSheet);
  $('garment-close').addEventListener('click', leaveGarmentSheet);
  bindSheetDrag($('garment-sheet'), { close: leaveGarmentSheet });
  $('garment-back').addEventListener('click', () => openGarment(null));
  $('garment-edit').addEventListener('click', () => openSheet(ui.garmentId));
  $('garment-delete').addEventListener('click', () => remove(ui.garmentId));
  // The grid of the palette: built once, the names are data (PAL-2).
  $('garment-swatches').replaceChildren(...COLORS.map(({ id, name, hex }) => {
    const button = el('button', { className: 'swatch-grid-item', type: 'button', onclick: () => {
      ui.draftColor = id;
      clearColorText();
      showColor();
    } });
    button.dataset.color = id;
    button.style.background = hex;
    button.setAttribute('aria-label', name);
    return button;
  }));
  $('garment-color-input').addEventListener('input', (event) => {
    const id = nearestColor(event.target.value);
    if (id === null) return;
    ui.draftColor = id;
    clearColorText();
    showColor({ fromInput: true });
  });
  // A typed hex, rgb or hsl colour takes the nearest palette colour (PAL-4, WAR-3).
  $('garment-color-text').addEventListener('input', (event) => {
    const hex = parseColor(event.target.value);
    if (hex === null && event.target.value.trim() !== '') event.target.setAttribute('aria-invalid', 'true');
    else event.target.removeAttribute('aria-invalid');
    if (hex === null) return;
    ui.draftColor = nearestColor(hex);
    showColor();
  });
  $('garment-name').addEventListener('input', () => fieldError());
  $('garment-brand').addEventListener('input', showBrands);
  $('garment-brand').addEventListener('keydown', (event) => { if (event.key === 'Escape' && !$('garment-brands').hidden) { event.stopPropagation(); hideBrands(); } });
  $('garment-brand').addEventListener('blur', (event) => { if (!$('garment-brands').contains(event.relatedTarget)) hideBrands(); });
  // A press on a suggestion keeps the focus in the field, so the blur does not hide the list first.
  $('garment-brands').addEventListener('pointerdown', (event) => event.preventDefault());
  $('garment-link').addEventListener('input', showLoad);
  $('garment-measure-add').addEventListener('click', () => {
    const line = measureLine();
    $('garment-measures').append(line);
    line.querySelector('input').focus();
  });
  $('garment-load').addEventListener('click', loadImages);
  $('garment-image-add').addEventListener('click', addImageUrl);
  $('garment-image-url').addEventListener('keydown', (event) => {
    if (event.key !== 'Enter') return;
    event.preventDefault();
    addImageUrl();
  });
  $('garment-form').addEventListener('submit', (event) => {
    event.preventDefault();
    if (saveForm() && !ui.pane) closeGarmentSheet();
  });
};

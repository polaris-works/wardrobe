import { mainImage, shapeOf } from '#garments';
import { colorOf, inkOn } from '#palette';
import { SEASON_FILTERS, STYLE_FILTERS, countKey, fitsStyle, outfitsFor } from '#outfits';
import { el, ui, state, t, render, matching, family } from '#ui/context';
import { inBand } from '#matching';
import { icon } from '#ui/controls';

// The garments of the doc under the style filter of now (OUT-16), the same array until either changes.
let styled = { garments: null, style: null, list: [] };
export const garmentsNow = () => {
  if (styled.garments !== state.garments || styled.style !== ui.style) {
    styled = { garments: state.garments, style: ui.style, list: state.garments.filter((garment) => fitsStyle(garment, ui.style)) };
  }
  return styled.list;
};

// The outfits of each combination of some garments (the doc, or `garmentsNow()` for Wardrobe and
// Fill) under the season filter of now, computed once each. The header and Combinations read them
// at each render; a new doc or a new filter starts again.
const caches = new WeakMap();
export const outfitsOf = (number, garments = state.garments) => {
  let cache = caches.get(garments);
  if (!cache || cache.season !== ui.season || cache.matching !== matching || cache.family !== family) {
    cache = { season: ui.season, matching, family, outfits: new Map() };
    caches.set(garments, cache);
  }
  if (!cache.outfits.has(number)) cache.outfits.set(number, outfitsFor(number, garments, { season: ui.season, match: matching, family }));
  return cache.outfits.get(number);
};

// A block of one palette colour.
export const swatch = (colorId, variant = '') => {
  const node = el('span', { className: variant === 'dot' ? 'swatch dot' : 'swatch' });
  node.style.background = colorOf(colorId).hex;
  return node;
};

// A remote image: no referrer, since some shops refuse a request from another site.
export const remoteImage = (src, className) => el('img', { className, referrerPolicy: 'no-referrer', loading: 'lazy', decoding: 'async', alt: '', src });

// The photo of a shape of GAR-14, resolved against the page: the app is served under a path.
const shapePhoto = (shape) => new URL(`icons/shapes/${shape}.png`, document.baseURI).href;

// The picture of a garment: its main image (GAR-7), or `url`, on the photo ground. With no image,
// or when the image fails to load, it is the photo of its shape (GAR-14) in its colour, or with
// `shape: false` a field of its colour (WAR-11). `variant` is card, hero or worn (in a look). A
// card and a look have the name and the colour as text beside the picture, so there the picture
// is hidden from a screen reader; the hero names the garment and its colour.
export const picture = (garment, variant, url = mainImage(garment), { shape = true } = {}) => {
  const box = el('span', { className: variant === 'hero' ? 'garment-picture hero' : variant === 'worn' ? 'garment-picture worn' : 'garment-picture card' });
  const named = variant === 'hero';
  if (!named) box.setAttribute('aria-hidden', 'true');
  const field = () => {
    const color = colorOf(garment.color);
    if (shape) {
      const photo = el('span', { className: 'garment-shape-photo' });
      photo.style.color = color.hex;
      photo.style.setProperty('--shape', `url("${shapePhoto(shapeOf(garment))}")`);
      box.replaceChildren(photo, el('span', { className: 'garment-picture-tag', textContent: t('wardrobe.autoPicture') }));
    } else {
      box.replaceChildren();
      box.style.background = color.hex;
    }
    if (!named) return;
    box.setAttribute('role', 'img');
    box.setAttribute('aria-label', `${garment.name}, ${color.name}`);
  };
  if (!url) {
    field();
    return box;
  }
  const image = remoteImage(url, 'garment-picture-img');
  if (named) image.alt = garment.name;
  image.addEventListener('error', field, { once: true });
  box.append(image);
  return box;
};

// The picture of a card or a look: with `colorOnly`, the short field of its colour (WAR-11).
export const smallPicture = (garment, variant, colorOnly) => {
  if (!colorOnly) return picture(garment, variant);
  const box = picture(garment, variant, null, { shape: false });
  box.classList.add('field');
  return box;
};

// The colours of a combination as equal blocks in one row.
export const strip = (colors) =>
  el('span', { className: 'strip' }, colors.map((id) => {
    const block = el('span', { className: 'strip-block' });
    block.style.background = colorOf(id).hex;
    return block;
  }));

// A segmented switch over `values`, one segment pressed: the `key` of `ui` that they set.
const chips = (className, values, key, label, labelOf) => {
  const group = el('div', { className }, values.map((value) => {
    const button = el('button', { className: 'segment', type: 'button', textContent: labelOf(value), onclick: () => {
      ui[key] = value;
      render();
    } });
    button.setAttribute('aria-pressed', String(ui[key] === value));
    return button;
  }));
  group.setAttribute('role', 'group');
  group.setAttribute('aria-label', t(label));
  return group;
};

export const seasonFilter = () => chips('segmented season-filter', SEASON_FILTERS, 'season', 'wardrobe.season', (season) => t(`season.${season}`));

// The style filter of Wardrobe and Fill, under the season filter (OUT-16).
export const styleFilter = () =>
  chips('segmented season-filter style-filter', STYLE_FILTERS, 'style', 'wardrobe.formality', (style) => t(style === 'any' ? 'season.any' : `formality.${style}`));

// The text colour on a field of one palette colour (PAL-5).
const inkOf = (colorId) => inkOn(colorOf(colorId).hex);

// A band of the colour of a garment, with its name and its hex.
export const colorBand = (colorId) => {
  const { name, hex } = colorOf(colorId);
  const band = el('div', { className: 'color-band' }, [el('span', { textContent: name }), el('span', { className: 'color-band-hex', textContent: hex })]);
  band.style.background = hex;
  band.dataset.ink = inkOf(colorId);
  return band;
};

// The colours of a combination as tall fields, each with its name and its hex (CMB-3).
export const colorFields = (colors) =>
  el('div', { className: 'color-fields' }, colors.map((id) => {
    const { name, hex } = colorOf(id);
    const field = el('div', { className: 'color-fields-item' }, [el('span', { textContent: name }), el('span', { className: 'color-fields-hex', textContent: hex })]);
    field.style.background = hex;
    field.dataset.ink = inkOf(id);
    return field;
  }));

// One outfit as a look: its number, the exact mark and the mark of the contrast band, then its
// garments side by side, a neutral that completion added marked as such (WAR-5).
// With `colorOnly`, each picture is the field of its colour (WAR-11). The garment of id `marked`, a
// Fill candidate, is outlined and marked as one to add (FIL-10).
// A favourite (WAR-14) has its `alias` before the number and, with `onRemove`, Remove at the end.
const removeButton = (alias, onclick) => {
  const button = el('button', { className: 'button icon look-remove', type: 'button', onclick }, [icon('trash')]);
  button.setAttribute('aria-label', t('favourites.removeName', { alias }));
  return button;
};

export const look = (outfit, { colorOnly = false, marked = null, alias = null, onRemove = null } = {}) =>
  el('li', { className: 'look' }, [
    el('div', { className: 'look-head' }, [
      ...(alias ? [el('span', { className: 'look-alias', textContent: alias })] : []),
      el('span', { className: 'look-number', textContent: t('outfit.number', { number: outfit.combination }) }),
      ...(outfit.exact ? [el('span', { className: 'pill', textContent: t('outfit.exact') })] : []),
      ...(inBand(outfit.contrast, matching.contrast) ? [el('span', { className: 'pill', textContent: t(`outfit.contrast.${matching.contrast}`) })] : []),
      ...(onRemove ? [removeButton(alias, onRemove)] : []),
    ]),
    el('ul', { className: 'look-row' }, outfit.picks.map(({ garment, added }) => el('li', { className: garment.id === marked ? 'look-item candidate' : 'look-item' }, [
      smallPicture(garment, 'worn', colorOnly),
      el('span', { className: 'look-name', textContent: garment.name }),
      el('span', { className: 'look-color' }, [swatch(garment.color, 'dot'), colorOf(garment.color).name]),
      ...(added ? [el('span', { className: 'look-added', textContent: t('outfit.neutral') })] : []),
      ...(garment.id === marked ? [el('span', { className: 'look-added', textContent: t('fill.toAdd') })] : []),
    ]))),
  ]);

// The cards of some outfits, or the text of none.
export const outfitList = (outfits, empty, options = {}) =>
  outfits.length ? el('ul', { className: 'outfits-list' }, outfits.map((outfit) => look(outfit, options))) : el('p', { className: 'empty-state inline', textContent: empty });

// The outfits of a detail, then the cards or the text of none (WAR-5). The head holds the title and
// the count, with the season and style filters under it; with `inline`, the head holds the title and the filter.
// With `filter: false` there is no filter (the Fill list holds it); `marked` goes to each look.
export const renderOutfits = (box, title, outfits, empty, { inline = false, filter = true, marked = null } = {}) => {
  const heading = el('h2', { className: 'outfits-title', textContent: title });
  if (inline) {
    box.replaceChildren(el('div', { className: 'outfits-head' }, [heading, seasonFilter()]), outfitList(outfits, empty));
    return;
  }
  const count = outfits.length ? [el('span', { className: 'outfits-count', textContent: t(countKey(outfits.length), { count: outfits.length }) })] : [];
  box.replaceChildren(el('div', { className: 'outfits-head' }, [heading, ...count]), ...(filter ? [seasonFilter(), styleFilter()] : []), outfitList(outfits, empty, { marked }));
};

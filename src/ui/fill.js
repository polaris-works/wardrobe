import { fillSuggestions, candidateKey } from '#fill';
import { MAX_OUTFITS, outfitsWith } from '#outfits';
import { matchMax } from '#matching';
import { colorOf, distance } from '#palette';
import { familyOf } from '#families';
import { $, el, ui, t, matching, family, render, fillShow, setFillShow } from '#ui/context';
import { swatch, strip, seasonFilter, styleFilter, outfitsOf, garmentsNow, picture, colorBand, renderOutfits } from '#ui/outfit';
import { openNewGarment } from '#ui/wardrobe';

// The list of one doc and the season and style filters, computed once for each.
let cache = { garments: null, season: null, matching: null, family: null, list: [] };
export const fillNow = () => {
  const garments = garmentsNow();
  if (cache.garments !== garments || cache.season !== ui.season || cache.matching !== matching || cache.family !== family) {
    const list = fillSuggestions(garments, { season: ui.season, match: matching, family, of: (n) => outfitsOf(n, garments) });
    cache = { garments, season: ui.season, matching, family, list };
  }
  return cache.list;
};

export const nameOf = (s) => (s.kind === 'basic'
  ? t(`basic.${s.basic}`)
  : t('fill.setName', { slot: t(`slot.${s.slot}`), color: colorOf(s.color).name }));

// One palette that a Wada row completes: its number and its colours, the added one outlined.
const palette = (number, color) => {
  const colors = familyOf(family).combination(number);
  const bar = strip(colors);
  [...bar.children].forEach((block, i) => block.classList.toggle('new', distance(colors[i], color) <= matchMax(matching)));
  return el('span', { className: 'fill-palette' }, [el('span', { textContent: t('outfit.number', { number }) }), bar]);
};

const metaOf = (s) => [t(`slot.${s.slot}`), t(`season.${s.season}`)].join(' · ');

// The candidate of a row as a garment of the wardrobe, with no photo (FIL-10).
const CANDIDATE_ID = 'fill-candidate';
const garmentOf = (s) => ({ id: CANDIDATE_ID, name: nameOf(s), slot: s.slot, season: s.season, color: s.color, images: [] });

const openCandidate = (key) => {
  ui.candidate = key;
  render();
};

// The picture of a row (FIL-7): the shape photo of its candidate in its colour, or its swatch.
const rowPicture = (s) => {
  if (fillShow === 'color') return swatch(s.color);
  const box = picture(garmentOf(s), 'worn');
  box.classList.add('fill-picture');
  return box;
};

// A row: a tap opens the page of its candidate (FIL-7, FIL-10).
const row = (s) => {
  const name = nameOf(s);
  const item = el('li', { className: 'basics-panel-row' }, [el('button', { className: 'basics-panel-item fill-item', type: 'button', onclick: () => openCandidate(candidateKey(s)) }, [
    rowPicture(s),
    el('span', { className: 'basics-panel-name', textContent: name }),
    ...(s.gain > 0 ? [el('span', { className: 'fill-gain', textContent: t(s.gain >= MAX_OUTFITS ? 'fill.gainMax' : 'fill.gain', { count: s.gain }) })] : []),
    el('span', { className: 'basics-panel-meta', textContent: metaOf(s) }),
    ...(s.kind === 'basic' ? [el('span', { className: 'fill-tag', textContent: t('fill.basic') })] : []),
  ])]);
  item.dataset.id = candidateKey(s);
  return item;
};

// The open row, or null: a key that is no row of the list (a reload, a garment added) opens none.
export const candidateNow = () => (ui.candidate === null ? null : fillNow().find((s) => candidateKey(s) === ui.candidate) ?? null);

// The page of a candidate: its picture, name and tag, Add garment, and the outfits it gives (FIL-10).
const renderCandidate = (s) => {
  const garment = s && garmentOf(s);
  $('fill-media').replaceChildren(...(s ? [picture(garment, 'hero'), colorBand(s.color)] : []));
  $('fill-info').replaceChildren(...(s ? [
    el('h2', { className: 'garment-detail-title', tabIndex: -1, textContent: garment.name }),
    el('p', { className: 'garment-detail-meta', textContent: metaOf(s) }),
    ...(s.kind === 'basic' ? [el('div', { className: 'cluster fill-detail-tags' }, [el('span', { className: 'fill-tag', textContent: t('fill.basic') })])] : []),
    ...(s.completes.length ? [el('span', { className: 'fill-palettes' }, s.completes.map((n) => palette(n, s.color)))] : []),
  ] : []));
  $('fill-actions').hidden = !s;
  $('fill-outfits').hidden = !s;
  if (!s) return $('fill-outfits').replaceChildren();
  const outfits = outfitsWith(garment, garmentsNow(), { season: ui.season, match: matching, family });
  renderOutfits($('fill-outfits'), t('wardrobe.outfits'), outfits, t('wardrobe.noOutfits'), { filter: false, marked: CANDIDATE_ID });
};

// The switch of the row pictures, at the end of the season filter line (FIL-7).
const showSwitch = () => {
  const group = el('div', { className: 'segmented fill-show' }, ['photos', 'color'].map((value) => {
    const segment = el('button', { className: 'segment', type: 'button', textContent: t(value === 'color' ? 'wardrobe.cardsColor' : 'wardrobe.cardsPhotos'), onclick: () => {
      setFillShow(value);
      render();
    } });
    segment.setAttribute('aria-pressed', String(fillShow === value));
    return segment;
  }));
  group.setAttribute('role', 'group');
  group.setAttribute('aria-label', t('fill.show'));
  return group;
};

export const renderFill = () => {
  const visible = ui.view === 'fill';
  $('fill').hidden = !visible;
  const list = visible ? fillNow() : [];
  $('fill-filter').replaceChildren(...(visible ? [seasonFilter(), showSwitch(), styleFilter()] : []));
  $('fill-list').replaceChildren(...list.map(row));
  $('fill-empty').hidden = !visible || list.length > 0;
  const open = visible ? candidateNow() : null;
  if (!open) ui.candidate = null;
  // Below 840px the page shows alone; from 840px it stands beside the list (FIL-10).
  $('fill').toggleAttribute('data-detail', Boolean(open));
  renderCandidate(open);
};

export const bind = () => {
  $('fill-back').addEventListener('click', () => openCandidate(null));
  // Add garment does what a row did: the sheet of a new garment, filled with the row (FIL-7).
  $('fill-add').addEventListener('click', () => {
    const s = candidateNow();
    if (s) openNewGarment({ name: nameOf(s), slot: s.slot, season: s.season, color: s.color, formality: ui.style === 'any' ? '' : ui.style });
  });
};

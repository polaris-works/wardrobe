import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FAVOURITES_KEY, emptyFavourites, normalizeFavourites, saveFavourite, removeFavourite, favouriteOf, favouriteOutfits } from '#favourites';
import { outfitKey } from '#outfits';

const top = { id: 'a', name: 'Shirt', slot: 'top', season: 'all', color: 10 };
const bottom = { id: 'b', name: 'Jeans', slot: 'bottom', season: 'all', color: 20 };
const shoes = { id: 'c', name: 'Shoes', slot: 'shoes', season: 'all', color: 0 };
const outfit = {
  combination: 7,
  contrast: 5,
  picks: [{ garment: top, distance: 0 }, { garment: bottom, distance: 2 }, { garment: shoes, distance: 0, added: true }],
};
const garments = [top, bottom, shoes];
const saved = (alias = 'Office', doc = emptyFavourites()) => saveFavourite(doc, outfit, alias, '2026-12-11T10:00:00.000Z').doc;

test('the key and the empty doc', () => {
  assert.equal(FAVOURITES_KEY, 'wardrobe.favourites');
  assert.deepEqual(emptyFavourites(), { version: 1, favourites: [] });
});

test('saveFavourite trims the alias and keeps the picks by id', () => {
  const doc = saved('  Office  ');
  assert.deepEqual(doc.favourites, [{
    key: outfitKey(outfit),
    alias: 'Office',
    combination: 7,
    picks: [{ id: 'a', distance: 0, added: false }, { id: 'b', distance: 2, added: false }, { id: 'c', distance: 0, added: true }],
    contrast: 5,
    created: '2026-12-11T10:00:00.000Z',
  }]);
});

test('saveFavourite puts the newest first', () => {
  const other = { ...outfit, combination: 8 };
  const doc = saveFavourite(saved(), other, 'Weekend').doc;
  assert.deepEqual(doc.favourites.map((favourite) => favourite.alias), ['Weekend', 'Office']);
});

test('saveFavourite of a saved look keeps one favourite with the new alias', () => {
  const doc = saved('Dinner', saved('Office'));
  assert.deepEqual(doc.favourites.map((favourite) => favourite.alias), ['Dinner']);
});

test('saveFavourite refuses an alias of spaces or over 40 characters', () => {
  const doc = emptyFavourites();
  assert.deepEqual(saveFavourite(doc, outfit, '   '), { error: { key: 'favourites.aliasMissing' } });
  assert.deepEqual(saveFavourite(doc, outfit, 'x'.repeat(41)), { error: { key: 'favourites.aliasLong' } });
  assert.equal(saveFavourite(doc, outfit, 'x'.repeat(40)).doc.favourites.length, 1);
  assert.deepEqual(doc, emptyFavourites());
});

test('removeFavourite drops the favourite and leaves the input unchanged', () => {
  const doc = saved();
  assert.deepEqual(removeFavourite(doc, outfitKey(outfit)), emptyFavourites());
  assert.equal(doc.favourites.length, 1);
});

test('favouriteOf finds the favourite of an outfit', () => {
  assert.equal(favouriteOf(saved(), outfit).alias, 'Office');
  assert.equal(favouriteOf(emptyFavourites(), outfit), undefined);
});

test('normalizeFavourites keeps a valid doc and refuses an invalid one', () => {
  const doc = saved();
  assert.deepEqual(normalizeFavourites(JSON.parse(JSON.stringify(doc))), doc);
  assert.equal(normalizeFavourites(null), null);
  assert.equal(normalizeFavourites({ version: 2, favourites: [] }), null);
  assert.equal(normalizeFavourites({ version: 1, favourites: [{ ...doc.favourites[0], alias: '' }] }), null);
  assert.equal(normalizeFavourites({ version: 1, favourites: [{ ...doc.favourites[0], alias: 'x'.repeat(41) }] }), null);
  assert.equal(normalizeFavourites({ version: 1, favourites: [{ ...doc.favourites[0], picks: [{ distance: 0, added: false }] }] }), null);
  assert.equal(normalizeFavourites({ version: 1, favourites: [{ ...doc.favourites[0], picks: [] }] }), null);
});

test('favouriteOutfits rebuilds each outfit with the garments of the doc', () => {
  const [entry] = favouriteOutfits(saved(), garments);
  assert.equal(entry.alias, 'Office');
  assert.equal(entry.key, outfitKey(outfit));
  assert.equal(outfitKey(entry.outfit), outfitKey(outfit));
  assert.equal(entry.outfit.exact, false);
  assert.equal(entry.outfit.picks[2].added, true);
});

test('favouriteOutfits hides a favourite with a missing garment until it is back', () => {
  const doc = saved();
  assert.deepEqual(favouriteOutfits(doc, [top, shoes]), []);
  assert.equal(favouriteOutfits(doc, garments).length, 1);
});

test('favouriteOutfits keeps the saved marks after a colour change', () => {
  const [entry] = favouriteOutfits(saved(), [top, { ...bottom, color: 99 }, shoes]);
  assert.equal(entry.outfit.score, 2);
  assert.equal(entry.outfit.picks[1].garment.color, 99);
});

test('favouriteOutfits keeps the saved contrast, which leaves out an added neutral', () => {
  const doc = saveFavourite(emptyFavourites(), { ...outfit, contrast: 12 }, 'Office').doc;
  assert.equal(doc.favourites[0].contrast, 12);
  const [entry] = favouriteOutfits(doc, [top, { ...bottom, color: 99 }, shoes]);
  assert.equal(entry.outfit.contrast, 12);
});

test('normalizeFavourites refuses a favourite with no contrast', () => {
  const { contrast, ...rest } = saveFavourite(emptyFavourites(), { ...outfit, contrast: 12 }, 'Office').doc.favourites[0];
  assert.equal(normalizeFavourites({ version: 1, favourites: [rest] }), null);
});

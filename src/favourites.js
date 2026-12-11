import { keyOf } from '#storage';
import { outfitKey, outfitOf } from '#outfits';

// WAR-14: the favourite outfits of this device. Not synced; Delete all data clears them (SET-3).
export const FAVOURITES_KEY = keyOf('favourites');
export const ALIAS_MAX = 40;

export const emptyFavourites = () => ({ version: 1, favourites: [] });

const validPick = (pick) => typeof pick?.id === 'string' && pick.id !== '' && Number.isFinite(pick.distance) && typeof pick.added === 'boolean';

const validFavourite = (favourite) =>
  typeof favourite?.key === 'string'
  && typeof favourite.alias === 'string' && favourite.alias.trim() !== '' && favourite.alias.length <= ALIAS_MAX
  && Number.isInteger(favourite.combination)
  && Array.isArray(favourite.picks) && favourite.picks.length > 0 && favourite.picks.every(validPick)
  && Number.isFinite(favourite.contrast)
  && typeof favourite.created === 'string';

// A clean version 1 doc, or null.
export const normalizeFavourites = (data) => {
  if (typeof data !== 'object' || data === null || data.version !== 1 || !Array.isArray(data.favourites)) return null;
  if (!data.favourites.every(validFavourite)) return null;
  return {
    version: 1,
    favourites: data.favourites.map(({ key, alias, combination, picks, contrast, created }) => ({
      key, alias, combination, picks: picks.map(({ id, distance, added }) => ({ id, distance, added })), contrast, created,
    })),
  };
};

export const favouriteOf = (doc, outfit) => doc.favourites.find((favourite) => favourite.key === outfitKey(outfit));

// The look first, under its alias; a saved look keeps one favourite, with the new alias.
export const saveFavourite = (doc, outfit, alias, created = new Date().toISOString()) => {
  const name = alias.trim();
  if (!name) return { error: { key: 'favourites.aliasMissing' } };
  if (name.length > ALIAS_MAX) return { error: { key: 'favourites.aliasLong' } };
  const key = outfitKey(outfit);
  const picks = outfit.picks.map(({ garment, distance, added }) => ({ id: garment.id, distance, added: Boolean(added) }));
  // The contrast of the look as shown: an added neutral is not in it (OUT-14).
  const favourite = { key, alias: name, combination: outfit.combination, picks, contrast: outfit.contrast, created };
  return { doc: { ...doc, favourites: [favourite, ...doc.favourites.filter((other) => other.key !== key)] } };
};

export const removeFavourite = (doc, key) => ({ ...doc, favourites: doc.favourites.filter((favourite) => favourite.key !== key) });

// Each favourite as an outfit of the garments in `garments`; one with a missing garment is hidden,
// so the Undo of a garment delete brings it back. The saved distances and contrast keep the saved marks.
export const favouriteOutfits = (doc, garments) => {
  const byId = new Map(garments.map((garment) => [garment.id, garment]));
  return doc.favourites
    .filter((favourite) => favourite.picks.every((pick) => byId.has(pick.id)))
    .map(({ key, alias, combination, picks, contrast }) => ({
      key,
      alias,
      outfit: { ...outfitOf(combination, picks.map(({ id, distance, added }) => ({ garment: byId.get(id), distance, ...(added ? { added } : {}) }))), contrast },
    }));
};

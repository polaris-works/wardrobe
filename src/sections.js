// The sections, in the order of the bottom bar.
export const SECTIONS = ['wardrobe', 'fill', 'combinations', 'settings'];

// The length of a slide that changes the section or a page.
const SLIDE_MIN = 60;

// The way of a slide of `dx`, `dy` px (right and down are positive): 1 for a slide to the left,
// which goes forward, -1 for a slide to the right, 0 for a slide that is short or not horizontal.
export const slideDirection = (dx, dy) => {
  if (Math.abs(dx) < SLIDE_MIN || Math.abs(dx) < 2 * Math.abs(dy)) return 0;
  return dx < 0 ? 1 : -1;
};

// The section that a slide of `dx`, `dy` px goes to from `view`, in the order of `sections`: the
// next one on a slide to the left, the previous one on a slide to the right. Null for no slide,
// and at the first and the last section.
export const slideTo = (view, dx, dy, sections = SECTIONS) => {
  const way = slideDirection(dx, dy);
  const index = sections.indexOf(view);
  if (!way || index < 0) return null;
  return sections[index + way] ?? null;
};

// True when a slide of `dx`, `dy` px closes a detail that shows alone: a slide to the right
// (NAV-3).
export const slideBack = (dx, dy, detailAlone) => detailAlone && slideDirection(dx, dy) === -1;

// The way from `from` to `to` in the order of `sections`: 1 towards a later section, -1 towards
// an earlier one, 0 when there is no way.
export const direction = (from, to, sections = SECTIONS) => {
  const [a, b] = [sections.indexOf(from), sections.indexOf(to)];
  return a < 0 || b < 0 ? 0 : Math.sign(b - a);
};

// Whether an open detail shows alone, so that a slide right closes it (NAV-3): the detail of a
// garment, a combination or a Fill candidate below 840px; from 840px it stands beside its list.
export const detailAlone = ({ garment, combination, candidate = false }, wide) => (garment || combination || candidate) && !wide;

// What the history needs so that the Back of the phone closes an open detail (NAV-7): 'push' adds
// the entry of a detail that opened, 'back' leaves the entry of a detail that the app closed, null
// when the history already matches.
export const historyStep = (detailOpen, hasEntry) => {
  if (detailOpen && !hasEntry) return 'push';
  if (!detailOpen && hasEntry) return 'back';
  return null;
};

// Whether a pointer slides between the sections (NAV-2): a touch or a pen; a mouse drag selects.
export const slides = (pointerType) => pointerType === 'touch' || pointerType === 'pen';

// What a key does outside a field and with no modifier (NAV-9): `1` to `4` open the section at that
// place of `sections`, `N` opens the add of Wardrobe. Null for any other key, and for every key
// when the user turned the shortcuts off (`shortcuts: false`, SET-7).
export const keyAction = ({ key, ctrl, alt, meta, inField }, { sections, view, shortcuts = true }) => {
  if (!shortcuts || ctrl || alt || meta || inField) return null;
  if (/^[1-4]$/.test(key)) {
    const target = sections[Number(key) - 1];
    return target ? { view: target } : null;
  }
  if ((key === 'n' || key === 'N') && view === 'wardrobe') return { add: true };
  return null;
};

// The path of each section, relative to the deploy path (NAV-10). Wardrobe is the deploy path itself.
const PATHS = { wardrobe: '', fill: 'fill-wardrobe', combinations: 'palettes', settings: 'settings' };

// The relative URL of the section `view`.
export const pathOf = (view) => PATHS[view] || './';

// The section of the last segment of `pathname`: the empty segment, `wardrobe` and `index.html` give
// Wardrobe; null for a segment that is no section.
export const viewOf = (pathname) => {
  const segment = pathname.slice(pathname.lastIndexOf('/') + 1);
  if (segment === 'wardrobe' || segment === 'index.html') return 'wardrobe';
  return Object.keys(PATHS).find((view) => PATHS[view] === segment) ?? null;
};

// The title of the page (NAV-11): the open detail, if any, then the section and the app.
export const titleOf = ({ view, detail }, t) => {
  const section = `${t(`nav.${view}`)} - ${t('app.name')}`;
  return detail ? `${detail} · ${section}` : section;
};

// The query of an open detail (NAV-10): `?garment=<id>`, `?palette=<n>`, or none.
export const searchOf = ({ garmentId, combination, candidate = null }) => {
  if (garmentId !== null) return `?${new URLSearchParams({ garment: garmentId })}`;
  if (candidate !== null) return `?${new URLSearchParams({ candidate })}`;
  return combination !== null ? `?palette=${combination}` : '';
};

// The detail of a query (NAV-10); a palette that is no integer gives none.
export const detailOf = (search) => {
  const params = new URLSearchParams(search);
  const palette = params.get('palette');
  return { garmentId: params.get('garment'), combination: /^\d+$/.test(palette ?? '') ? Number(palette) : null, candidate: params.get('candidate') };
};

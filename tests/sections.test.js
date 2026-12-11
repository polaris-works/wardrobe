import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SECTIONS, direction, slideDirection, slideTo, slideBack, historyStep, detailAlone, slides, keyAction, pathOf, viewOf, titleOf, searchOf, detailOf } from '#sections';

// A longer list than the template's, so that a slide has a middle section to pass.
const FIVE = ['a', 'b', 'c', 'd', 'settings'];

test('SECTIONS has the order of the navigation', () => {
  assert.deepEqual(SECTIONS, ['wardrobe', 'fill', 'combinations', 'settings']);
});

test('slideDirection is 1 for a slide to the left and -1 for a slide to the right', () => {
  assert.equal(slideDirection(-80, 0), 1);
  assert.equal(slideDirection(80, 0), -1);
});

test('slideDirection is 0 for a short slide', () => {
  assert.equal(slideDirection(-59, 0), 0);
  assert.equal(slideDirection(59, 0), 0);
  assert.equal(slideDirection(0, 0), 0);
  assert.equal(slideDirection(-60, 0), 1);
});

test('slideDirection is 0 for a slide that is not horizontal', () => {
  assert.equal(slideDirection(-80, 41), 0);
  assert.equal(slideDirection(80, -120), 0);
  assert.equal(slideDirection(-80, 40), 1);
  assert.equal(slideDirection(80, -40), -1);
});

test('slideTo goes between the sections of the app, through fill and the combinations', () => {
  assert.equal(slideTo('wardrobe', -80, 0), 'fill');
  assert.equal(slideTo('fill', -80, 0), 'combinations');
  assert.equal(slideTo('combinations', -80, 0), 'settings');
  assert.equal(slideTo('settings', 80, 0), 'combinations');
  assert.equal(slideTo('combinations', 80, 0), 'fill');
  assert.equal(slideTo('fill', 80, 0), 'wardrobe');
  assert.equal(direction('wardrobe', 'combinations'), 1);
});

test('slideTo goes to the next section on a slide to the left', () => {
  assert.equal(slideTo('a', -80, 0, FIVE), 'b');
  assert.equal(slideTo('d', -80, 0, FIVE), 'settings');
});

test('slideTo goes to the previous section on a slide to the right', () => {
  assert.equal(slideTo('settings', 80, 0, FIVE), 'd');
  assert.equal(slideTo('b', 80, 0, FIVE), 'a');
});

test('slideTo stops at the first and at the last section', () => {
  assert.equal(slideTo('wardrobe', 200, 0), null);
  assert.equal(slideTo('settings', -200, 0), null);
});

test('slideTo ignores a short slide and a slide that is not horizontal', () => {
  assert.equal(slideTo('b', -59, 0, FIVE), null);
  assert.equal(slideTo('b', -80, 41, FIVE), null);
  assert.equal(slideTo('b', -80, -40, FIVE), 'c');
});

test('slideTo ignores a view that is not a section', () => {
  assert.equal(slideTo('other', -80, 0), null);
  assert.equal(slideTo('other', 80, 0), null);
});

test('direction is 1 towards a later section and -1 towards an earlier one', () => {
  assert.equal(direction('wardrobe', 'settings'), 1);
  assert.equal(direction('settings', 'wardrobe'), -1);
  assert.equal(direction('a', 'd', FIVE), 1);
});

test('direction is 0 for the same section and for a view that is not a section', () => {
  assert.equal(direction('wardrobe', 'wardrobe'), 0);
  assert.equal(direction('other', 'wardrobe'), 0);
  assert.equal(direction('wardrobe', 'other'), 0);
});

test('slideTo skips the sections that are not in the given list', () => {
  assert.equal(slideTo('a', -80, 0, ['a', 'c', 'settings']), 'c');
  assert.equal(slideTo('c', 80, 0, ['a', 'c', 'settings']), 'a');
});

test('slideBack is true for a slide to the right while a detail shows alone (NAV-3)', () => {
  assert.equal(slideBack(80, 0, true), true);
  assert.equal(slideBack(80, 10, true), true);
});

test('slideBack is false for a slide to the left, a short or vertical slide, or a detail beside its list (NAV-3)', () => {
  assert.equal(slideBack(-80, 0, true), false);
  assert.equal(slideBack(30, 0, true), false);
  assert.equal(slideBack(80, 60, true), false);
  assert.equal(slideBack(80, 0, false), false);
});

test('historyStep adds an entry when a detail opens with no entry of its own (NAV-7)', () => {
  assert.equal(historyStep(true, false), 'push');
});

test('historyStep goes back over the entry when a detail closes in the app (NAV-7)', () => {
  assert.equal(historyStep(false, true), 'back');
});

test('historyStep does nothing when the history already matches the detail (NAV-7)', () => {
  assert.equal(historyStep(true, true), null);
  assert.equal(historyStep(false, false), null);
});

test('a garment or a combination detail shows alone only below 840px (NAV-3)', () => {
  assert.equal(detailAlone({ garment: true, combination: false }, true), false);
  assert.equal(detailAlone({ garment: true, combination: false }, false), true);
  assert.equal(detailAlone({ garment: false, combination: true }, false), true);
  assert.equal(detailAlone({ garment: false, combination: true }, true), false);
  assert.equal(detailAlone({ garment: false, combination: false }, false), false);
});

test('a Fill candidate page shows alone only below 840px (NAV-3, FIL-10)', () => {
  assert.equal(detailAlone({ garment: false, combination: false, candidate: true }, false), true);
  assert.equal(detailAlone({ garment: false, combination: false, candidate: true }, true), false);
});

test('from 840px a slide right does not close a garment detail, which stands beside the grid (NAV-3)', () => {
  assert.equal(slideBack(120, 5, detailAlone({ garment: true, combination: false }, true)), false);
  assert.equal(slideBack(120, 5, detailAlone({ garment: true, combination: false }, false)), true);
});

test('the random panel is no detail, so it pushes no history entry (NAV-7)', () => {
  const open = { garment: false, combination: false };
  assert.equal(historyStep(open.garment || open.combination, false), null);
});

test('slides is true for a touch or a pen and false for a mouse (NAV-2)', () => {
  assert.equal(slides('touch'), true);
  assert.equal(slides('pen'), true);
  assert.equal(slides('mouse'), false);
});

test('keyAction maps 1 to 4 to the section at that place (NAV-9)', () => {
  assert.deepEqual(keyAction({ key: '2' }, { sections: SECTIONS, view: 'wardrobe' }), { view: 'fill' });
  assert.deepEqual(keyAction({ key: '1' }, { sections: SECTIONS, view: 'fill' }), { view: 'wardrobe' });
  assert.equal(keyAction({ key: '4' }, { sections: ['wardrobe', 'settings'], view: 'wardrobe' }), null);
});

test('keyAction maps N to the add of Wardrobe only in Wardrobe (NAV-9)', () => {
  assert.deepEqual(keyAction({ key: 'n' }, { sections: SECTIONS, view: 'wardrobe' }), { add: true });
  assert.deepEqual(keyAction({ key: 'N' }, { sections: SECTIONS, view: 'wardrobe' }), { add: true });
  assert.equal(keyAction({ key: 'n' }, { sections: SECTIONS, view: 'fill' }), null);
});

test('keyAction does nothing when the shortcuts are off, and a field still wins when on (SET-7)', () => {
  assert.equal(keyAction({ key: '2', inField: false }, { sections: SECTIONS, view: 'wardrobe', shortcuts: false }), null);
  assert.equal(keyAction({ key: 'n', inField: false }, { sections: SECTIONS, view: 'wardrobe', shortcuts: false }), null);
  assert.deepEqual(keyAction({ key: '2', inField: false }, { sections: SECTIONS, view: 'wardrobe', shortcuts: true }), { view: 'fill' });
  assert.equal(keyAction({ key: 'n', inField: true }, { sections: SECTIONS, view: 'wardrobe', shortcuts: true }), null);
});

test('keyAction ignores a key in a field, with a modifier, or with no action (NAV-9)', () => {
  const where = { sections: SECTIONS, view: 'wardrobe' };
  assert.equal(keyAction({ key: '1', inField: true }, where), null);
  assert.equal(keyAction({ key: '1', ctrl: true }, where), null);
  assert.equal(keyAction({ key: '1', alt: true }, where), null);
  assert.equal(keyAction({ key: 'n', meta: true }, where), null);
  assert.equal(keyAction({ key: '5' }, where), null);
  assert.equal(keyAction({ key: '0' }, where), null);
  assert.equal(keyAction({ key: 'x' }, where), null);
});

test('pathOf gives the relative URL of each section', () => {
  assert.deepEqual(SECTIONS.map(pathOf), ['./', 'fill-wardrobe', 'palettes', 'settings']);
});

test('viewOf reads the last segment of the path, locally and under a deploy path', () => {
  assert.equal(viewOf('/'), 'wardrobe');
  assert.equal(viewOf('/wardrobe/'), 'wardrobe');
  assert.equal(viewOf('/wardrobe'), 'wardrobe');
  assert.equal(viewOf('/wardrobe/wardrobe'), 'wardrobe');
  assert.equal(viewOf('/palettes'), 'combinations');
  assert.equal(viewOf('/wardrobe/fill-wardrobe'), 'fill');
  assert.equal(viewOf('/wardrobe/settings'), 'settings');
  assert.equal(viewOf('/settings/'), 'wardrobe');
  assert.equal(viewOf('/wardrobe/index.html'), 'wardrobe');
});

test('viewOf is null for a path that is no section', () => {
  assert.equal(viewOf('/combinations'), null);
  assert.equal(viewOf('/nope'), null);
});

test('pathOf and viewOf go both ways', () => {
  for (const view of SECTIONS) assert.equal(viewOf(new URL(pathOf(view), 'http://x/wardrobe/fill-wardrobe').pathname), view);
});

const fakeT = (key) => ({ 'nav.fill': 'Fill', 'nav.wardrobe': 'Wardrobe', 'app.name': 'Attire' })[key];

test('titleOf names the section and the app', () => {
  assert.equal(titleOf({ view: 'fill', detail: null }, fakeT), 'Fill - Attire');
});

test('titleOf puts an open detail before the section', () => {
  assert.equal(titleOf({ view: 'wardrobe', detail: 'Camisa azul' }, fakeT), 'Camisa azul · Wardrobe - Attire');
});

test('searchOf gives the query of an open garment or palette, else none (NAV-10)', () => {
  assert.equal(searchOf({ garmentId: 'a1', combination: null }), '?garment=a1');
  assert.equal(searchOf({ garmentId: null, combination: 12 }), '?palette=12');
  assert.equal(searchOf({ garmentId: null, combination: null }), '');
});

test('searchOf and detailOf carry an open Fill candidate (NAV-10, FIL-10)', () => {
  assert.equal(searchOf({ garmentId: null, combination: null, candidate: 'bottom-42' }), '?candidate=bottom-42');
  assert.equal(searchOf({ garmentId: null, combination: null, candidate: null }), '');
  assert.deepEqual(detailOf('?candidate=bottom-42'), { garmentId: null, combination: null, candidate: 'bottom-42' });
  assert.equal(detailOf('').candidate, null);
});

test('detailOf reads the garment or the palette of a query; a palette that is no integer is none', () => {
  assert.deepEqual(detailOf('?palette=12'), { garmentId: null, combination: 12, candidate: null });
  assert.deepEqual(detailOf('?garment=a1'), { garmentId: 'a1', combination: null, candidate: null });
  assert.deepEqual(detailOf('?palette=x'), { garmentId: null, combination: null, candidate: null });
  assert.deepEqual(detailOf('?palette=1.5'), { garmentId: null, combination: null, candidate: null });
  assert.deepEqual(detailOf(''), { garmentId: null, combination: null, candidate: null });
});

test('searchOf and detailOf agree on an id that needs escaping', () => {
  assert.deepEqual(detailOf(searchOf({ garmentId: 'a b&c', combination: null })), { garmentId: 'a b&c', combination: null, candidate: null });
});

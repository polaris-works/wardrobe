import { direction, slideTo, slideBack, historyStep, detailAlone, slides, pathOf, viewOf, searchOf, detailOf } from '#sections';
import { visibleSections } from '#modules';
import { $, ui, off, render, scroller, guardClick } from '#ui/context';
import { checkVersion } from '#ui/update';
import { showNavButton } from '#ui/dust';
import { atLeast } from '#device';
import { leaveEditor, closePane } from '#ui/wardrobe';

// Lets the content of the new section come in from the side that it is on in the navigation.
const enter = (way) => {
  scroller.classList.remove('enter-next', 'enter-previous');
  if (!way) return;
  // The read of the width starts the animation again when a change follows another one.
  void scroller.offsetWidth;
  scroller.classList.add(way > 0 ? 'enter-next' : 'enter-previous');
};

// `push` is false when the history already moved, on Back or Forward (NAV-10).
export const setView = (view, push = true) => {
  // A draft of the editor is saved first; a failed save keeps it (WAR-13).
  if ((view === ui.view && !ui.notFound) || !leaveEditor()) return;
  const way = ui.notFound ? 0 : direction(ui.view, view, visibleSections(off));
  if (ui.pane) closePane();
  Object.assign(ui, { view, garmentId: null, combination: null, candidate: null, notFound: false });
  if (push) history.pushState(null, '', pathOf(view));
  scroller.scrollTop = 0;
  render();
  // The title names the new view to a screen reader (NAV-11).
  $('title').focus();
  enter(way);
  if (view === 'settings') checkVersion();
};

// The random panel of Wardrobe is no detail (WAR-9): it has no history entry.
// The editor of a new garment (WAR-13) is a detail too.
const detailOpen = () => ui.garmentId !== null || ui.combination !== null || ui.candidate !== null || ui.pane;

const closeDetail = () => {
  // A failed save of a draft keeps the editor, and its history entry comes back.
  if (!leaveEditor()) return syncHistory();
  if (ui.pane) closePane();
  Object.assign(ui, { garmentId: null, detailImage: null, combination: null, candidate: null });
  render();
  enter(-1);
};

// An open detail has an entry of the history, so that the Back of the phone, the slide from the
// edge too, closes it instead of the app (NAV-7). `leaving` is true from a `history.back()` of the
// app until its `popstate`, which then closes nothing.
let leaving = false;
export const syncHistory = () => {
  if (leaving) return;
  const step = historyStep(detailOpen(), history.state?.detail === true);
  // The entry of a detail has its URL, so that a reload opens it again (NAV-10).
  const url = pathOf(ui.view) + searchOf(ui);
  if (step === 'push') history.pushState({ ...history.state, detail: true }, '', url);
  else if (step === 'back') {
    leaving = true;
    history.back();
  } else if (detailOpen() && location.search !== searchOf(ui)) history.replaceState(history.state, '', url);
};

export const renderNav = () => {
  const sections = visibleSections(off);
  // A section of a module that went off sends the view to the first one that is on.
  if (!sections.includes(ui.view)) ui.view = sections[0];
  // The section of a module that is off shows the section shown (NAV-10); a path that is no section
  // keeps its URL and shows the not-found view (NAV-14).
  if (!ui.notFound && viewOf(location.pathname) !== ui.view) history.replaceState(history.state, '', pathOf(ui.view));
  $('not-found').hidden = !ui.notFound;
  document.querySelectorAll('#not-found [data-view]').forEach((link) => {
    link.closest('li').hidden = !sections.includes(link.dataset.view);
  });
  document.querySelectorAll('.nav-item').forEach((button) => {
    showNavButton(button, sections.includes(button.dataset.view));
    if (button.dataset.view === ui.view && !ui.notFound) button.setAttribute('aria-current', 'page');
    else button.removeAttribute('aria-current');
  });
};

export const bind = () => {
  // The path opens its section at start (NAV-10), or the not-found view (NAV-14).
  ui.notFound = viewOf(location.pathname) === null;
  ui.view = viewOf(location.pathname) ?? ui.view;
  // A detail of the URL opens over its section: the section is the root entry, and the first render
  // pushes the detail when it exists (NAV-10). An unknown id leaves only the section.
  const { garmentId, combination, candidate } = detailOf(location.search);
  if (location.search && !ui.notFound) history.replaceState(null, '', pathOf(ui.view));
  if (ui.view === 'wardrobe') ui.garmentId = garmentId;
  if (ui.view === 'combinations') ui.combination = combination;
  if (ui.view === 'fill') ui.candidate = candidate;
  // A child of the content that shows later must not come in from a side.
  scroller.addEventListener('animationend', (event) => {
    if (event.animationName === 'enter') scroller.classList.remove('enter-next', 'enter-previous');
  });
  // The items are links (NAV-1): a plain click changes the section in place; Ctrl, Shift, ⌘ or the
  // middle button open the path in a new tab or window, as any link.
  document.querySelectorAll('.nav-item, #not-found [data-view]').forEach((link) => {
    link.addEventListener('click', (event) => {
      if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      setView(link.dataset.view);
    });
  });
  // A horizontal slide of a touch or a pen changes the section (NAV-2); a mouse drag selects. A text
  // field keeps its drag for the selection, and the image slider for its own swipe.
  let sectionSlide = null;
  document.addEventListener('pointerdown', (event) => {
    sectionSlide = null;
    if (!slides(event.pointerType)) return;
    if (!event.isPrimary || event.button !== 0 || ui.sheetOpen || ui.onboarding !== null) return;
    if (!event.target.closest('.app-header, main') || event.target.closest('input, textarea, select, .image-slider-track')) return;
    sectionSlide = { pointerId: event.pointerId, x: event.clientX, y: event.clientY };
  });
  document.addEventListener('pointerup', (event) => {
    if (sectionSlide?.pointerId !== event.pointerId) return;
    const [dx, dy] = [event.clientX - sectionSlide.x, event.clientY - sectionSlide.y];
    sectionSlide = null;
    // A detail that shows alone closes on a slide to the right (NAV-3).
    const open = { garment: ui.garmentId !== null, combination: ui.combination !== null, candidate: ui.candidate !== null };
    if (slideBack(dx, dy, detailAlone(open, matchMedia(atLeast('tablet')).matches))) {
      guardClick();
      closeDetail();
      return;
    }
    const view = slideTo(ui.view, dx, dy, visibleSections(off));
    if (!view) return;
    // The click that follows a slide must not press the button below the finger.
    guardClick();
    setView(view);
  });
  document.addEventListener('pointercancel', () => {
    sectionSlide = null;
  });
  window.addEventListener('popstate', () => {
    if (leaving) {
      leaving = false;
      // A detail that opened before the `popstate` gets its entry after the handler: no push inside it.
      setTimeout(syncHistory);
    } else if (detailOpen()) closeDetail();
    else if (viewOf(location.pathname) === null) {
      // Back to a path that is no section shows the not-found view again (NAV-14).
      ui.notFound = true;
      render();
      $('title').focus();
    } else setView(viewOf(location.pathname), false);
  });
};

// Mockup only: just enough behaviour to click through the pages. Each nav item opens its page,
// a garment card opens the garment page, Back returns to the wardrobe, Add garment opens the sheet.
const PAGES = { wardrobe: 'wardrobe.html', fill: 'fill.html', combinations: 'palettes.html', settings: 'settings.html' };

document.addEventListener('click', (event) => {
  const nav = event.target.closest('.nav-item[data-view]');
  if (nav) return location.assign(PAGES[nav.dataset.view]);
  if (event.target.closest('.garment-card-open')) return location.assign('wardrobe--garment.html');
  if (event.target.closest('.pane-back')) return location.assign('wardrobe.html');
  if (event.target.closest('#header-add, #wardrobe-add')) return (document.getElementById('garment-sheet').hidden = false);
  if (event.target.closest('#garment-close, #garment-veil')) return (document.getElementById('garment-sheet').hidden = true);
});

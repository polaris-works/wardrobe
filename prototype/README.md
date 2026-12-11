# Prototype

Static HTML design of the app, to iterate on the design without the app, its data or its storage.
One page per screen: `wardrobe.html`, `wardrobe--garment.html`, `fill.html`, `fill--candidate.html`, `palettes.html`, `settings.html`,
`not-found.html` (the view of an unknown address).

```bash
npm run prototype     # http://localhost:4891/ — live reload on every save; a port as argument to change it
```

- `css/styles.css` is the design source of `../styles.css`. Change the design here first, then port it rule for rule.
- The design system, `icons.svg` and the icons are not copied: `serve.mjs` serves them from the app root.
- `app.js` mocks just enough behaviour to click through: the nav, a garment card, Back, the Add garment sheet,
  the error of an empty name, Delete and its Undo toast, and the confirm dialog (Delete all data, Import, and
  closing the garment sheet after a change).
- `mock.js` is the mockup panel (bottom left): theme, a frame at the size of each width class, and the toast of a
  first install ("offline ready").
- The pages are in English, with invented sample garments.

`page.mjs` captures a new page or state from the running app (`npm run serve`):

```bash
agent-browser eval '[...document.body.children].filter(e=>e.tagName!=="SCRIPT").map(e=>e.outerHTML).join("\n")' | node prototype/page.mjs <page> "<title>"
```

Every visible UI change is prototype-first (`CLAUDE.md`): design here, approval on the screenshot, a drift entry in
`docs/prototype-drift.md`, then the port to the app.

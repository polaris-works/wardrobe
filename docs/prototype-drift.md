# Prototype drift

Where `prototype/` and the app disagree. The prototype is the design source of the app; `styles.css`, `index.html`
and `src/ui/` are its implementation. An entry is added with its approved prototype change and deleted in the same
commit as its port. A non-empty file means approved design that is not in the app yet.

## Entry format

```markdown
## <page> · <region> — <what changes, in a few words>

- **Prototype:** <commit sha>, `prototype/<page>.html:<line>` (or `prototype/css/styles.css:<line>`)
- **Live:** `<path>`
- **What changed:** <the design decision, not the diff: what it does and why>
- **Also needs:** <spec rules, i18n keys, tests — or "nothing">
```

## Entries

## shapes · garment picture — a tinted photo of the shape in place of the SVG drawing

- **Prototype:** this commit, `prototype/shapes.html`, `prototype/css/styles.css:801`
- **Live:** `src/ui/outfit.js` (`picture`), `styles.css` (`.garment-picture`), `icons.svg` (`shape-*`)
- **What changed:** a garment with no image shows a photo of its shape (GAR-14) in its colour
  instead of the flat drawing: a fill of the colour cut to the photo, with the grey shading map of
  the photo over it in `hard-light`, and a `--muted` hairline. The maps come from one sheet of
  cutouts through `scripts/shapes.mjs`, so the folds and the light read as a real garment in any
  palette colour, black and white included.
- **Also needs:** GAR-14 and WAR-1 rewritten; the maps smaller (grey and alpha, about 240 px) and
  precached by `sw.js`; a release note in every language.

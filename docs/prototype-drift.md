# Prototype drift

Where `prototype/` and the app disagree. The prototype is the design source of the app; `styles.css`, `index.html`
and `src/ui/` are its implementation. An entry is added with its approved prototype change and deleted in the same
commit as its port. The workflow is the `prototype-first` skill (`.claude/skills/prototype-first/SKILL.md`). A non-empty file means approved design that is not in the app yet.

## Entry format

```markdown
## <page> · <region> — <what changes, in a few words>

- **Direction:** → unbuilt (the app moves) | ← stale (the prototype moves)
- **Prototype:** <commit sha>, `prototype/<page>.html:<line>` (or `prototype/css/styles.css:<line>`)
- **Live:** `<path>`
- **What changed:** <the design decision, not the diff: what it does and why>
- **Also needs:** <spec rules, i18n keys, tests — or "nothing">
```

## Entries

## fill · fill-list — leaner rows and a Photos / Colour switch

- **Direction:** → unbuilt
- **Prototype:** e4fb33d, `prototype/fill.html:84` (the switch `#fill-show` at `:90`, the rows from `:96`), `prototype/fill--candidate.html:265` (the strips on the page); CSS `prototype/css/styles.css:1540` to `:1570`
- **Live:** `src/ui/fill.js`, `styles.css`, `src/ui/context.js`, `src/storage.js`
- **What changed:** A Fill row shows only its picture, its name, its slot · season line and the gain on the end. The tag `fill.completes` and the palette strips leave the row; a basic row keeps its tag `fill.basic`. The candidate page (FIL-10) drops its `fill.completes` tag too and shows the strips of `palette()` for **every** number of `completes` (not only the first three), in a `.fill-palettes` under the meta line in `#fill-info`, before Add garment. `#fill-filter` becomes a line (`fill-tools`) with the season filter and, at its end, a segmented switch `#fill-show` (`segmented fill-show`, aria-label from a catalog key) of **Photos** and **Colour**. Photos (the default) shows each row as `.garment-picture.fill-picture` (48px wide, 3:4): the shape photo of `picture()` of the candidate in its colour, with no tag; Colour shows the swatch, as before. The choice is kept on the device, as the Wardrobe cards (`cards`, WAR-11) are. Why: the gain already says what a row adds; a picture tells what to buy at a glance.
- **Also needs:** a stored `fillShow` (`photos` | `color`, unknown reads `photos`) with load/save in `src/storage.js` and a setter in `src/ui/context.js`, like `loadCards`/`saveCards`; catalog keys for the switch label (`fill.show`), reusing `wardrobe.cardsPhotos` / `wardrobe.cardsColor` for the segments, in every `src/locales/` file; the candidate's picture without the `wardrobe.autoPicture` tag in a row (an option of `picture()` or a class that hides the tag); `SHOWN_PALETTES` goes away; spec FIL-7 and FIL-10 changed, a storage rule beside WAR-11; tests in `tests/storage.test.js` and `tests/design.test.js` (DS-6 documents `fill-tools`, `fill-show`, `fill-picture`); release notes in every language and `CHANGELOG.md`.

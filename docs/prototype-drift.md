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

## fill--candidate · fill-detail — a page for each Fill candidate

- **Direction:** → unbuilt
- **Prototype:** 86bb6aa, `prototype/fill--candidate.html:412` (the look mark at `:461`; CSS `prototype/css/styles.css:663`, `:1034`, `:1573` and the `.fill-page` rules near `:1500`)
- **Live:** `src/ui/fill.js`, `index.html` (the `#fill` section), `styles.css`, `src/ui/nav.js`
- **What changed:** A tap on a Fill row opens a candidate page in place of the new-garment sheet. The `#fill` section takes `data-detail`, and `article#fill-detail` reuses the garment detail layout (`pane-detail garment-detail`): **Back** `nav.fill`; `#fill-media` with the shape photo of `picture()` for the candidate (no photo, its slot shape, its colour) and its colour band; `#fill-info` with the row name, the line slot · season, and the tag `fill.completes` (`fill.basic` for a basic); `#fill-actions` with **Add garment** (`wardrobe.add`), which does what the row did (FIL-7: `openNewGarment` with name, slot, season, colour; the page stays after Save); `#fill-outfits` with `wardrobe.outfits`, the outfit count and the looks of `outfitsWith(candidate, garments, { season, match, family })` under the season filter, through the existing `outfitList`. In each look the candidate item has class `candidate` (picture outlined in dashes) and the mark `look-added` "To add". With no outfit (a basic of gain 0) the list shows its empty state. Below 840px the page shows alone; from 840px the list stays beside it in one column (the 2-column list of 1024px is only for `:not([data-detail])`). The hint `fill.hint` becomes "Tap one to see the outfits that it completes." Why: a row says only "+3" and three strips; the page shows the outfits before the user buys.
- **Also needs:** an address for the page, like NAV-7/NAV-10 (`?candidate=<colour id>-<slot>` or similar, in `searchOf`/`detailOf` of `src/ui/nav.js`), its own history entry, and Back to the list; a candidate that is no longer in the list opens the section only; the slide of NAV-3 closes it (`detailAlone`); new catalog key `fill.toAdd` ("To add" / "Por añadir") and the changed `fill.hint` in every `src/locales/` file; spec: FIL-7 changed, a new FIL rule for the page, NAV-3/NAV-7/NAV-10 for the query; tests beside `src/ui/fill.js` and the nav tests; release notes in every language and `CHANGELOG.md`.

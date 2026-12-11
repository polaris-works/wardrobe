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

## wardrobe, fill · style-filter — a style filter under the season filter

- **Direction:** → unbuilt
- **Prototype:** 14f4ba0, `prototype/wardrobe.html:332` (in `.random-panel-head`), `prototype/wardrobe--garment.html:376` (in `#garment-outfits`), `prototype/fill.html:77` (in `#fill-filter`), `prototype/fill--candidate.html:97` (in the candidate's outfits); CSS `prototype/css/styles.css:1413`; the mock toggle in `prototype/app.js`
- **Live:** `src/ui/outfit.js` (beside `seasonFilter()`), `src/ui/wardrobe.js`, `src/ui/fill.js`, `src/ui/context.js`, `src/outfits.js`, `src/fill.js`, `styles.css`
- **What changed:** Every season filter of Wardrobe and Fill gets, right after it, a second chip row `cluster scroll season-filter style-filter` (role `group`, aria-label `wardrobe.formality`) of **Any** (`season.any`) and the four levels of `FORMALITIES` (MAT-4) in order, labelled `formality.<level>`: Sport, Casual, Smart, Formal. No `special` level: the user chose the existing four. The pick is one shared `ui` value beside `ui.season` (`any` by default), not stored. A garment fits it when it is `any`, the garment has no formality (`''`), or the two are equal; it narrows the garments exactly where the season filter does (`fitsSeason`, OUT-7): the random outfit (WAR-9), the outfits of a garment, `fillSuggestions` (and its cache key) and the outfits of a Fill candidate. Add garment from a Fill candidate gives the new garment the picked formality when it is not `any`. The Palettes page and the Wardrobe summary count show no style row and keep `any`. In `.random-panel-head` and `.fill-tools` the row takes its own line (`flex-basis: 100%; order: 1`); at 360px it scrolls sideways. Why: the user wants outfits and fill suggestions for one occasion (sport, work, a formal event) without turning on the Formality matching rule.
- **Also needs:** a style option (e.g. `formality`) on `outfitsFor`, `outfitsWith`, `fillSuggestions` and `missingBasics`, with a fit helper beside `fitsSeason` and its tests in `tests/outfits.test.js` and `tests/fill.test.js`; the caches of outfits that key on the season key on it too; spec: a new OUT rule after OUT-7, FIL-7 (the row in `#fill-filter`) and WAR-9 changed; the component documented in `styles.css` for DS-6 (`tests/design.test.js`); no new catalog key; release notes in every language and `CHANGELOG.md`.

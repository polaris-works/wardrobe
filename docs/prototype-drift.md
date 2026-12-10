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

## settings · matching-tolerance-row — a Colour tolerance setting

- **Direction:** → unbuilt
- **Prototype:** 40284b3, `prototype/settings.html:5151` (and the hint at `:5149`)
- **Live:** `src/ui/settings.js`, `index.html` (the Matching section), `src/matching.js`, `src/outfits.js`, `src/basics.js`, `src/fill.js`
- **What changed:** Settings > Matching starts with a select row **Colour tolerance**: `strict` (ΔE 10, "Strict: almost the same colour"), `normal` (ΔE 15, the default) and `loose` (ΔE 20, "Loose: more outfits, near shades"). The value shows in the row like Contrast. It is the limit of a garment colour to a colour of a combination: it replaces the fixed `MATCH_MAX` of OUT-1/OUT-2 in `outfitsFor`, `outfitsWith`, `whyNone`, `countOutfits`, `randomOutfit`, the basics coverage of BAS-2 and Fill (`src/fill.js`). Why: at ΔE 10, 63 of 159 palette colours have no neighbour, so they match only themselves; at 15, 11; at 20, none. Exact matches still sort first (OUT-5), so a wider limit adds outfits at the end. The section hint now reads "How the combinations of the family in use become outfits. Colour tolerance says how close a garment must be to a colour; the other rules are optional and start off."
- **Also needs:** a `tolerance` field in `MATCHING`/`normalizeMatching` (MAT-1, unknown value reads `normal`) and a `TOLERANCES` map; the match limit passed through the `match` option instead of the constant; `DISTINCT_MIN` of generated families stays 10, so the FAM-4 test stops asserting `DISTINCT_MIN === MATCH_MAX`; the fill and outfit caches keyed on the tolerance; spec rules MAT-1, OUT-1, OUT-2, BAS-2, FAM-4 and a new MAT rule; catalog keys `matching.tolerance`, `matching.tolerance.strict|normal|loose` and the new `settings.matchingHint` in every `src/locales/` file; tests in `tests/matching.test.js`, `tests/outfits.test.js`, `tests/basics.test.js`, `tests/fill.test.js`; release notes in every language and `CHANGELOG.md`.

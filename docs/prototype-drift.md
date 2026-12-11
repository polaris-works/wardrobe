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

## wardrobe--garment · garment-slot — the type is a photo picker, not a select

- **Direction:** → unbuilt
- **Prototype:** 30576dd, `prototype/wardrobe--garment.html:765`, `prototype/css/styles.css:1771` (`slot-pick`)
- **Live:** `index.html:333`, `styles.css` (beside `fit-pick`), `src/ui/wardrobe.js` (`fillForm`, `offerMeasures`, `formFields`, the `change` listener), `src/ui/context.js` (`ui`)
- **What changed:** `#garment-slot` is a `div.segmented.slot-pick` (`role="group"`, `aria-labelledby="garment-slot-label"`) inside a `div.field`, with the visible `span.field-label#garment-slot-label` (`wardrobe.slot`) after it. One `button.segment` per `SLOTS`, `aria-pressed` on the chosen one, each an `img.slot-pick-photo` (`alt=""`) of `icons/shapes/${shapeOf({ slot })}.png` over `span.slot-pick-label` (`slot.<value>`). The label takes two lines at most and hyphenates, so the Spanish names fit a fifth of 360px. State `ui.draftSlot`, like `ui.draftFit`; a click redraws and calls `offerMeasures` (WAR-8).
- **Also needs:** `tests/markup.test.js` (WAR-3 sheet test), WAR-3 in `docs/spec/07-wardrobe.md`, release-note bullets (en, es) and `CHANGELOG.md`.

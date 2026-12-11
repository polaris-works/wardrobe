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

## wardrobe--garment · garment-season — the season is a segmented picker of icons, not a select

- **Direction:** → unbuilt
- **Prototype:** 9b9e790, `prototype/wardrobe--garment.html:771`, `prototype/css/styles.css` (`season-pick`)
- **Live:** `index.html` (`#garment-season`), `styles.css`, `src/ui/wardrobe.js` (`fillForm`, `formFields`), `src/ui/context.js`
- **What changed:** the season of the garment form is a `segmented season-pick` of three segments, one per `SEASONS` value, each the icon `season-<value>` over `season.<value>`, under a visible `wardrobe.season` field label, like `#garment-slot`. State `ui.draftSeason`; a click keeps the focus on the new pressed segment.
- **Also needs:** the symbols `season-all`, `season-warm`, `season-cold` in `icons.svg` (uncommitted in the working tree; DS-5 fails until the app uses them); WAR-3 and DSV-3 in `docs/spec/`; `tests/markup.test.js` and `tests/design.test.js`.

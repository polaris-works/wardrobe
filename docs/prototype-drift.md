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

## wardrobe · fab — the add of Wardrobe floats below 600px

- **Direction:** → unbuilt
- **Prototype:** 3d6b8e4, `prototype/wardrobe.html:675`, `prototype/css/styles.css` (`.fab .icon`, `body:has(main .pane.single[data-detail]) .fab`); the `#fab` and the plus sprite are in all six pages
- **Live:** `index.html` (a `#fab` after `main`, as foodie `index.html:182`), `styles.css` (drop the below-600px `.app-header > .header-add:not([hidden])` override, add the two prototype rules), `src/ui/wardrobe.js` (wire `#fab` to `addNewGarment`, hide it as `#header-add`: `!visible || ui.sheetOpen || !some`), `icons.svg` (`plus` symbol)
- **What changed:** below 600px the add is the design system `.fab`, icon-only plus, accessible name `wardrobe.add`, at the bottom right above the nav bar; the header has no visible add there. From 600px `#header-add` stays and the DS hides the fab. The fab hides while the empty state shows its own Add garment, while the sheet is open, on an open garment and on other sections.
- **Also needs:** rewrite NAV-6 in `docs/spec/05-layout.md` ("The app has no floating `+`"); tests beside the wardrobe wiring for the fab's hidden state; a release-notes bullet in every language and in `CHANGELOG.md`; remove the inline sprite from the prototype pages and point their `<use>` to `icons.svg#plus` once the symbol is there.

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

## wardrobe · random-panel — favourite outfits with an alias

- **Direction:** → unbuilt
- **Prototype:** 6565245, `prototype/wardrobe.html:370` (actions, form, `#favourites`), `prototype/css/styles.css:1423` (side scroll), the `favourite-form`, `favourites`, `random-panel-actions`, `random-panel-saved`, `look-alias` and `look-remove` rules
- **Live:** `src/ui/wardrobe.js` (`randomPanel`, a new `favouritesBlock`), `src/ui/outfit.js` (`look` with an alias and Remove), `src/ui/context.js` (the favourites doc), `styles.css`
- **What changed:** **Another** and **Save** (star) share one row. Save opens an inline form under the row: the field `favourites.alias`, the error `favourites.aliasMissing` / `favourites.aliasLong`, **Save** and **Cancel**; focus goes to the field, and back to Save on Cancel. When the look in view is a favourite, its star and alias (muted) take the place of Save. **Favourites** (`favourites.title`) follows the panel inside `wardrobe-side`, newest first; each look head shows the alias, the number muted, and a trash icon button (`favourites.remove` with the alias) that asks with `ask()` before it removes. With no favourite shown the section is hidden. From 1024px `wardrobe-side` keeps sticky but takes `max-height: calc(100dvh - 2 * var(--space-4))` and scrolls on its own, so a long list stays in reach.
- **Also needs:** WAR-14 UI part in `docs/spec/07-wardrobe.md`; keys `favourites.title`, `favourites.save`, `favourites.alias`, `favourites.aliasMissing`, `favourites.aliasLong`, `favourites.remove`, `favourites.removeTitle` in `es.js` and `en.js`; the doc of Task 1 (`src/favourites.js`, done).

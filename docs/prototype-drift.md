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

## wardrobe · wardrobe-side — the random outfit comes first on a phone

- **Direction:** → unbuilt
- **Prototype:** this commit, `prototype/css/styles.css:1232`
- **Live:** `styles.css` (`@component wardrobe-side`)
- **What changed:** below 600px the random outfit (`#wardrobe-side`) is the first part of the wardrobe, above the garment grid or the empty state, with `--space-7` below it instead of above. `.pane-list` of a closed pane becomes a flex column and `.wardrobe-side` takes `order: -1`, so the DOM order and the reading order of a screen reader stay as they are. From 600px nothing changes. The roulette is what a user opens the app for on the phone; the grid is reference.
- **Also needs:** a rule in `docs/spec/` for the place of the random outfit on a phone; release notes in every language.


## all pages · phone-brand — no wordmark bar on a phone

- **Direction:** → unbuilt
- **Prototype:** this commit, `prototype/css/styles.css:589` (`.app-header` takes the top safe-area inset); the `.phone-brand` element is deleted from line 14 of every page, and its `@component phone-brand` block from `prototype/css/styles.css`
- **Live:** `index.html:74` (the element), `styles.css` (`@component phone-brand` and `.app-header`), `src/ui/onboarding.js:25` (the `.phone-brand` selector it hides)
- **What changed:** below 600px the top bar with the ATTIRE wordmark goes away on every screen; the screen title is the first thing on the phone, and gives its height back to content. `.app-header` now pads `calc(var(--space-5) + env(safe-area-inset-top))` at the top, because no bar above it clears the status bar any more. From 600px nothing changes: the wordmark stays in the top bar of nav-bar.
- **Also needs:** `docs/spec/05-layout.md:33` and the `phone-brand` component in `docs/spec/04-design-system.md:68` change; `tests/spec.test.js` may check that component list; release notes in every language.

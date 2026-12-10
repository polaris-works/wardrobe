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

## All pages · forms — 16px controls below 840px

- **Direction:** → unbuilt
- **Prototype:** 4b8f864, `prototype/css/styles.css:2513`
- **Live:** `styles.css`
- **What changed:** Inputs and selects are 1rem below 840px, so a phone does not zoom on focus (UX FORM-9). Port: Task 13.
- **Also needs:** `tests/design.test.js`

## Wardrobe · image slider — arrows on touch

- **Direction:** → unbuilt
- **Prototype:** 4b8f864, `prototype/css/styles.css:401`
- **Live:** `styles.css`
- **What changed:** A coarse pointer shows the slider arrows without hover (UX TOUCH-20). Port: Task 13.
- **Also needs:** nothing

## All pages · installed mode — standalone rules and no text selection on chrome

- **Direction:** → unbuilt
- **Prototype:** 4b8f864, `prototype/css/styles.css:2529`
- **Live:** `styles.css`, `src/ui/settings.js`
- **What changed:** `@media (display-mode: standalone)` rules, and `user-select: none` on the nav, the header and the buttons (UX PWA-6, PWA-8). Port: Task 13.
- **Also needs:** `tests/design.test.js`; theme-color meta per theme

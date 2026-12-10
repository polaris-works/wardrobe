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

## all pages · phone-brand — no wordmark bar on a phone

- **Direction:** → unbuilt
- **Prototype:** this commit, `prototype/css/styles.css:589` (`.app-header` takes the top safe-area inset); the `.phone-brand` element is deleted from line 14 of every page, and its `@component phone-brand` block from `prototype/css/styles.css`
- **Live:** `index.html:74` (the element), `styles.css` (`@component phone-brand` and `.app-header`), `src/ui/onboarding.js:25` (the `.phone-brand` selector it hides)
- **What changed:** below 600px the top bar with the ATTIRE wordmark goes away on every screen; the screen title is the first thing on the phone, and gives its height back to content. `.app-header` now pads `calc(var(--space-5) + env(safe-area-inset-top))` at the top, because no bar above it clears the status bar any more. From 600px nothing changes: the wordmark stays in the top bar of nav-bar.
- **Also needs:** `docs/spec/05-layout.md:33` and the `phone-brand` component in `docs/spec/04-design-system.md:68` change; `tests/spec.test.js` may check that component list; release notes in every language.

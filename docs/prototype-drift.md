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

## wardrobe · garment-picture — an "Auto-generated" pill on the photo of the shape

- **Direction:** → unbuilt
- **Prototype:** this commit, `prototype/wardrobe.html:50`, `prototype/wardrobe--garment.html`, `prototype/css/styles.css:819`
- **Live:** `src/ui/outfit.js` (`picture()`, its `field()` branch with `shape`), `styles.css`
- **What changed:** every photo of a shape (grid card, look, detail hero) carries a pill
  `span.garment-picture-tag` in its bottom-left corner that reads "Auto-generated", so no one takes the
  generated picture for a photo of the garment. `.garment-picture` gets `position: relative`; the pill is
  `--secondary` on `--muted` text, `--text-xs`, `--radius-pill`. It does not show on a real image or on the
  plain colour field (Colour view, `shape: false`). The hero keeps its `aria-label`; the pill is visible text
  only, so on the hero add it to the label or leave the box's role img to name it.
- **Also needs:** a catalog key in every `src/locales/*.js` (es.js source wording: "Generada automáticamente"
  or shorter if it does not fit 360px), a rule in `docs/spec/07-wardrobe.md` beside GAR-14, a test in the
  test of `outfit.js` that the pill appears only with the shape photo, release notes and `CHANGELOG.md`.


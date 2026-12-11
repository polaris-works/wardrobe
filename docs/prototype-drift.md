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

## wardrobe · random-panel — the season and style filters are segmented switches

- **Direction:** → unbuilt
- **Prototype:** c48d49f, `prototype/wardrobe.html:328`, `prototype/css/styles.css:518` (`@component season-filter`) and `:1437` (`.random-panel-head > .season-filter`); the same markup in `fill.html`, `fill--candidate.html`, `wardrobe--garment.html`, `palettes.html`, `settings.html`
- **Live:** `src/ui/outfit.js` (`chips()`, `seasonFilter`, `styleFilter`: class `segmented season-filter` / `segmented season-filter style-filter`, buttons `class="segment"`, no `cluster`/`scroll`), `styles.css` (replace the season-filter chip rules with the prototype's; the compact chip rules stay for `.size-filter` only; `.random-panel-head > .season-filter` joins the full-line rule), `src/locales/es.js` (`season.any`: `Cualquiera` → `Todos`)
- **What changed:** the season filter (Any · Warm · Cold) and the style filter (Any · Sport · Casual · Smart · Formal) become the DS `segmented`, as the Wardrobe cards switch of Settings: a track with a sliding knob, pressed segment bold. Style has five segments: three app rules extend the knob to `--segment-count: 5` and indexes 3 and 4, and its labels have no inline padding and stay on one line. In the random panel each filter takes a full-width line under the title; in Fill season shares its line with Photos / Colour and style goes under them; in the garment detail each sits on its own line; in the Palettes detail season stays in the head row beside the title and fills it. `Cualquiera` does not fit a fifth of 360px, so Spanish says `Todos` (it is used only by these filters).
- **Also needs:** rewrite the filter paragraph of `docs/spec/07-wardrobe.md` (≈ line 393: "three compact outline chips, 4px apart … the pressed one is ink", "the filter shares the head row with the title" now only in Palettes) and check OUT-16, FIL-7, WAR-9 for "chips"/"scroll"; tests of `seasonFilter`/`styleFilter` classes beside `src/ui/outfit.js`; DS-6 docs in `styles.css` (`@extends segmented`); a bullet under `Unreleased` in `release-notes/en.md`, `release-notes/es.md` and `CHANGELOG.md` (add beside the floating-add bullet).

# Prototype drift

Where `prototype/` and the app disagree. The prototype is the design source of the app; `styles.css`, `index.html`
and `src/ui/` are its implementation. An entry is added with its approved prototype change and deleted in the same
commit as its port. A non-empty file means approved design that is not in the app yet.

## Entry format

```markdown
## <page> · <region> — <what changes, in a few words>

- **Prototype:** <commit sha>, `prototype/<page>.html:<line>` (or `prototype/css/styles.css:<line>`)
- **Live:** `<path>`
- **What changed:** <the design decision, not the diff: what it does and why>
- **Also needs:** <spec rules, i18n keys, tests — or "nothing">
```

## Entries

## all pages · layout from 840px — a tablet and desktop layout in place of the scaled-up phone

- **Prototype:** the commit that adds this entry (on 045abd8), `prototype/css/styles.css:665` (sidebar),
  `:738` (title row), `:873` (garment beside the grid), `:1329` (Fill), `:1586` (wide detail), `:402` (chips);
  `prototype/wardrobe--garment.html`
- **Live:** `styles.css`, `src/ui/wardrobe.js`, `src/app.js`, `src/sections.js`
- **What changed:** From 1024px the top bar becomes a sidebar at the start of a 1440px frame, in the look of the top
  bar: the ATTIRE wordmark, the sections as text, the account line at the foot, a `--line` rule on its end side. From
  840px an open garment stands beside the grid (5 to 7, as a combination does) under the title row of Wardrobe; the
  grid narrows and the random outfit gives way. Where the pane is at least 1000px wide the facts stand beside the
  picture; no row of the facts grows with the picture, so Edit and the season chips keep their height. From 1024px
  Fill fills the frame in two columns. A chip keeps its label on one line. Below 840px nothing changes.
- **Also needs:** the grid rendered while a garment is open; the title row no longer hidden by `src/app.js`;
  `detailAlone` of a garment below 840px only; spec DSV-5, NAV-3, NAV-4, NAV-5, LAY section of 05-layout; CHANGELOG
  and release notes.

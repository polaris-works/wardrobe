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

## wardrobe--garment · garment-detail — facts in three cards, actions as icon buttons in the head

- **Direction:** → unbuilt
- **Prototype:** af02e16, `prototype/wardrobe--garment.html:346` (head actions), `prototype/wardrobe--garment.html:365` (cards), `prototype/css/styles.css:1753` (`garment-block`), `prototype/css/styles.css:1784` (`garment-detail-tools`)
- **Live:** `index.html` (`#garment-detail`), `src/ui/wardrobe.js` (`metaOf`, `facts`, `info`, the editor host at `$('garment-actions').after(form)`), `styles.css`, `icons.svg`
- **What changed:** `#garment-actions` moves from the body of the detail into `.garment-detail-head`, after `#garment-steps`, with class `cluster garment-detail-tools` (end of the head). Edit (`#edit`), Open link (`#external`) and Delete (`#trash`, `danger`, in `--danger`) are `button icon`, each named by `aria-label` from `action.edit`, `wardrobe.openLink`, `action.delete`. Open link keeps its `hidden` when the garment has no link. The flat `dl.garment-facts` becomes up to three `section.garment-block` cards on `--surface`, each with an `h3.garment-block-title` and its own `dl.garment-facts`: Product (brand, reference, price, buy date, link as an `<a>` with the host name, `.garment-facts-item.wide`), Fit (size, fit, each measure), Style (formality, season, added). A card with no fact is left out. `.garment-detail-meta` shows the slot only, as brand and season are now in the cards. From 1024px the editor hides `.garment-block` (it hid `.garment-facts`) and `#garment-edit`; Open link and Delete stay in the head. The editor form is placed after `#garment-info`, and the editor rules for `.garment-detail-actions` go away; `.garment-detail-actions` stays for `#fill-actions`. Why: one long list read as a wall of facts; grouped cards scan faster, and the text buttons took a whole row.
- **Also needs:** symbols `edit` and `external` in `icons.svg` (copy from the inline sprite of `prototype/wardrobe--garment.html`; delete the inline sprite of every prototype page and point their `<use>` at `icons.svg#edit`/`#external`); catalog keys for the card titles (Product, Fit, Style) and the facts Brand, Season and Link in `src/locales/es.js` and `en.js` (reuse existing keys where they exist); WAR-4 in `docs/spec/07-wardrobe.md`; tests in `tests/` for the card grouping, the empty-card rule and the head actions markup; release-notes `en.md`/`es.md` and `CHANGELOG.md` bullets.

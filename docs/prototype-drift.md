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

## wardrobe--garment · pane — the detail is the editor from 1024px

- **Direction:** → unbuilt
- **Prototype:** this commit, `prototype/wardrobe--garment.html:328` (head with Previous/Next), `:712` (notice and first `.garment-form-part`), `:1081` (second part), `:1110` (Discard); `prototype/css/styles.css:2177`; `prototype/app.js:9` mocks `hostForm`
- **Live:** `index.html` (head, the two `.garment-form-part` wrappers, notice, Discard), `src/ui/wardrobe.js` (`openGarment`, `openSheet`, submit), `styles.css`
- **What changed:** from 1024px the one `#garment-form` moves into the detail, after `#garment-actions`, as `.garment-editor` (no `sheet` class, no dialog role); below 1024px it goes back into `#garment-sheet`. With a garment open the pane is 4/12 grid and 8/12 editor. The editor is a grid of `220px | 1fr`: a sticky head across the top (Back at the start, Previous and Next as outline buttons with the back arrow turned up and down at the end); the media and colour band at the start beside the name, the meta and the actions (Open link, Delete; Edit and the facts are hidden); then the form across both columns, its body two columns (identity: name … images | purchase and sizing: buy date … measures), the first part title drops its rule so the columns start level; a notice line on `--surface-2` above the fields for "changed elsewhere" / "deleted elsewhere"; a foot sticky at the bottom of the window with Save (primary) and Discard (outline); then the outfits. The page scrolls as one (`main` drops its bottom room while the editor shows), so the head and the foot stay in sight. Below 1024px nothing changes.
- **Also needs:** `src/editor.js` (Task 6); locale keys `editor.next`, `editor.previous`, `editor.discard`, `editor.changedElsewhere`, `editor.deletedElsewhere`; WAR-3, WAR-4, a new WAR rule for the editor pane, NAV-6/NAV-7; release notes and `CHANGELOG.md`. The `.garment-form >` child rules became `.garment-form-part >`: port that rename with the wrappers.

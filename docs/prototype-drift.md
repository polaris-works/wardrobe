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

## wardrobe · density — fine pointer targets and hover wash

- **Direction:** → unbuilt
- **Prototype:** this commit, `prototype/css/styles.css:2114` (tokens) and `:2129` (hover wash); `prototype/mock.js:15` mocks `html[data-pointer]`
- **Live:** `styles.css`, `index.html` (sets `html[data-pointer]` before the stylesheets), `src/device.js` (new)
- **What changed:** the size of a target follows the pointer, not the width. `:root[data-pointer="fine"]` sets `--tap: 40px` and `--tap-l: 44px` at every width; a coarse pointer keeps 48/56, also at 1440. Under `(hover: hover)` and a fine pointer a card underlines its name and rings its picture with `--line`, and a Settings row takes `--surface-2`. Approved for every screen: Palettes and Fill get this density and no layout change.
- **Also needs:** `src/device.js` (`pointerOf`, `watchPointer`) with `tests/device.test.js`; DSV-5 and a new DSV rule for the pointer; release notes in every language and `CHANGELOG.md`.

## all · header — title steps up from 1024px

- **Direction:** → unbuilt
- **Prototype:** this commit, `prototype/css/styles.css:2122`
- **Live:** `styles.css`
- **What changed:** from 1024px `--screen-title` is `2.5rem` (40px), one step over the 32px of 600–1023, so the desktop title reads as a page head beside the sidebar. Nothing else of the header changes.
- **Also needs:** DSV-5 (desktop type step); a release-note bullet can share the density one.

## wardrobe · grid — cards fill the width and mark missing data

- **Direction:** → unbuilt
- **Prototype:** this commit, `prototype/css/styles.css:2146`, `prototype/wardrobe.html:57` (first `.garment-card-missing`)
- **Live:** `styles.css`, `src/ui/wardrobe.js` (`card`), `src/garments.js` (`missingOf`)
- **What changed:** from 1024px the free grid is `repeat(auto-fill, minmax(var(--card-min), 1fr))` with `--card-min: 136px`: 5 columns at 1440 beside the random panel, no longer capped at 4. Each card that lacks data gets one muted `--text-xs` line after its meta, a small ring then "Missing link, price, size, measures", in `MISSING` order. A missing image is **not** in the visible line, because the Auto-generated pill of the picture already says it; the screen-reader text of the line still names it. A complete card has no line. Hidden below 1024px.
- **Also needs:** `MISSING`, `missingOf` in `src/garments.js` with tests; locale keys `wardrobe.missing` ("Missing {list}") and `missing.image|link|price|size|measures` in every catalog; WAR-1 (column count) and a new WAR rule for the marks; release notes and `CHANGELOG.md`.

## wardrobe--garment · pane — the detail is the editor from 1024px

- **Direction:** → unbuilt
- **Prototype:** this commit, `prototype/wardrobe--garment.html:328` (head with Previous/Next), `:712` (notice and first `.garment-form-part`), `:1081` (second part), `:1110` (Discard); `prototype/css/styles.css:2177`; `prototype/app.js:9` mocks `hostForm`
- **Live:** `index.html` (head, the two `.garment-form-part` wrappers, notice, Discard), `src/ui/wardrobe.js` (`openGarment`, `openSheet`, submit), `styles.css`
- **What changed:** from 1024px the one `#garment-form` moves into the detail, after `#garment-actions`, as `.garment-editor` (no `sheet` class, no dialog role); below 1024px it goes back into `#garment-sheet`. With a garment open the pane is 4/12 grid and 8/12 editor. The editor is a grid of `220px | 1fr`: a sticky head across the top (Back at the start, Previous and Next as outline buttons with the back arrow turned up and down at the end); the media and colour band at the start beside the name, the meta and the actions (Open link, Delete; Edit and the facts are hidden); then the form across both columns, its body two columns (identity: name … images | purchase and sizing: buy date … measures), the first part title drops its rule so the columns start level; a notice line on `--surface-2` above the fields for "changed elsewhere" / "deleted elsewhere"; a foot sticky at the bottom of the window with Save (primary) and Discard (outline); then the outfits. The page scrolls as one (`main` drops its bottom room while the editor shows), so the head and the foot stay in sight. Below 1024px nothing changes.
- **Also needs:** `src/editor.js` (Task 6); locale keys `editor.next`, `editor.previous`, `editor.discard`, `editor.changedElsewhere`, `editor.deletedElsewhere`; WAR-3, WAR-4, a new WAR rule for the editor pane, NAV-6/NAV-7; release notes and `CHANGELOG.md`. The `.garment-form >` child rules became `.garment-form-part >`: port that rename with the wrappers.

## settings · rows — inline controls under a fine pointer from 1024px

- **Direction:** → unbuilt
- **Prototype:** this commit, `prototype/css/styles.css:2336`
- **Live:** `styles.css`
- **What changed:** under a fine pointer from 1024px the select of a Settings row (Language, Theme, Family in use, the matching selects) is no longer an invisible layer over the row: it shows at the end of the row, at least 14rem wide, in place of the value and the chevron, so a click opens it where the pointer is. The row keeps no hover wash and no focus ring of its own; the select carries the focus. CSS only: `src/ui/settings.js` does not change.
- **Also needs:** the Settings rule of `docs/spec/` (SET-*); a release-note bullet.

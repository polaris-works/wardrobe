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

## All pages · toast — Undo stays until dismissed, with a Close button

- **Direction:** → unbuilt
- **Prototype:** 2ab66f4, `prototype/wardrobe--garment.html:27`
- **Live:** `index.html`, `src/ui/context.js`, `styles.css`
- **What changed:** A toast with Undo or an action has no timer; it leaves on Close, on Undo or on the next action. A plain status toast still times out (UX FORM-11). Port: Task 4.
- **Also needs:** spec toast rule in `docs/spec/04-design-system.md`; `toast.close` in every catalog; `tests/context.test.js`

## Settings · rows — the value wraps under the label at 320px

- **Direction:** → unbuilt
- **Prototype:** 2ab66f4, `prototype/css/styles.css:156`
- **Live:** `styles.css`
- **What changed:** No view is wider than the screen at 320px: a Settings row puts its value under the label when there is no room (UX VIS-4, LAY-7). Port: Task 7.
- **Also needs:** rule in `docs/spec/05-layout.md`

## All pages · body — Skip to content link

- **Direction:** → unbuilt
- **Prototype:** 2ab66f4, `prototype/wardrobe.html:13`
- **Live:** `index.html`, `styles.css`
- **What changed:** First element of the body, hidden until focused, goes to `main#main` (UX NAV-13). Port: Task 7.
- **Also needs:** `nav.skip` in every catalog; `tests/markup.test.js`

## Wardrobe · garment sheet — labelled Type and Season, inline name error

- **Direction:** → unbuilt
- **Prototype:** 2ab66f4, `prototype/wardrobe--garment.html:723`
- **Live:** `index.html`, `src/ui/wardrobe.js`
- **What changed:** The two selects use the `.field` label pattern; an empty name shows its error under the field, not in a toast (UX FORM-2, FORM-3). Port: Task 7.
- **Also needs:** `aria-invalid`/`aria-describedby`; labels in every catalog; `tests/markup.test.js`

## Settings · Preferences — Keyboard shortcuts switch

- **Direction:** → unbuilt
- **Prototype:** 2ab66f4, `prototype/settings.html:5050`
- **Live:** `index.html`, `src/ui/settings.js`, `src/sections.js`
- **What changed:** A switch, on by default, turns off the single-key shortcuts (UX DESK-3). Port: Task 8.
- **Also needs:** storage key `shortcuts`; new SET rule; catalogs; `tests/sections.test.js`, `tests/storage.test.js`

## All pages · tokens — stronger field border

- **Direction:** → unbuilt
- **Prototype:** 2ab66f4, `prototype/css/styles.css:68`
- **Live:** `vendor/design-system/` (from `pwa-design-system`)
- **What changed:** `--control: light-dark(#8a8985, #6b6b67)` reaches 3:1 on `--surface` and `--bg` in both themes (UX VIS-1, VIS-2). The dark `--muted` keeps #b4b4b4 (8.49:1). Port: Task 11, through the design system.
- **Also needs:** a `pwa-design-system` release and sync; remove the prototype override

## All pages · toast — Ready to use offline

- **Direction:** → unbuilt
- **Prototype:** 2ab66f4, `prototype/css/styles.css:2173`
- **Live:** `src/app.js`
- **What changed:** After the first install of the worker, one status toast with no action (UX PWA-3). Port: Task 10.
- **Also needs:** `toast.offlineReady` in every catalog; `docs/spec/02-offline-version.md`

## Not found · page — not-found view

- **Direction:** → unbuilt
- **Prototype:** 4b8f864, `prototype/not-found.html:6`
- **Live:** `404.html`, `src/ui/nav.js`
- **What changed:** An unknown path shows "Page not found", one sentence and links to the four sections; no "404" (UX NAV-8, NAV-9). Port: Task 12.
- **Also needs:** catalogs; spec rule

## Settings, garment sheet · dialog — in-app confirm

- **Direction:** → unbuilt
- **Prototype:** 4b8f864, `prototype/settings.html:5799`
- **Live:** `index.html`, `src/ui/dialog.js`, `src/ui/account.js`, `src/ui/settings.js`, `src/ui/wardrobe.js`
- **What changed:** One modal dialog with a question title, one confirm and one dismiss button replaces the five `window.confirm`; closing the garment sheet with a draft asks "Discard changes?" (UX TOUCH-10, TOUCH-11, FORM-12). Port: Task 12.
- **Also needs:** catalogs; spec rule; a source test with no `window.confirm`

## Palettes · combination — back label names Palettes

- **Direction:** → unbuilt
- **Prototype:** 4b8f864, `prototype/palettes.html:4975`
- **Live:** `index.html`
- **What changed:** The back control of an open combination says "Palettes", not "Back" (UX NAV-5). Port: Task 12.
- **Also needs:** nothing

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

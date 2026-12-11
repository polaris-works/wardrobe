# Design system

The shared tokens, base rules, components, layouts and icon rules come from `pwa-design-system`.
Its rules DS-1 to DS-8 are in its `docs/spec/01-design-system.md`, and LAY-1 to LAY-4 in its
`docs/spec/02-layout.md`. `vendor/design-system/SOURCE.json` names the version and the commit that
this app uses. `tests/design.test.js` runs each rule of `vendor/design-system/rules.js` over the
files of the app, with no skip. `designs/index.html` shows each part, shared and own.

This document holds the rules of the app only.

## The copy

- **DSV-1** `vendor/design-system/` holds `design-system.css`, `catalog.js`, `rules.js`,
  `sheet.js`, the font `geist.woff2` and `SOURCE.json`: the version, the commit and the sha256 of
  each file, and no other file. Only
  `npm run ds` writes it, from `../../personal/pwa-design-system` with no uncommitted change of those files. A
  file that differs from its hash fails `tests/vendor.test.js`. The tests read the copy only, so
  they pass with no `../../personal/pwa-design-system`.
- **DSV-2** `index.html` and `designs/index.html` link `vendor/design-system/design-system.css`
  before `styles.css`, and `SHELL` of `sw.js` has both, `sheet.js` and `geist.woff2` (SW-2). A layer of the two sheets is one
  layer: a rule of `styles.css` comes after the shared rules of its layer.
- **DSV-3** `styles.css` starts with the same layer statement and holds the parts of the app only:
  its tokens, the `body` rule and the font of the controls, the components of the app, the screen parts, and
  its version of a shared component. A version of a shared component starts with the block
  `/* @extends <name> */`, in the same layer, so that it wins; the block documents the parts,
  variants and states that the app adds. No other rule of `components` or `layouts` repeats a
  selector of the shared sheet. The app has a version of
  `segmented` in `wardrobe-cards` (WAR-11), `fit-pick`, `slot-pick` and `season-pick`, of `list-group` in `settings`: the select of a row of Preferences lies over the row, or shows at its end under a fine pointer from 1024px (SET-1), and
  versions of `nav-bar` and `app-header` for the top bar (DSV-5), and a version of `switch` with
  an ink track.
- **DSV-4** A change of a shared part is made in `pwa-design-system`, then `npm run ds` here.
  Nothing edits `vendor/` by hand, and `npm run init` copies it as it is (ENG-17).

## Layout

- **DSV-5** The width classes are phone below 600px, foldable 600–839px, tablet 840–1023px and
  desktop from 1024px: `BREAKPOINTS` of `src/device.js`, and `styles.css` has no media width
  other than `min-width` 600, 840 or 1024px. A script asks for a class with `atLeast`. The app follows LAY-1 to LAY-5 with one exception: it has no rail. From 600px the
  navigation is a top bar (NAV-4, NAV-5), a version of `nav-bar`, and from 1024px a sidebar of
  `--sidebar-width` in the look of the top bar, at the start of a centred frame of at most
  `--frame-max`, 1440px in the app. The content takes the full width of the frame. Below 1024px
  `--rail-width` is `--frame-side`, so the `body` rule pads the frame's side margin at the start and
  at the end (LAY-4); from 1024px `--rail-width` adds the sidebar, as LAY-1 says. The shared toast
  and sheets stay inside the frame. The version of `app-header` is the title row: a
  title at `--screen-title` (`--screen-title-phone` below 600px; 2.5rem from 1024px, one step over the 2rem of 600–1023px) and the summary of the view
  (NAV-8) at `--text-m`, with `--title-row-space` under it from 600px. The heads of the garment
  groups, the random panel and the outfits are at `--section-title`, weight `--weight-book`. `styles.css` has no version of `sheet`.
- **DSV-6** The garment sheet and the What's new sheet have a head, so from 840px each is the card
  of LAY-5 at the end of the frame. `src/app.js` writes the height of the header to
  `--header-height` with a `ResizeObserver`.
- **DSV-7** The size of a target follows the pointer, not the width. An inline module in the
  `<head>` of `index.html` sets `html[data-pointer]` to `fine` or `coarse` from `(pointer: fine)`
  and follows its changes (`watchPointer` of `src/device.js`). A fine pointer sets `--tap` to 40px
  and `--tap-l` to 44px at every width; a coarse pointer keeps 48px and 56px, also at 1440px. Under
  `(hover: hover)` and a fine pointer, a garment card underlines its name and rings its picture with
  `--line`, and a Settings row takes `--surface-2`.
- **DSV-8** A toast with **Undo** or another action has no timer (UX FORM-11): it stays until the
  user takes the action, presses its Close sign `#toast-close` (`toast.close`, icon `close`) or a new toast
  replaces it. A toast with no action is a status and hides after `MESSAGE_MS`, 3 seconds.
- **DSV-9** Below 840px every input, select and text area has text of `--field-text` (1rem), so a phone
  does not zoom in on focus (UX FORM-9); from 840px each takes its size of the components again
  (`revert-layer`). A `.sheet-body` has `overscroll-behavior: contain` (UX PWA-7). The header, the
  navigation and the buttons have `user-select: none`, so a long press selects no text (UX PWA-8).
- **DSV-10** The two `meta[name=theme-color]` of `index.html` hold the `--bg` of the light and of the
  dark theme. With the theme `light` or `dark` both take the `--bg` of that theme; with `system` each
  takes its own again (`applyTheme` of `src/ui/context.js`, at start and on each change).

## Parts of the app

The parts of `styles.css`, by layer. The shared parts are in the design system.

| Layer | Parts |
|---|---|
| tokens | the catalogue look: `--screen-title` (`-phone`, `-weight`, `-track`, `-leading`), `--photo-ground`, `--grid-gap` (`-wide`), `--grid-row-gap-wide`, `--section-title`, `--title-row-space`, `--chip-compact`, `--frame-max`, `--panel-width`, `--card-min`, `--band-pad`, `--field-tall`, `--field-short`, `--strip-height`, `--topbar-height`, `--nav-height`, `--wordmark` (`-track`). `--primary` is the ink of the design system; `--done` is `--ink` and `--done-soft` is `--surface-2`, so the chrome has no colour: pills, the checked state and the current version are ink on stone |
| tokens | `--settings-max` (SET-2), `--settings-select-min` (SET-1) |
| components | `swatch`, `strip`, `color-fields`, `swatch-grid`, `garment-picture`, `color-band`, `look`, `image-slider`, `image-grid`, `color-pick`, `detail-back`, `outfits`, `season-filter`, `confirm` (NAV-15), `not-found` (NAV-14) · versions of `switch` (the knob is `--on-ink` on the ink track), `nav-bar` and `app-header` (DSV-5) |
| layouts | version of `pane` with the variants `single` (Wardrobe) and `wide` (Combinations) (LAY-3) |
| screens | wardrobe: `garment-groups`, `garment-card`, `random-panel`, `garment-detail`, `garment-facts` · combinations: `combo-row`, `combo-head`, `size-filter`, `wearable-switch` · settings: `settings` (`settings-section`, `settings-hint`, version of `list-group`), `about`, `version-status` · nav: `dust` · onboarding: `onboarding`, `onboarding-art` |

# Layout and navigation

Rules of `src/sections.js`, `src/modules.js`, `src/onboarding.js` and the views `nav`, `dust` and
`onboarding` of `src/ui/`.

## Size classes

The size classes, the navigation element, the `pane` layout and the safe areas are the rules
LAY-1 to LAY-5 of the design system (04-design-system), with the one exception of DSV-5: four
width classes, a top bar in place of the rail from 600px, and from 1024px a sidebar in the look
of the top bar at the start of a centred frame.
From 840px the detail of the pane is a card beside the list. In this app the Wardrobe and Combinations sections use the `pane` layout
(LAY-3). Wardrobe uses the variant `single`: below 840px its detail shows alone, from 840px it
stands beside the grid, and with no garment open there is no detail. From 840px, with no combination open, the detail of
Combinations says `combinations.pick`.

## Navigation

- **NAV-1** The sections are `wardrobe`, `fill`, `combinations` and `settings`, in the order of
  `SECTIONS`. The navigation shows one item for each section that is on (MOD-1). The current one
  has `aria-current="page"`, and its title is the title of the header. Each item is a link to the
  path of its section (`pathOf`, NAV-10): a plain click changes the section in place; Ctrl, Shift,
  ⌘ or the middle button open the path in a new tab or window.
- **NAV-2** A horizontal slide of a touch or a pen (`slides`) of at least 60 px that starts in the
  header or the content, out of a row and of a field, goes to the next section (slide left) or the
  previous one (slide right). A mouse drag selects and changes no section. It stops at the first
  and the last section. Below 1024px the content comes in from its side; from 1024px it shows in place.
- **NAV-3** Where a detail shows alone (`detailAlone`: a garment, a combination or a Fill candidate (FIL-10) below 840px), a slide to the right of NAV-2, of a touch or a pen, closes it and shows its list again, which comes in
  from the left. A slide to the left still goes to the next section. A slide that starts on the image slider
  (WAR-4) moves the slider only. The **Back** of a detail
  starts with an arrow that lines up with the content edge, and names the list it goes back to: the
  **Back** of a combination reads `nav.combinations`, of a Fill candidate `nav.fill`.
- **NAV-4** Below 600px the navigation is the bottom bar, `--nav-height` (56px) high, with the
  name of each section as text, no icon and no pill; the current one is in `--text` at
  `--weight-book`. No bar is above the title row: it is the first thing on the screen, clears
  the status bar itself (`env(safe-area-inset-top)`) and has no rule under it. From 600px it is a top bar of `--topbar-height` above the title
  row, and from 1024px a sidebar of `--sidebar-width` at the start of the frame (DSV-5).
- **NAV-5** The top bar spans the frame, over a `--line` rule. From start to end it shows the
  wordmark (`app.name` in capitals), the sections as text with no icon, the current one in
  `--text` and the others in `--muted`, and with no session (ACC-10) the text `nav.local` at the
  end. From 1024px the sidebar shows the same parts from top to bottom, with `nav.local` in
  `--muted` at its foot and a `--line` rule on its end side.
- **NAV-6** Below 600px the add of Wardrobe is the floating `+` of the design system (`.fab`), an
  icon-only button named **Add garment** at the bottom right above the bottom bar; the header has
  no add there. From 600px it is the button **Add garment** of the header, a text button with no
  icon at the end of the title row, and the fab does not show. An open garment hides the fab.
  While the empty state shows its own **Add garment**, neither shows. Below 1024px the add opens the sheet of WAR-3; from 1024px it
  opens an empty editor in the detail pane (WAR-13).
- **NAV-7** An open detail of a garment, of a combination or of a Fill candidate has its own entry
  of the history. The **Back** of the phone, also the slide from the edge of the screen, closes the
  detail and shows its list again; it does not close the app. A detail that the app closes leaves
  its entry, so the next **Back** acts as before the detail opened. The entry of a detail has the
  URL of its section with `?garment=<id>`, `?palette=<n>` or `?candidate=<key>` (`searchOf`, `detailOf`); a detail that
  changes in place replaces it. The `popstate` handler adds no entry: the entry of a detail that
  opened during a `history.back()` of the app is pushed after it. The editor of the detail pane
  (WAR-13), a new garment too, is a detail: **Next** and **Previous** keep its one entry in place
  (`historyMode`), so one **Back** after any number of them closes the editor, after the save of a
  draft; a save that fails keeps the editor and its entry.
- **NAV-8** Under the title of each view the header shows its summary. Wardrobe:
  `wardrobe.summary` with `garments.count`, the count of garments with an image, and
  `combinations.count` of `countOutfits` (OUT-10) under the season filter, each count in its plural, the
  count of sets of the family in use and its name `family.<id>` (FAM-1). Palettes:
  `combinations.summary` with the count of sets of the family in use that have an outfit under
  the season filter, the count of its sets and its name. Fill: `fill.summary`
  with the count of rows of FIL-1, and none with no row. Settings: the email of
  the account with a session, else `nav.local`. With no garment, Wardrobe and Palettes show no
  summary.
- **NAV-9** Out of a field (`input`, `textarea`, `select`, `[contenteditable]`), with no Ctrl, Alt
  or Meta held and with no sheet or dialog open, the keys `1` to `4` open the section at that place
  of the navigation (none past its end), and `N` in Wardrobe opens the add of a garment
  (`keyAction`), while the shortcuts are on (SET-7). Esc keeps its role.
- **NAV-10** Each section has a path relative to the deploy (`pathOf`, `viewOf`): Wardrobe the
  deploy path itself and `wardrobe`, Fill `fill-wardrobe`, Palettes `palettes`, Settings
  `settings`. A change of section adds an entry of the history; Back and Forward show the section
  of the entry, after NAV-7 closes an open detail. At start the path opens its section; a section
  that is off (MOD-1) opens the section shown and replaces the URL; a path that is no section shows
  the not-found view (NAV-14) and keeps its URL. `index.html` is a path of Wardrobe.
  A query of a detail that exists (NAV-7) opens it at start over its section: the URL of the section
  replaces the first entry and the detail gets its own entry, so **Back** shows the list. A garment
  or palette that does not exist, or a palette that is no integer, opens the section only, with
  its URL and no entry added.
- **NAV-11** The title of the page names the view (`titleOf`): `<section> - Attire`, and with an
  open garment, combination or Fill candidate `<detail> · <section> - Attire`. A change of section, Back and
  Forward too, moves the focus to the title of the view. A detail that opens moves the focus to its
  heading; a detail that closes gives it back to the card or the row that opened it, else to the
  title of the view. The editor of the pane keeps its own focus (WAR-13).
- **NAV-12** A modal layer (the garment sheet, What's new, the walkthrough, the account screens)
  holds the focus (`src/ui/layer.js`): while it is open the header, the content and the navigation
  are `inert`, and Tab and Shift+Tab wrap among its controls (`trapStep`). Its close gives the focus
  back to the control that opened it while that control is on the page, else to the title of the
  view (`returnTarget`).
- **NAV-13** The first element of the body is **Skip to content** (`nav.skip`), a link to
  `main#main` (`tabindex="-1"`) out of sight until it has the focus, then at the top start over the
  header. It is the first stop of Tab.
- **NAV-14** A path that is no section shows the not-found view alone, with its URL: the title
  `notFound.title`, no summary, the sentence `notFound.text` and a link to each section that is on,
  which opens it as an item of the navigation. No item is current. Back to such a path shows the
  view again. Pages answers an unknown path with `404.html`, the copy of `index.html` that the
  deploy writes.
- **NAV-15** A question before an action is the app's own dialog (`ask` of `src/ui/dialog.js`), never
  `window.confirm`: a native modal `dialog` held as a layer (NAV-12), with a title that asks the
  question, an optional line on what happens, then the dismiss (`action.cancel` unless named) and
  the action by name, in the colour of danger when it destroys data. Only the action answers yes;
  the dismiss, Esc and a tap on the backdrop answer no. While it asks, the keys of the app wait.

## Modules

- **MOD-1** `MODULES` lists the parts that Settings turns off, in this order: `combinations`,
  which shows the Combinations section, and `fill`, which shows the Fill section. With a module off, its sections leave the navigation, and a view of one
  of them goes to the first section that is on.
- **MOD-2** The modules that are off are a preference of the device under `wardrobe.modules`,
  not part of the doc. No module off removes the key.
- **MOD-3** A switch of Modules animates the item of its section: it breaks into dust and its
  place closes, or its place opens and the dust settles (`src/ui/dust.js`). With reduced motion
  the item goes or comes at once.

## Settings

- **SET-1** Settings is a column of groups, each a `list-group-head` above a `list-group` of
  settings rows, as in pwa-shopping-list: **Backup** (**Export**, **Import**, **Delete all data**), **Preferences**
  (**Language**, **Theme**, **Wardrobe cards** of WAR-11, **Keyboard shortcuts** of SET-7), **Modules** (MOD-1), **Palette families** (SET-5), **Matching** (SET-4), **App** (INS-2) and **Help** (ONB-3),
  then the version lines (VER-4). **Export** shows `garments.count` with the count of garments. A row of Preferences with a select shows its current value and a chevron, and
  a tap on it opens the native picker of its select. From 1024px under a fine pointer (DSV-7) the
  select shows at the end of the row, at least 14rem wide, in place of the value and the chevron,
  and holds the focus ring; a click opens it where the pointer is. A row that opens something ends with a
  chevron.
- **SET-2** **Account** (`settings.accountHint`), **Backup**, **Preferences**, **Modules**
  (`settings.modulesHint`), **Palette families** (`settings.familiesHint`) and **Matching**
  (`settings.matchingHint`) have a line of help below their head at every width.
  The groups are rounded cards on `--surface`, under heads of 16px. From 840px Settings is a
  column of at most 1040px (`--settings-max`) at the start of the frame, and each group is a row:
  its head and its help in a column of `--panel-width` at the left, its rows at the right, the
  groups split by a line.
- **SET-3** **Delete all data** is the last row of Backup, in the colour of danger at normal
  weight, with a chevron. It asks `reset.ask` with `reset.confirm` (NAV-15), or `reset.askLocal` with `reset.confirmLocal` with a session, which also says that
  the session closes and that the garments of the account stay on the server. A yes first stops the
  sync (SYNC-10), then removes each `localStorage` key of the app, `wardrobe.*` (`resetAll`),
  and no key of another app of the origin, then loads the page again: the app starts as a new
  install, with the walkthrough (ONB-1), and a device that had a session opens Sign in (ACC-1). It
  has no Undo. When the removal fails, `error.resetFailed` shows and the page stays. The stop of
  the sync has already removed the session, the sync state and the queue, and put the empty doc in
  place, as far as the storage let it (SYNC-10). A key that `resetAll` did not reach stays. The
  caches of the worker stay, the images of the garments (SW-14) too.
- **SET-4** **Matching** (`settings.matching`) holds the controls of the matching rules (MAT-1),
  in this order: the row `matching.tolerance` with a select of the keys of `TOLERANCES` (MAT-7), the
  switch `matching.neutrals` (OUT-14), the row `matching.contrast` with a
  select of `CONTRASTS` (OUT-13), the row `matching.colorType` with a select of `COLOR_TYPES`
  (FIL-8), and the switch `matching.formality` (OUT-12, WAR-3). A row with a select is drawn as a
  row of Preferences (SET-1). A change stores the choice (MAT-6) and builds the screen again: the
  outfits, the counts, the random outfit and Fill follow it at once.

- **SET-5** **Palette families** (`settings.families`) comes before **Matching**. Its first row,
  `settings.familyInUse`, shows the name of the family in use and a select of the families that
  are on, as the select of Combinations (CMB-5); the choice stays possible while the module
  `combinations` is off. Then one switch for each family of `FAMILIES`, named `family.<id>`, on
  while the family is on. The switch of the last family that is on is disabled (FAM-5). A switch
  stores the families that are off and moves the family in use (FAM-6), closes an open
  combination and builds the screen again.
- **SET-6** A row with no room for its value puts the value and its chevron on a line under the
  label, so no view is wider than the screen at 320px, in any language.
- **SET-7** The last row of Preferences is the switch `settings.shortcuts`, on by default. Off,
  the single-key shortcuts of NAV-9 do nothing (`keyAction` with `shortcuts: false`); Esc, Alt
  with an arrow and Ctrl with Enter keep their role. A change stores the choice in
  `wardrobe.shortcuts` (`off`; on removes the key) and builds the screen again.
## Walkthrough

- **ONB-1** The walkthrough shows at the start of a new install only: no `wardrobe.onboarded`
  flag and no stored doc. A storage that cannot be read counts as seen.
- **ONB-2** It has the pages of `PAGES`, each with a drawing, a title and a text: `welcome` (add a
  garment with its colour), `outfits` (the outfits of the combinations, **Random outfit**),
  `palettes` (Palettes and Fill) and `offline` (the use with and with no network, the sync of an account, install). A
  text names each control by its label in the catalog, as a key or in bold (`textParts`). **Next** goes
  forward, **Skip** and Escape close it, a slide or the arrow keys turn a page. The last page has
  **Start** in place of **Next**, and no **Skip**.
- **ONB-3** A close stores the flag. **Show the introduction** in Settings opens it again.

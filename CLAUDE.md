# wardrobe

Attire: load my clothes and generate outfits. An offline Android PWA in plain HTML, CSS and
ES modules, no build step and no dependencies, scaffolded from `pwa-template`.

## Commands

```sh
npm test                           # unit tests (node --test)
npm run serve                      # http://localhost:4890
npm run icons                      # write the PNG icons again from icons/source.png
npm run shapes                     # cut the shape photos again from icons/shapes-source.png
npm run init -- <slug> "<Name>"    # turn a copy into a new app (once)
npm run release                    # bump, commit and tag vX.Y.Z; git push --follow-tags deploys
npm run ds                         # copy the design system again from ../../personal/pwa-design-system
```

## Conventions

Read `.claude/conventions/` (loaded at session start): GIT, WRITING, CANONICAL,
WORKFLOW, AUTONOMY, ARCHITECTURE, RELEVANT-FILES.

## Changelog and release notes

- `CHANGELOG.md` is the technical record, in English.
- `release-notes/<lang>.md` is what a user reads in the app, one file for each catalog of
  `src/locales/`. A user-visible change adds a bullet under `Unreleased` in every file, in the
  same commit. `npm run release` stops when only some languages have one.

## Prototype first

`prototype/` (`npm run prototype`, http://localhost:4891/) is the design source of every screen. A visible UI
change is designed there first, approved by the user on its screenshot, recorded in `docs/prototype-drift.md`,
and only then ported to `styles.css`, `index.html` and `src/ui/`. The port deletes its drift entry in the same
commit. A change that no one sees (ARIA, roles, focus order) skips the prototype. See `prototype/README.md`.

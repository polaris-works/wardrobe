---
name: prototype-first
description: Use when changing anything the Attire (wardrobe) PWA shows or does — a section, sheet, control, layout, state, colour, or wording — including when the request names styles.css, index.html or a file under src/ui, or sounds too small to be worth prototyping. Not for a change that leaves every screen looking the same (ARIA, roles, focus order). The change is designed in prototype/<page>.html first, approved by the user on its screenshot, recorded in docs/prototype-drift.md, and only then ported to the app.
---
<!-- workflow: no — each phase gates on a human screenshot approval and ask -->

# Prototype First

`prototype/<page>.html` is the design source of a screen; `styles.css`, `index.html` and `src/ui/` are its
implementation. A change is designed in the prototype, seen with your own eyes, approved by
your human partner, written down, and only then built.

## Where a change starts

| Prototype page | Live code it is the design of |
|---|---|
| `prototype/wardrobe.html` | `src/ui/wardrobe.js`, `src/ui/outfit.js`, the shell in `index.html` |
| `prototype/wardrobe--garment.html` | the garment detail in `src/ui/wardrobe.js`, `src/ui/outfit.js` |
| `prototype/fill.html` | `src/ui/fill.js` |
| `prototype/fill--candidate.html` | the candidate page in `src/ui/fill.js`, `src/ui/outfit.js` |
| `prototype/palettes.html` | `src/ui/combinations.js` |
| `prototype/settings.html` | `src/ui/settings.js`, `src/ui/account.js` |
| `prototype/shapes.html` | the shape photo of `picture()` in `src/ui/outfit.js` (test page) |
| `prototype/css/styles.css` | `styles.css`, rule for rule |
| `prototype/app.js`, `prototype/mock.js` | nothing: mock behaviour and the mockup panel |

`prototype/page.mjs` captures a new page or state from the running app (see `prototype/README.md`).
Add a row when a page is added. A region shared by several pages (a top bar, a nav) is
copied into each page: a change to it goes into every page that carries it, in the same
commit.

Regions carry an `id` (or a `data-region` attribute). A drift entry is keyed on that
`<page> · <region>`, so the port never has to guess where to start.

## The Iron Law

**No live-app change without a validated, approved prototype change and a drift entry first.**

Already edited the app (`styles.css`, `index.html`, `src/ui/`)? Revert it. Design it in the prototype and come back
through the phases. "Revert" means revert — don't keep the diff in a scratch file, don't
leave it staged, don't port it back from memory once the prototype catches up.

**No exceptions:**
- Not for a one-line change
- Not when the request names the component directly
- Not when the prototype already looks close enough
- Not "I'll mirror it into the prototype right after"

**Out of scope:** code that no screen reflects (`src/` outside `src/ui/`, `sw.js`, sync, storage). The moment a
screen changes, this skill applies again.

**Also out of scope: a change that no one sees** — ARIA, roles, an accessible name that is not visible text, focus
order. Make it in the app directly, with no page change and no drift entry (`CLAUDE.md`, "Prototype first").

## The five phases

**Create one todo per phase.** Phases 1–3 are one session's work; phases 4–5 start only
on an ask — the end-of-phase-3 question, or your human partner's own words.

### 1. Prototype

Edit the page from the table above. Nothing else — no file of the app (`styles.css`, `index.html`, `src/ui/`) is open
in this phase. A new region gets an `id` like its neighbours: phase 3 keys on it.

### 2. Validate

Serve the prototype and look at it in a real browser:

```bash
npm run prototype     # http://localhost:4891/ — run it in the background; it live-reloads
```

Open `http://localhost:4891/<page>.html` with agent-browser (the mockup panel, bottom left,
sets the theme and the width class: check light and dark), drive the flow you changed, take a screenshot, and
read the console. Use the server, not `file://`: pages link to each other and reload live.

Validated means **all three**: the flow works, the console has no errors, and the
screenshot shows what you intended.

**Then STOP and show your human partner the screenshot.** Ask with one `AskUserQuestion`
that names the full local URL, so `show-before-ask.sh` opens it. **Their yes is the gate.**

No yes, no phase 3 — iterate on the prototype and validate again. Their silence is not a
yes; a yes to an earlier iteration is not a yes to this one.

### 3. Record the drift

Append one entry to `docs/prototype-drift.md` using the template below. Porting is a separate ask,
not the natural next step.

One entry per region key. If the key already has an entry, extend that one rather than
adding a second.

Commit the prototype change and the drift entry together.

**Then ask once, with one `AskUserQuestion`** (header `Port`), whether to port it now:

- **Port now (Recommended)** — their pick is the ask phase 4 needs; go straight on.
- **Not now** — the entry stays in `docs/prototype-drift.md`; end the turn.

Ask only after the commit, never before the screenshot yes. Ask once.

### 4. Port

Starts only when your human partner asks for it: "Port now" on the end-of-phase-3
question, or their own words ("work the drift", "port it").

Read `docs/prototype-drift.md`, agree which entries to take, then for each one:

- Implement it in the app (`styles.css`, `index.html`, `src/ui/`), test-first, starting from the test beside the
  component.
- Run `npm test`, and change the rule in `docs/spec/` in the same commit (`.githooks/pre-commit`).
- Add a bullet under `Unreleased` in every `release-notes/<lang>.md` and in `CHANGELOG.md`.
- Look at it in the running live app (`http://localhost:4890/`, `npm run serve` or the Docker service) with
  agent-browser, and put its screenshot beside the approved prototype screenshot. Passing
  tests prove the code runs; only this proves the port matches what was approved.

### 5. Clear

Delete the entry **in the same commit as its port**.

Not a follow-up commit, not a tidy-up at the end of the batch. Bound this way, a non-empty
`docs/prototype-drift.md` always means genuinely unported design, and `git log -p docs/prototype-drift.md`
reads as the history of design reaching code.

**Then ask once, with one `AskUserQuestion`** (header `Push`), whether to push:

- **Push (Recommended)** — their pick is the ask `GIT.md` requires. Run `git pull --rebase`,
  then `git push`. Never force-push.
- **Not now** — the commits stay local; end the turn.

Ask only after the port commit lands with its checks green. One question for the whole
batch, not one per entry.

## Drift entry template

Every field is REQUIRED. An entry that can't fill one isn't ready — go back and find out. When the file has no
entry, `## Entries` holds `None.`

```markdown
## <page> · <region> — <what the disagreement is, in a few words>

- **Direction:** → unbuilt | ← stale
- **Prototype:** <commit sha>, `prototype/<page>.html:<line>` (or `prototype/css/styles.css:<line>`)
- **Live:** <file of styles.css, index.html or src/ui/ that owns the region, or will own it>
- **What changed:** <the design decision, not the diff — what it should do and why>
- **Also needs:** <tests, shared types, server field — or "nothing">
```

**Also needs** is where a blocker belongs, not a reason to skip the entry. If the port
needs a concept the live app doesn't have yet, name it there and say the entry is blocked
on it.

**Direction** says which side moves. `→ unbuilt` is the normal case: phase 4 ports it.
`← stale` is the reverse: the app changed and the prototype was never brought along, so the
fix is an edit to the prototype page.

The entry is a handoff to a session with no memory of this conversation. Before writing it
down, ask: could someone port this from the file alone? If not, it isn't finished.

## Auditing for drift you didn't create

Drift also arrives without the phases — a hurried prototype edit, a live change that quietly
diverged. For each page in the table, read the prototype's markup against the live
component it maps to, and compare four things: the controls offered, the states rendered,
the wording, and the behaviour on click. Record each difference as a drift entry with its
direction.

## Rationalization table

| Excuse | Reality |
|---|---|
| "It's a one-line CSS change" | One line in the prototype too. The phases cost minutes. |
| "They asked me to change the component" | They asked for the outcome. The path through it is still the prototype. |
| "I'll do both at once and keep them in sync" | Then nothing was validated before it was built. |
| "The screenshot obviously looks right" | Obvious to you isn't approved by them. |
| "Tests pass, the port is done" | Tests don't see the design. Compare the live screenshot with the approved one. |
| "Writing the drift entry is bookkeeping" | The entry is what survives the session ending mid-port. |
| "I'll delete the drift entries once the batch is done" | Then a crash mid-batch leaves entries claiming work that shipped. |
| "This is server work, the skill doesn't apply" | Only if no screen changes. |

## Red flags — STOP

- A file of the app (`styles.css`, `index.html`, `src/ui/`) is open and no drift entry names it
- Moving to phase 3 without an explicit yes on the screenshot
- A shared-region change in one page only
- Writing a drift entry with a blank or hedged field
- Porting without "Port now" or an ask
- Calling a port done without looking at it on :4890
- Deleting a drift entry in a commit that changes nothing else
- Pushing without "Push" or an ask

## Quick reference

| Phase | Touches | Ends when |
|---|---|---|
| 1 Prototype | `prototype/<page>.html` | The change is in the prototype, tagged |
| 2 Validate | `serve.mjs`, agent-browser on :4891 | **They say yes to the screenshot** |
| 3 Drift | `docs/prototype-drift.md` | Entry committed with the prototype change — then ask once: port now or stop |
| 4 Port | the app (`styles.css`, `index.html`, `src/ui/`), its tests | Checks pass and :4890 matches the approved screenshot |
| 5 Clear | `docs/prototype-drift.md` | Entry deleted in the port's own commit — then ask once: push or stop |

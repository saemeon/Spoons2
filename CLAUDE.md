# Spoons2

hub: toolkit
JavaScript Spoons for Hammerspoon 2, not Python: no kind or stage labels.

A collection of small, reusable Spoons, made from Hammerspoon's Spoons2Template. The launcher is a product of its own in `~/Git/CommandLayer.spoon2`; it may use a Spoon from here, never the other way round.
- Read `devdocs/memory.md` before larger tasks. Decisions and findings: `devdocs/log.md`. Todos: `ROADMAP.md`.
- Spoon conventions and the template's tooling: @AGENTS.md

## Commands
- `npm run lint`, `npm test`, `npm run typecheck`, `npm run build`, `npm run readme`

## RichChooser
- `lib/geometry.js`, `lib/layers.js` and `lib/looks.js` never touch `hs`; everything that does is in `lib/chooser.js`.
- Everything that is drawn is a layer. A look is data: a new look needs no code.
- It filters and ranks nothing: the rows come from whoever uses it.

## Facts
- The tests prove the pure logic and the wiring against a fake `hs`. How it looks has to be seen on screen.
- A test on screen takes the keyboard: announce it on the screen first.
- Commit as you go on `main`, one dry sentence each. Never push.

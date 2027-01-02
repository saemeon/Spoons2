# Spoons2

hub: toolkit
JavaScript Spoons for Hammerspoon 2, not Python: no kind or stage labels.

A collection of small, reusable Spoons, made from Hammerspoon's Spoons2Template. The launcher is a product of its own in `~/Git/CommandLayer.spoon2`; it may use a Spoon from here, never the other way round.
- Read `devdocs/memory.md` before larger tasks. Decisions and findings: `devdocs/log.md`. Todos: `ROADMAP.md`.
- Spoon conventions and the template's tooling: @AGENTS.md

## Commands
- `npm run lint`, `npm test`, `npm run typecheck`, `npm run build`, `npm run readme`
- Run `npm run build` before `npm run typecheck`: the type check reads the built declarations.
- `npm run test:screen -- <part>`: RichChooser in the running app, 5 to 15 seconds for a part with 3 of notice, listed in `tests/screen/run.js`. Run the parts that a change touches; without a part it runs all, about 35 seconds. One session at a time.

## The shared core
- `drawing/` has what more than one Spoon draws with: what is in it, and how to use or add an element, is in `devdocs/drawing.md`.
- `lib/drawing/` in a Spoon is a copy. Change `drawing/`, then `npm run drawing`. It never decides where something goes or when it moves.
- CanvasElements offers `drawing/index.js` to other people, and no Spoon here needs it. A name or setting that changes there changes for them.

## RichChooser
- Which part does what, and where to look when something is wrong: `devdocs/design.md`.
- Only `lib/host/`, `lib/drawing/host/` and `lib/chooser.js` touch `hs`. A file in `lib/host/` requires no other file.
- Everything that is drawn is a layer. A look is a layout (sizes and parts, no colours) and a theme (colours, no sizes). Both are data: a new one needs no code.
- It filters and ranks nothing: the rows come from whoever uses it.

## KeyPanel
- Which part does what: `devdocs/keypanel.md`. Only `lib/host/`, `lib/drawing/host/` and `lib/panel.js` touch `hs`.

## VoiceInput and ScreenEffects
- VoiceInput: which part does what is in `devdocs/voiceinput.md`.
- ScreenEffects: `devdocs/screeneffects.md`, also how to add an effect. New actors, things and slogans are data; the engine stays as it is.

## KeyboardLock
- Which part does what, and why it always unlocks: `devdocs/keyboardlock.md`. Keep to it: the keys are taken last, and every way out is `unlock()`.
- Never lock the real keyboard in a test without the owner's yes.

## WiiM
- Only `lib/host/` touches the network. Send nothing to a real speaker without the owner's yes: a command can change what plays.

## MediaStack
- Which part does what, and how to add a service: `devdocs/mediastack.md`. Only `lib/host/` touches `hs`, only `lib/commandlayer/` knows the launcher.
- Send nothing to a real server without the owner's yes. Never put a key or a real address into code, tests, documents or chat.

## Timers
- Which part does what: `devdocs/timers.md`. Only `lib/host/` touches `hs`, only `lib/commandlayer.js` knows the launcher. The comment at the top of it is the text of the Spoon's page on Command Layer's website.

## Facts
- The tests prove the pure logic and the wiring against a fake `hs`. How it looks has to be seen on screen.
- A test on screen takes the keyboard: announce it on the screen first.
- Commit as you go on `main`, one dry sentence each. Never push.

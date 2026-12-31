# Work on the Spoons

You need [Node.js](https://nodejs.org) 22 or later. Run `npm install` once, then:

| Command | What it does |
| --- | --- |
| `npm run lint` | Checks each `spoon.json` and the JavaScript |
| `npm test` | Tests the Spoons and the tooling |
| `npm run typecheck` | Checks the calls to Hammerspoon 2's API |
| `npm run build` | Writes the type declarations that each Spoon ships |
| `npm run test:screen` | Tries RichChooser in the running app; it takes the keyboard for some seconds |
| `npm run readme` | Updates the list of Spoons in the README |
| `npm run docs` | Builds the documentation into `_site/` |

How the Spoons are built, and where to look when something is wrong: [RichChooser](devdocs/design.md), [KeyPanel](devdocs/keypanel.md), [what they draw with, and CanvasElements](devdocs/drawing.md), [VoiceInput](devdocs/voiceinput.md), [ScreenEffects](devdocs/screeneffects.md) and [its engine](ScreenEffects.spoon2/lib/engine/README.md), [MediaStack](devdocs/mediastack.md), [Timers](devdocs/timers.md), [KeyboardLock](devdocs/keyboardlock.md).

The tooling comes from [Spoons2Template](https://github.com/Hammerspoon/Spoons2Template).

## The README

`npm run readme` writes everything between the markers. It takes a Spoon's description and its first example from the comment at the top of `init.js`; further examples, after a line that begins with `// or`, are only in the documentation. `tools/readme.json` says which Spoons come first and which pictures a Spoon shows. The first of its pictures, or the first row of them, is always visible; the others are in the closed part.

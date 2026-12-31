# Key Panel: scope

Status: the owner chose option B on 2026-12-31. KeyPanel 0.1.0 is built with the proposed answers to questions 2 to 5, which the owner has not confirmed. This page is the comparison as it was before building; what was built is in `keypanel.md`.

**Recommendation: option B.** Key Panel becomes a Spoon of its own. It starts with exact copies of two small files of RichChooser, and a test keeps them equal. A shared core comes later, if both Spoons show that they need one.

## What it is for
A key panel shows a short, fixed list as tiles. Each tile has a key, and one press picks it. The app in front keeps the keyboard focus. The Key Guide is the same panel with another look.

It is not for:
- **typing or searching.** That is RichChooser. A grid of tiles *with* a text field, such as an emoji picker, also belongs there (it is an idea in `ROADMAP.md`).
- **knowing what comes next.** Whoever uses the panel gives the next rows. It keeps no levels and knows no key sequences.
- **running commands, or binding the key that opens it.**

## Verified facts
Read in the code, not tried on screen. CommandLayer at 32803df, Hammerspoon 2 at 2.0.1 plus one commit.

**The two differ in who holds the keyboard**
- In RichChooser the native field does (`host/field.js`, 151 lines): arrows, return, escape, and closing at a click elsewhere come from it.
- The key panel has no field. `host/keypanel.js` (279 lines) takes 42 hotkeys while it is open: 36 letters and digits, 4 arrows, return and backspace. A listener notices clicks outside. CommandLayer itself binds escape (`init.js`, `bind`).
- So the same letter key types in one and picks in the other.

**What they could share**

| Part of RichChooser | Lines | For Key Panel |
| --- | --- | --- |
| `layers/shapes.js`, `host/icons.js` | 102 | usable as they are |
| `report.js` | 43 | needs the Spoon's name as a parameter |
| `host/surface.js` | 44 | needs a window level and a way to resize |
| parts of `layers/index.js`, `looks.js`, `options.js` | at most 95 | need changes: `compose` knows the list, `resolve` knows RichChooser's sizes |
| the rest: field, model, geometry, wheel, list, footer | about 1,300 | not usable: one column, scrolling by points, a text |

**Effects shares nothing useful.** It animates elements on a canvas that ignores the mouse.

**How Spoons can share code**
- `spoon.json` has no field for dependencies, and the guide describes none. The installer copies one Spoon's directory.
- The installer refuses a Spoon that contains a symbolic link (`SpoonArchive.swift`, `containsSymlink`).
- `X.spoon2` is installed as `Spoons/X`. So a `require` of `../RichChooser.spoon2/…` works in this repository and fails after installing.
- One Spoon can call `hs.spoons.load("X")`, but it throws when X is not installed.

**A similar Spoon exists.** `hs_menu-gt` (1,658 lines) draws tiles with letters, but keeps its own sessions and levels (from CommandLayer's log of 2026-12-28; not read again).

## Options
Effort and impact are estimates.

| | What changes | Effort | Impact |
| --- | --- | --- | --- |
| **A. Extend RichChooser** | The field becomes optional. Changes in `chooser`, `geometry`, `model`, `looks`, `options`, `layers/index` and `host/keys`; new tile layers. | High | One Spoon, but two ways to hold the keyboard and two geometries in it. Many options would work in only one mode. A bug no longer belongs to one part. |
| **B. A Spoon of its own** | About 500 lines in small files, 102 of them copied. RichChooser does not change. | Medium | Clear parts. Some similar code in both, mostly for looks and options. |
| **C. Shared core now** | As B, and RichChooser is taken apart while its first version is still being tested. | High | At most 285 lines exist once. The core is shaped by one real user and a guess about the second. |

**If code is shared, how?**

| Way | Good | Bad |
| --- | --- | --- |
| A Spoon that others need | one copy on the Mac | the user must install two; versions can stop fitting; CommandLayer would have to ship and connect both |
| A folder that the build copies into each Spoon | one source; each Spoon is complete | changes `tools/build.js`, which comes from the template; copies must not be edited |
| **Copies and a test that they are equal** | no new tooling; each Spoon is complete | a fix is copied by hand; the test only reminds |

The third is enough for two files. The second is better from about five files on. I advise against the first.

**What waiting costs.** Until then, a fix in the looks or options code may be needed twice. Taking the core out later moves files and changes `require` paths; the public API of both Spoons stays. **Take the core out when** the same fix was needed in both Spoons, or a third Spoon draws panels.

## Sketch of the API (proposal)
```js
const panel = hs.spoons.KeyPanel.create({
    look: "tiles",                      // or "guide", or an object
    title: "Media",
    lines: ["Speaker: 35"],             // text above the tiles
    rows: [
        { label: "Pause", key: "d", icon: { symbol: "pause" }, stay: true },
        { label: "Louder", key: "k", description: "35", repeat: true, stay: true },
        { label: "Windows", leads: true },   // no key given: it gets a free letter; `leads` draws an arrow
    ],
    delay: 0,                           // seconds until it is drawn; its keys work at once
    onPick: (row) => {},                // the panel closes first, unless the row has `stay`
    onBack: () => {},                   // backspace; without it, backspace closes
    onDismiss: (reason) => {},          // "escape" or "away"
})
panel.show(); panel.update({ title, lines, rows }); panel.hide()
```
`screen`, `appearance` and `layers` work as in RichChooser. The two looks are data:

| | `tiles` | `guide` |
| --- | --- | --- |
| Place | middle, a third of the free height above it | lower edge |
| Tile | 116 × 104: icon, key, label, description | 230 × 32, one line: key, icon, label |
| Columns | 3 to 4; 6 from 13 tiles on | 1 to 4 |

The parts are split as in RichChooser, plus `keys.js`: which row gets which key. In CommandLayer, a small presenter would turn a view into these options.

## Open questions
1. **Is Key Panel a Spoon of its own (B)?** This comes first; the others depend on it. *Proposed: yes.*
2. Does the first version have both looks? *Proposed: yes. The second look shows whether looks are really data.*
3. What does a letter without a tile do? Today nothing happens, and the app in front does not get it. *Proposed: keep that.*
4. Should the panel handle levels or key sequences itself? *Proposed: no. `onPick` can call `update` with the next rows.*
5. Is `KeyPanel` the right name, with the guide as a look of it? *Proposed: yes.*

## For the RichChooser session
Not changed here:
- `host/icons.js` gives a symbol as macOS makes it. CommandLayer found that symbols are drawn black and cannot be seen on a dark panel, so it tints them. RichChooser probably has this fault; it has to be seen on screen.
- For a core: `createGuard` would take the Spoon's name, and `createSurface` a window level.

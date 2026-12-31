# ScreenText: which part does what

| Part | Does |
| --- | --- |
| `init.js` | the methods, the settings, the clipboard and the messages |
| `lib/host/picture.js` | the permission, `screencapture`, and deleting the picture in every case |
| `lib/host/reading.js` | the text with `hs.ocr`, and the codes with Vision through `osascript` |

A picture exists only inside `withPicture()`: it takes it, lets it be read and deletes it in `finally`. `stopAll()` deletes those that a reload interrupts.

## When something is wrong, look there
| What you see | Where |
| --- | --- |
| "may not record the screen" | Hammerspoon's settings, Permissions |
| Nothing happens after drawing | Control was held, so macOS copied the picture; or another area is still being read |
| A language comes out wrong or empty | the setting `languages`; a code that macOS does not know is ignored |
| A code is not read | `codes()` in `reading.js`; an error of it is in the console |
| Text is missing from `readScreen()` | the frame after `-R` in `picture.js` |

## Not there
- A plugin for Command Layer. `bindings` is enough for the action; "Copy Text" on a picture file would need `commandLayer` with a command that calls `readFile()`.

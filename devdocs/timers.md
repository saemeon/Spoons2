# Timers: which part does what

A timer is one record. A running one has `end`, the moment it ends; a paused one has `left`. The Pomodoro is a timer with the id `pomodoro`, a `phase` and a `round`.

| Part | Does | Must not |
| --- | --- | --- |
| `lib/length.js` | reads a length and a name, writes a length and the time left | touch `hs`, read the clock |
| `lib/pomodoro.js` | knows which phase follows | touch `hs` |
| `lib/timers.js` | the records: start, pause, resume, end, keep | touch `hs`; it gets the clock and all else |
| `lib/words.js` | the texts of the notification, the menu and the launcher's rows | touch `hs` |
| `lib/host/mac.js` | the clock, what is kept, the notification, the sound, the question | know a timer |
| `lib/host/menubar.js` | the item in the menu bar | know a timer |
| `lib/commandlayer.js` | the list with the prefix `timer ` | be needed by the rest |
| `init.js` | connects them; the settings and actions | hold rules of its own |

- There is one wait for all timers, to the next moment at which one of them goes to a new second. It is never longer than a second, since a wait of Hammerspoon may stand still while the Mac sleeps.
- `hs.userdefaults` has them under `Timers.timers`. They are saved when one comes, goes, is paused or resumed, not each second. A value of `undefined` or `null` cannot be saved there, so a field is left out.
- What is told at an end is told after saving, so a reload in `onEnd` does not tell it twice.
- A timer that ended more than a minute ago says when it ended, and what follows it in a Pomodoro waits.

## When something is wrong, look there
| What you see | File |
| --- | --- |
| A length is read wrongly | `length.js` |
| No notification, but the sound | the permission Notifications of Hammerspoon, or a Focus |
| No sound | the setting `sound`; a wrong name is an error in the console |
| Timers are gone after a reload | `start: true` is missing, and no method was called yet |
| The list in the launcher stands still | `drawAgainLater` in `commandlayer.js` |

# KeyboardLock: which part does what

It shows a message, then takes the events of the keyboard with an event tap, and gives them back after some seconds.

| Part | Does | Must not |
| --- | --- | --- |
| `lib/lock.js` | connects the parts, knows when it is over, gives everything back | block a key itself |
| `lib/filter.js` | decides which event passes | touch `hs`, read the clock |
| `lib/drawing.js` | place and elements of the message | touch `hs` |
| `lib/host/` | one piece of Hammerspoon in each file: the keyboard, the message, timers, sleep | require any other file |

Only `lib/host/` and `lib/lock.js` touch `hs`.

## Why it always unlocks
- **The keys are taken last.** The message is on the screen and the timers run before that. What fails until then means that it does not lock.
- **Every way out is `unlock()`.** It forgets the lock first, so that a tap that cannot be removed blocks nothing. Then it gives back each part on its own, the tap first.
- **Three things watch the time**, and each is enough: a timer for the end, the countdown each second, and the time itself, which each key checks.
- **A mistake unlocks.** The countdown and the judging of a key run in `orUnlock()`.
- **Without our code:** a callback that throws or gives no boolean lets the key pass. The tap ends with a reload, and with Hammerspoon itself.
- **When Hammerspoon hangs**, macOS switches off a tap that does not answer, and the keys pass. Hammerspoon switches it on again when it runs again, and then the first key sees that the time is over.

The part about Hammerspoon was read in the source of 2.0.1 (`HSEventTap.swift`), not tried.

## What passes while it is locked
- The release of a key. An `HSEventTapEvent` does not say whether a `keyDown` is a repeat, so a key held from before cannot be told from a new one. A release types nothing.
- The release of a modifier that was held before, such as those of the shortcut. The event carries only what is left of them.
- The release of a media key, only when its press was not blocked. Those events do say what is a repeat.
- `systemDefined` events without a key: some of them belong to the mouse.

## When something is wrong, look there
| What you see | File |
| --- | --- |
| "needs the Accessibility permission" | System Settings, Privacy & Security, Accessibility |
| "Secure Input" | an app with a password field, or a terminal with Secure Keyboard Entry; `hs.eventtap.secureInputPID()` helps to find it |
| A key gets through | `host/keys.js` (`TYPES`); macOS may take that key before the tap |
| An app thinks that a key is still held | `filter.js` |
| It unlocks too early | `lock.js`: the console names the reason, except for sleep, a locked screen and a clock that was changed |

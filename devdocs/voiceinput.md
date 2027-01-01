# VoiceInput: which part does what

A small Swift program listens and prints lines of JSON; the JavaScript runs it, shows the text and tells the end.

| Part | Does | Must not |
| --- | --- | --- |
| `lib/options.js` | checks the options, fills in the defaults | touch `hs` |
| `lib/messages.js` | makes messages from the output of the program | touch `hs` |
| `lib/pause.js` | knows when the person has stopped speaking | touch `hs`, read the clock |
| `lib/replace.js` | writes the fixed words of `replace` | touch `hs` |
| `lib/cleanup.js` | filler words by rule, the question for the model, the check of its answer | touch `hs`, know which model it is |
| `lib/panel.js` | place and elements of the display | touch `hs` |
| `lib/drawing/` | the shared core, a copy: see [drawing.md](drawing.md) | be changed here |
| `lib/host/` | one piece of Hammerspoon in each file: the program, the canvas, escape, Apple's model (`model.js`), muting (`sound.js`) | require any other file |
| `lib/display.js` | puts the drawing on the canvas | know the program |
| `lib/listening.js` | connects the parts and gives back what was taken | hold rules of its own |
| `lib/listener/output.swift` | prints the lines, in ASCII | |
| `lib/listener/understood.swift` | the text, how sure it is, the other readings, and which recogniser's text is taken | |
| `lib/listener/ear.swift` | one recogniser of Apple's Speech library | |
| `lib/listener/sound.swift` | sound from the microphone or a file | |
| `lib/listener/listen.swift` | the languages, and which one wins | |

Only `lib/host/`, `lib/drawing/host/` and `lib/listening.js` touch `hs`.

Try the program without the microphone:

```bash
/usr/bin/swiftc -parse-as-library -swift-version 5 VoiceInput.spoon2/lib/listener/*.swift -o /tmp/listener
say -o /tmp/a.aiff "Open Safari"
/tmp/listener --file /tmp/a.aiff --word Zotero en_US
```

## The way of a dictated text
1. The recognisers hear it. Only Apple's DictationTranscriber takes `words`; its text is used when it has more of them than that of the newer one.
2. `replace` writes the fixed words. What came before that is `heard`.
3. The microphone, the timer and the muting end. The display and escape stay until the text is given.
4. `cleanUp` takes the filler words out by rule, asks `fm` and checks the answer: too many new or lost words, and the text of the rule is given with a `problem`.
5. `replace` once more, since the model can spell a name its own way.

## When something is wrong, look there
| What you see | File |
| --- | --- |
| "is not on this Mac" | the language is not one of Dictation in System Settings, Keyboard |
| It cannot be built | `host/program.js`; the message has the first error of `swiftc` |
| A wrong language wins | `listen.swift` (`sureness`) |
| The text comes, but too early or too late | `pause.js`, then the option `silence` |
| "The listener stopped" | the program ended without a last line: run it with `--file` |
| A name is not heard | `understood.swift` (`text`), then a pair in `replace` |
| The clean-up changes too much, or is refused too often | `cleanup.js` (`questionFor`, `isFaithful`) |
| The sound stays off | `host/sound.js`; `listening.js` (`releaseEar`) |
| Escape does nothing | `host/escape.js`; somebody else may have it as a hotkey |
| Something stays on the screen, or the microphone stays on | `listening.js` (`release`) |

## Proposal: CommandLayer listens with it
Nothing is changed there, and this is not tried. Its `host.voice` becomes an adapter, and `plugins/voice.js` can stay as it is:

```js
const voice = {
    isBuilt: () => VoiceInput.isBuilt(),
    build: () => VoiceInput.build().then(() => "", (error) => error.message),
    listen: (languages, done, onText, takesEscape = true) => VoiceInput.listen({
        languages, onText, escape: takesEscape,
        // The plugin has its own timing: it finishes after 30 seconds at the latest.
        silence: 0, longest: 600,
        onResult: done, onError: (error) => done({ error }), onCancel: () => done(null),
    }),
}
```

- Goes at once: `lib/listen.swift`, and in `host/services/voice.js` the display, the build, the reading of lines and the escape key; its two tests "the listener".
- Can go in a second step: the timing in `start()` of the plugin (`changed`, `quiet`, `longest`), with `silence: () => (mine.held ? 2 : 1) * quiet`. The check that the list is still open stays there.
- Stays: `lib/spoken.js`, `lib/sentence.js`, the matchers, the settings, press and release, the alerts.
- Differs: `onText` comes only when the text changed, and without spaces around it. A new listening cancels the one before. The display has a grey dot until the microphone is on. The program is built once more, into `~/Library/Caches/VoiceInput`; the one in CommandLayer's cache is no longer used.

# MediaStack

One client for Plex, qBittorrent, Radarr and Sonarr, and four plugins for the launcher Command Layer.

| Part | What it does |
| --- | --- |
| `init.js` | `create(options)` and the list `commandLayer` |
| `lib/client.js` | The services of one caller, with its addresses. The list of services is here |
| `lib/service.js` | What they share: the address, the key, a request, and errors with a `code` |
| `lib/plex.js`, `lib/qbittorrent.js` | A service each: turns the server's answers into our words |
| `lib/arr.js` | What Radarr and Sonarr share; `lib/radarr.js` and `lib/sonarr.js` say how a film and an episode are read |
| `lib/host/http.js` | A request with curl |
| `lib/host/secrets.js` | The Keychain, and the dialog for a key |
| `lib/host/remembered.js` | The last answers of a question, in `hs.userdefaults`. Never a key |
| `lib/commandlayer/` | The plugins; only this folder knows the launcher |

## Add a service
1. A file such as `lib/bazarr.js` that calls `createService({ name, keyName, headers }, options)` and spreads `service.shared` into what it returns. Prowlarr has the API of Radarr under `/api/v1`.
2. A line in `SERVICES` and in what `createClient` returns.
3. A plugin in `lib/commandlayer/` with `common()`, and its name in the list in `init.js`.
4. A made-up server in `tests/mediastack/fake-hs.js`.

## Where to look when something is wrong
- "No answer": the address, or `lib/host/http.js`. curl gives up after `timeout` seconds.
- "is not Radarr": the answer has another form than expected; the `pick` in `lib/arr.js` decides.
- A key is refused: `askKey()` again. It is kept as `MediaStack <service>` for the exact address, without the last slash.

/**
 * Asks the servers of a home media stack: what [Plex](https://www.plex.tv) has and plays, what
 * [qBittorrent](https://www.qbittorrent.org) downloads, and what [Radarr](https://radarr.video) and
 * [Sonarr](https://sonarr.tv) know, wait for and miss.
 *
 * It is a building block for a config or another Spoon. It shows nothing but the question for a key,
 * takes no keys of the keyboard and asks a server only when you call it. It changes something on
 * a server only with `pause`, `resume` and `add`. For the launcher
 * [Command Layer](https://github.com/saemeon/CommandLayer.spoon2) it brings four plugins.
 *
 * Give the address of the services you have; the others are off. Then call `askKey()` once for each
 * service that wants a key, such as `media.plex.askKey()` in the console. macOS asks you for it in a
 * dialog that hides what you type. The key is kept in the macOS Keychain for this address, never in
 * your config. Every Spoon you load can read what Hammerspoon has there.
 *
 * ### What every service has
 *
 * | Method | What it does |
 * | --- | --- |
 * | `isOn()` | Whether it has an address |
 * | `askKey()` | Asks you for its key. Resolves with whether one was saved |
 * | `removeKey()` | Removes the key of this address |
 *
 * All other methods give a promise. When something is wrong it rejects with an error whose `message`
 * is for a person and whose `code` is one of: `off` (no address, or not one of http), `silent` (no
 * answer), `noKey`, `refused` (the key), `failed` (another error of the server) or `other` (not this
 * service).
 *
 * ### plex
 *
 * The key is a [token](https://support.plex.tv/articles/204059436-finding-an-authentication-token-x-plex-token/).
 *
 * | Method | What it gives |
 * | --- | --- |
 * | `find(text)` | The series and films that were meant, `[{ id, title, type, year, watched }]`. `type` is `series` or `film`, `watched` is `watched`, `inProgress` or `unwatched` |
 * | `next(title)` | The next episode of a series, with `series`, `season` and `episode`. A film, or a series without a next episode, comes back as it is |
 * | `page(title)` | Its address in Plex's web app |
 * | `playing()` | What is playing, with `user`, `device`, `progress` (0 to 1) and `isPaused` |
 *
 * ### qbittorrent
 *
 * It needs qBittorrent 5 with its web interface on. An API key needs version 5.2; without one,
 * qBittorrent has to let your Mac in without a sign-in.
 *
 * | Method | What it does |
 * | --- | --- |
 * | `torrents(filter)` | Gives `[{ id, name, state, isPaused, progress, size, downloadSpeed, uploadSpeed, secondsLeft, category, magnet }]`, the newest first. The filter is `all`, `downloading`, `active`, `stopped`, `completed` or `errored`. Sizes are in bytes, `secondsLeft` is null when it is not known |
 * | `pause(torrent)`, `resume(torrent)` | Pauses or resumes one |
 *
 * `state` is `downloading`, `paused`, `finished`, `queued`, `waiting` (for others who have it),
 * `preparing`, `checking`, `moving`, `seeding`, `error`, `missingFiles` or `unknown`.
 *
 * ### radarr and sonarr
 *
 * The API key is in their settings under General. Both have the same methods, Radarr for films and
 * Sonarr for series and episodes. `page` is an address in their web interface.
 *
 * | Method | What it gives |
 * | --- | --- |
 * | `search(text)` | Titles with that name, `[{ id, title, year, imdbId, inLibrary, page }]`, for Radarr also `hasFile`. For a new title, `page` is where you can add it |
 * | `choices()` | What `add` can take: `{ qualities: [{ id, name }], folders: [{ path, free }], episodes }`. `free` is in bytes, `episodes` is empty for Radarr |
 * | `add(title, options)` | Adds a title of `search`, and gives `{ title, page }`. The options are `quality` (an `id`), `folder` (a `path`), `searchNow`, which begins a download, and for Sonarr `episodes`: `all`, `future`, `firstSeason` or `lastSeason` |
 * | `queue()` | What is downloading, `[{ id, title, detail, progress, secondsLeft, state, problem, page }]`. A whole season is one entry. `problem` says why it is stuck, or `""` |
 * | `upcoming(days)` | What comes out from today on, for 60 days in Radarr and 14 in Sonarr: `[{ id, title, detail, date, release, state, page }]` |
 * | `missing(limit)` | What is out and wanted but not there, in the same form, the newest first |
 * | `status()` | `{ version, problems: [{ level, message }] }`; `level` is `warning` or `error` |
 * | `searchPage(text)` | The address of their search. It is no promise and needs no key |
 *
 * The `state` of a download is `downloading`, `queued`, `paused`, `waitingToImport`, `importing`,
 * `blocked`, `failed`, `warning` or `unknown`; that of a release is `available`, `missing`,
 * `notReleased` or `unmonitored`. `release` is `episode`, `cinema`, `digital` or `disc`.
 *
 * @example
 * hs.spoons.use("MediaStack", {
 *     fn: (spoon) => {
 *         const media = spoon.create({
 *             plex: "http://10.0.0.1:32400",
 *             qbittorrent: "http://10.0.0.1:8080",
 *         })
 *         const say = (text) => hs.ui.alert(text).show()
 *
 *         // Opens the next episode of a series in the browser
 *         const watch = async (name) => {
 *             const [title] = await media.plex.find(name)
 *             if (!title) return say(`Plex has nothing called ${name}`)
 *             hs.urlevent.openURL(await media.plex.page(await media.plex.next(title)))
 *         }
 *         hs.hotkey.bind(["cmd", "alt"], "w", () => watch("House").catch((error) => say(error.message)))
 *
 *         // Says how far the downloads are
 *         const downloads = async () => {
 *             const torrents = await media.qbittorrent.torrents("downloading")
 *             say(torrents.map(({ name, progress }) => `${Math.floor(progress * 100)} %  ${name}`).join("\n") || "No downloads")
 *         }
 *         hs.hotkey.bind(["cmd", "alt"], "d", () => downloads().catch((error) => say(error.message)))
 *     },
 * })
 */
declare const _exports: {
    /**
     * The plugins for the launcher Command Layer: `plex`, `qbittorrent`, `radarr` and `sonarr`. Each is
     * loaded for itself and has its own switch in the launcher. The commands of one show once it has an
     * address. The launcher calls them by itself, from its version 0.117.0. Nothing else uses them.
     * @type {((cl: any) => any)[]}
     */
    commandLayer: ((cl: any) => any)[];
    create: typeof create;
};
export = _exports;
import { createClient } from "./lib/client.js";
/**
 * Gives the services at your addresses. It asks them nothing yet.
 *
 * **Options:**
 * - `plex`, `qbittorrent`, `radarr`, `sonarr`: the address of each, such as `"http://10.0.0.1:32400"`,
 *   or a function that returns it. One without an address is off
 * - `timeout`: how long a server may take to answer, in seconds
 *
 * An unknown option throws.
 * @param {{ plex?: string | (() => string), qbittorrent?: string | (() => string), radarr?: string | (() => string), sonarr?: string | (() => string), timeout?: number }} [options] Where the services are
 * @returns {ReturnType<typeof createClient>} `{ plex, qbittorrent, radarr, sonarr }`
 */
declare function create(options?: {
    plex?: string | (() => string);
    qbittorrent?: string | (() => string);
    radarr?: string | (() => string);
    sonarr?: string | (() => string);
    timeout?: number;
}): ReturnType<typeof createClient>;

// Adds MediaStack to hs.spoons, for configs written in TypeScript. Generated by tools/build.js.
declare global {
    interface HSSpoons { "MediaStack": HSSpoonOf<typeof _exports> }
    namespace hs.spoons { const MediaStack: HSSpoons["MediaStack"] }
}

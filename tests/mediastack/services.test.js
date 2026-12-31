// The four services, each against a made-up server.

"use strict"

const { describe, it, beforeEach, afterEach } = require("node:test")
const assert = require("node:assert/strict")
const { install, ADDRESS, plexServer, qbittorrentServer, radarrServer, sonarrServer } = require("./fake-hs.js")
const { create } = require("../../MediaStack.spoon2/init.js")
const { meant } = require("../../MediaStack.spoon2/lib/plex.js")
const { secondsOf } = require("../../MediaStack.spoon2/lib/arr.js")

/** @type {ReturnType<typeof install>} */
let world
let media

beforeEach(() => {
    world = install({ [ADDRESS.plex]: plexServer(), [ADDRESS.qbittorrent]: qbittorrentServer(), [ADDRESS.radarr]: radarrServer(), [ADDRESS.sonarr]: sonarrServer() })
    for (const [name, key] of [["Plex", "t0k"], ["Radarr", "r4d"], ["Sonarr", "s0n"]]) world.keys[`MediaStack ${name} ${ADDRESS[name.toLowerCase()]}`] = key
    media = create({ ...ADDRESS, plex: `${ADDRESS.plex}/` })
})
afterEach(() => world.remove())

const fails = (code, message) => (error) => { assert.deepEqual([error.code, error.message], [code, message]); return true }

describe("every service", () => {
    it("asks nothing until it is used, and is off without an address", async () => {
        const some = create({ plex: () => "" })
        assert.deepEqual([some.plex.isOn(), media.plex.isOn(), world.tasks.length], [false, true, 0])
        await assert.rejects(some.plex.playing(), fails("off", "Plex has no address"))
        await assert.rejects(some.radarr.queue(), fails("off", "Radarr has no address"))
        await assert.rejects(create({ plex: "file:///etc/hosts" }).plex.playing(), fails("off", "The address of Plex must start with http:// or https://"))
        assert.equal(world.tasks.length, 0)
        assert.throws(() => create(/** @type {any} */ ({ emby: "x" })), /unknown option: emby/)
    })
    it("sends the key in the input of curl only", async () => {
        await media.plex.playing()
        await media.sonarr.queue()
        assert.deepEqual(world.calls.map(({ headers }) => headers.at(-1)), ["X-Plex-Token: t0k", "X-Api-Key: s0n"])
        assert.ok(world.tasks.every(({ args }) => !/t0k|s0n/.test(args.join(" "))))
    })
    it("never sends a key to another address", async () => {
        world.servers["http://10.0.0.2"] = plexServer()
        await assert.rejects(create({ plex: "http://10.0.0.2" }).plex.playing(), fails("noKey", "Plex asks for a token"))
        // Also when the address changes while it runs.
        let address = ADDRESS.plex
        const { plex } = create({ plex: () => address })
        await plex.playing()
        address = "http://10.0.0.2"
        await assert.rejects(plex.playing(), fails("noKey", "Plex asks for a token"))
        assert.deepEqual(world.calls.map(({ headers }) => headers.join().includes("t0k")), [false, true, false])
    })
    it("says what is wrong", async () => {
        const { radarr } = media
        const server = world.servers[ADDRESS.radarr]
        server.key = "new"
        await assert.rejects(radarr.queue(), fails("refused", "Radarr refused the API key"))
        // The new key is read then.
        world.keys[`MediaStack Radarr ${ADDRESS.radarr}`] = "new"
        assert.equal((await radarr.queue()).length, 1)
        server.status = 500
        await assert.rejects(radarr.queue(), fails("failed", "Radarr answered with the error 500"))
        server.isDown = true
        await assert.rejects(radarr.queue(), fails("silent", `No answer from Radarr at ${ADDRESS.radarr}`))
        world.servers[ADDRESS.sonarr].answers["/api/v3/queue"] = "<html>"
        await assert.rejects(media.sonarr.queue(), fails("other", `${ADDRESS.sonarr} is not Sonarr`))
    })
    it("asks for the key in a dialog that hides it, and keeps it for this address", async () => {
        world.keys = {}
        assert.equal(await media.radarr.askKey(), false)
        world.typed = " r4d "
        assert.equal(await media.radarr.askKey(), true)
        assert.deepEqual(world.keys, { [`MediaStack Radarr ${ADDRESS.radarr}`]: "r4d" })
        const { path, args } = world.tasks[1]
        assert.equal(path, "/usr/bin/osascript")
        assert.match(args.join("\n"), /with hidden answer/)
        assert.ok(!args.join().includes("r4d"))
        assert.equal((await media.radarr.queue()).length, 1)
        assert.deepEqual([media.radarr.removeKey(), media.radarr.removeKey()], [true, false])
    })
})

describe("plex", () => {
    it("finds the title that was meant", async () => {
        const [house, ...others] = await media.plex.find("house")
        assert.deepEqual([house, others], [{ id: "10", title: "Dr. House", type: "series", year: 2004, watched: "inProgress" }, []])
        assert.deepEqual((await media.plex.find("long pier"))[0], { id: "30", title: "The Long Pier", type: "film", year: 2010, watched: "watched" })
        assert.equal((await media.plex.find("nothing like it")).length, 3)
    })
    it("picks by name, then by all words, then by no other words", () => {
        const titles = ["House of Cards", "Dr. House", "The House"].map((title) => ({ title }))
        const names = (text) => meant(text, titles).map(({ title }) => title)
        assert.deepEqual([names("house"), names("Doctor House"), names("house cards")], [["The House"], ["Dr. House"], ["House of Cards"]])
    })
    it("gives the next episode and its page", async () => {
        const [house] = await media.plex.find("house")
        const next = await media.plex.next(house)
        assert.deepEqual([next.id, next.series, next.season, next.episode], ["15", "Dr. House", 3, 5])
        assert.equal(await media.plex.page(next), "https://app.plex.tv/desktop/#!/server/abc/details?key=%2Flibrary%2Fmetadata%2F15")
        const [boats] = await media.plex.find("paper boats")
        assert.equal(await media.plex.next(boats), boats)
        // The server's own id is read once.
        await media.plex.page(boats)
        assert.equal(world.paths().filter((path) => path === "/identity").length, 1)
    })
    it("says what is playing", async () => {
        const [first, second] = await media.plex.playing()
        assert.deepEqual([first.series, first.season, first.episode, first.user, first.device, first.progress, first.isPaused], ["Dr. House", 3, 5, "Anna", "Living Room", 0.439, false])
        assert.deepEqual([second.type, second.isPaused], ["film", true])
        world.servers[ADDRESS.plex].answers["/status/sessions"] = { MediaContainer: { size: 0 } }
        assert.deepEqual(await media.plex.playing(), [])
    })
})

describe("qbittorrent", () => {
    it("lists torrents", async () => {
        const [debian, ubuntu, fedora] = await media.qbittorrent.torrents()
        assert.deepEqual(debian, { id: "a1", name: "Debian", state: "downloading", isPaused: false, progress: 0.4399, size: 4e9, downloadSpeed: 5_120_000, uploadSpeed: 0, secondsLeft: 720, category: "", magnet: "magnet:?xt=urn:btih:a1" })
        assert.deepEqual([ubuntu.state, ubuntu.isPaused, ubuntu.secondsLeft, fedora.state], ["paused", true, null, "seeding"])
        assert.equal((await media.qbittorrent.torrents("downloading")).length, 2)
        await assert.rejects(media.qbittorrent.torrents("nonsense"), /no filter "nonsense"/)
    })
    it("pauses and resumes one", async () => {
        const [debian, ubuntu] = await media.qbittorrent.torrents()
        await media.qbittorrent.pause(debian)
        await media.qbittorrent.resume(ubuntu)
        assert.deepEqual(world.calls.slice(1).map(({ path, form }) => [path, form]), [["/api/v2/torrents/stop", ["hashes=a1"]], ["/api/v2/torrents/start", ["hashes=b2"]]])
    })
})

describe("radarr", () => {
    it("says which films are there", async () => {
        assert.deepEqual(await media.radarr.search("long pier"), [
            { id: 111, title: "The Long Pier", year: 2010, imdbId: "tt0000111", inLibrary: true, hasFile: true, page: `${ADDRESS.radarr}/movie/111` },
            { id: 222, title: "The Longer Pier", year: null, imdbId: "", inLibrary: false, hasFile: false, page: `${ADDRESS.radarr}/add/new?term=tmdb%3A222` },
        ])
        assert.equal(world.paths()[0], "/api/v3/movie/lookup?term=long%20pier")
    })
    it("says why a download is stuck", async () => {
        const [first] = await media.radarr.queue()
        assert.deepEqual(first, { id: "D1", title: "The Long Pier", detail: "2010", state: "blocked", problem: "Not an upgrade", secondsLeft: null, progress: 0.75, page: `${ADDRESS.radarr}/movie/111` })
    })
    it("gives the next release of each film, the first one first", async () => {
        const found = await media.radarr.upcoming()
        assert.deepEqual(found.map(({ title, release, state }) => [title, release, state]), [["Sooner", "cinema", "available"], ["Later", "digital", "notReleased"]])
    })
    it("calls a film that is only in cinemas not released, as Radarr does", async () => {
        world.servers[ADDRESS.radarr].answers["/api/v3/calendar"] = [{ id: 1, tmdbId: 1, title: "In Cinemas", monitored: true, hasFile: false, isAvailable: false, inCinemas: new Date(Date.now() - 1).toISOString() }]
        assert.equal((await media.radarr.upcoming())[0].state, "notReleased")
    })
    it("gives the missing films that are out, the newest first", async () => {
        const found = await media.radarr.missing()
        assert.deepEqual(found.map(({ title, release, state }) => [title, release, state]), [["Newer", "digital", "missing"], ["Older", "digital", "missing"]])
        assert.equal((await media.radarr.missing(1)).length, 1)
    })
    it("gives its version and problems", async () => {
        assert.deepEqual(await media.radarr.status(), { version: "7.0.0", problems: [{ level: "warning", message: "An indexer is down" }] })
    })
})

describe("adding a title", () => {
    const choice = { quality: 4, folder: "/media/a" }
    it("knows what can be chosen, without a folder that is gone", async () => {
        const folders = [{ path: "/media/a", free: 2.5e12 }, { path: "/media/b", free: null }]
        const qualities = [{ id: 1, name: "Any" }, { id: 4, name: "HD" }]
        assert.deepEqual(await media.radarr.choices(), { qualities, folders, episodes: [] })
        assert.deepEqual((await media.sonarr.choices()).episodes, ["all", "future", "firstSeason", "lastSeason"])
    })
    it("adds a film, and searches only when asked to", async () => {
        const [, film] = await media.radarr.search("pier")
        assert.deepEqual(await media.radarr.add(film, choice), { title: "The Longer Pier", page: `${ADDRESS.radarr}/movie/222` })
        await media.radarr.add(film, { ...choice, searchNow: true })
        const body = { title: "The Longer Pier", qualityProfileId: 4, rootFolderPath: "/media/a", monitored: true, tmdbId: 222, minimumAvailability: "released", addOptions: { searchForMovie: false } }
        assert.deepEqual(world.calls.slice(1).map(({ path, json }) => [path, json]), [["/api/v3/movie", body], ["/api/v3/movie", { ...body, addOptions: { searchForMovie: true } }]])
    })
    it("adds a series with the episodes that are wanted", async () => {
        const [, boats] = await media.sonarr.search("boats")
        assert.equal((await media.sonarr.add(boats, { ...choice, episodes: "future" })).page, `${ADDRESS.sonarr}/series/paper-boats`)
        assert.deepEqual(world.calls[1].json, { title: "Paper Boats", qualityProfileId: 4, rootFolderPath: "/media/a", monitored: true, tvdbId: 666, seasonFolder: true, addOptions: { monitor: "future", searchForMissingEpisodes: false } })
    })
    it("sends nothing when something is missing or unknown", async () => {
        const title = { id: 5, title: "x" }
        await assert.rejects(media.radarr.add({ id: 0, title: "x" }, choice), /a title of the search is needed/)
        await assert.rejects(media.radarr.add(title, { quality: 4 }), /a quality and a folder are needed/)
        await assert.rejects(media.sonarr.add(title, { ...choice, episodes: "some" }), /no choice "some"/)
        assert.equal(world.calls.length, 0)
    })
    it("gives the server's reason, more time, and a warning after silence", async () => {
        const server = world.servers[ADDRESS.radarr]
        Object.assign(server, { status: 400, body: JSON.stringify([{ propertyName: "TmdbId", errorMessage: "This movie has already been added" }]) })
        await assert.rejects(media.radarr.add({ id: 5, title: "x" }, choice), fails("failed", "Radarr: This movie has already been added"))
        server.body = "<html>"
        await assert.rejects(media.radarr.add({ id: 5, title: "x" }, choice), fails("failed", "Radarr answered with the error 400"))
        server.isDown = true
        await assert.rejects(media.radarr.add({ id: 5, title: "x" }, choice), fails("silent", `No answer from Radarr at ${ADDRESS.radarr}. Look in Radarr whether “x” is there before you add it again`))
        assert.match(world.tasks.at(-1).input, /max-time = "30"/)
    })
})

describe("sonarr", () => {
    it("says which series are there", async () => {
        assert.deepEqual((await media.sonarr.search("house")).map(({ title, inLibrary, page }) => [title, inLibrary, page]), [
            ["Dr. House", true, `${ADDRESS.sonarr}/series/dr-house`], ["Paper Boats", false, `${ADDRESS.sonarr}/add/new?term=tvdb%3A666`],
        ])
    })
    it("counts a season as one download, and asks for more than the first ten", async () => {
        const found = await media.sonarr.queue()
        assert.deepEqual(found.map(({ title, detail, progress, state, secondsLeft, problem }) => [title, detail, progress, state, secondsLeft, problem]), [
            ["Dr. House", "S02 · 3 episodes", 0.5, "downloading", 93784, ""], ["Dr. House", "S02E04", 0, "queued", null, ""], ["Something.Unknown", "", 1, "failed", null, "No space left"],
        ])
        assert.match(world.paths()[0], /pageSize=1000/)
    })
    it("gives what comes, with what aired today", async () => {
        const found = await media.sonarr.upcoming()
        assert.deepEqual(found.map(({ detail, state }) => [detail, state]), [["S02E05 · Number 5", "missing"], ["S02E06 · Number 6", "notReleased"]])
    })
    it("reads a time left", () => {
        assert.deepEqual(["1.02:03:04", "02:03:04", "00:00:07.1234567", undefined, "soon"].map(secondsOf), [93784, 7384, 7, null, null])
    })
})

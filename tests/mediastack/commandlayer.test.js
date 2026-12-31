// What the Spoon gives the launcher Command Layer, with a stand-in for what the launcher gives it.

"use strict"

const { describe, it, beforeEach, afterEach } = require("node:test")
const assert = require("node:assert/strict")
const { install, settle, ADDRESS, plexServer, qbittorrentServer, radarrServer, sonarrServer } = require("./fake-hs.js")
const spoon = require("../../MediaStack.spoon2/init.js")
const { dayOf, timeLeft, sizeOf } = require("../../MediaStack.spoon2/lib/commandlayer/common.js")
const { describe: torrentLine } = require("../../MediaStack.spoon2/lib/commandlayer/qbittorrent.js")
const { nameOf } = require("../../MediaStack.spoon2/lib/commandlayer/plex.js")
const { imdbTitle } = require("../../MediaStack.spoon2/lib/commandlayer/arr.js")

/** @type {ReturnType<typeof install>} */
let world
let settings, alerts, opened, copied, asked, answer, hasForms

const load = () => Object.fromEntries(spoon.commandLayer.map((make) => {
    let name = ""
    const plugin = make({
        setting: (key) => settings[name]?.[key] ?? "", alert: (text) => alerts.push(text), invalidate: () => {}, getCommands: () => hasForms ? [{ id: "form.open" }] : [], host: { clipboard: { write: (text) => copied.push(text) } },
        executeCommand: async (id, args) => {
            if (id === "browser.open") { opened.push(args.page.url); return undefined }
            asked.push(args)
            return answer?.(id === "form.open" ? args.fields : args.options)
        },
    })
    name = plugin.name
    return [name, plugin]
}))

let plugins
beforeEach(() => {
    world = install({ [ADDRESS.plex]: plexServer(), [ADDRESS.qbittorrent]: qbittorrentServer(), [ADDRESS.radarr]: radarrServer(), [ADDRESS.sonarr]: sonarrServer() })
    world.keys = { [`MediaStack Plex ${ADDRESS.plex}`]: "t0k", [`MediaStack Radarr ${ADDRESS.radarr}`]: "r4d", [`MediaStack Sonarr ${ADDRESS.sonarr}`]: "s0n" }
    settings = Object.fromEntries(Object.entries(ADDRESS).map(([name, address]) => [name, { address: `${address}/` }]))
    alerts = []
    opened = []
    copied = []
    asked = []
    hasForms = true
    answer = null
    plugins = load()
})
afterEach(() => world.remove())

const run = (plugin, id, args = {}) => plugins[plugin].commands.find((command) => command.id === id).run(args)
const item = (plugin, id) => plugins[plugin].panel.items.find((one) => one.id === id)
const rows = (each) => each.entries().map((entry) => [each.label(entry), each.value(entry)])
const isShown = (one) => !one.when || one.when()

describe("the plugins for Command Layer", () => {
    it("are four, and ask nothing until they are used", async () => {
        await settle()
        assert.deepEqual(Object.keys(plugins), ["plex", "qbittorrent", "radarr", "sonarr"])
        for (const [name, plugin] of Object.entries(plugins)) assert.equal(plugin.context[`${name}Address`](), true)
        settings = {}
        for (const [name, plugin] of Object.entries(plugins)) assert.equal(plugin.context[`${name}Address`](), false)
        assert.equal(world.tasks.length, 0)
    })
    it("say what to do without an address or a key", async () => {
        world.keys = {}
        await plugins.radarr.panel.refresh()
        assert.equal(item("radarr", "problem").get(), "Radarr asks for an API key: run Set API Key…")
        settings.radarr.address = ""
        await plugins.radarr.panel.refresh()
        assert.equal(item("radarr", "problem").get(), "Set the address of Radarr in the settings first")
        await run("plex", "plex.watch", { title: "house" })
        assert.deepEqual(alerts, ["Plex asks for a token: run Set Token…"])
        world.typed = "t0k"
        await run("plex", "plex.setToken")
        assert.deepEqual([world.keys, alerts[1]], [{ [`MediaStack Plex ${ADDRESS.plex}`]: "t0k" }, "The Token of Plex is saved"])
    })
})

describe("plex in the launcher", () => {
    const page = (id) => `https://app.plex.tv/desktop/#!/server/abc/details?key=%2Flibrary%2Fmetadata%2F${id}`

    it("opens the next episode of a series, and a film", async () => {
        await run("plex", "plex.watch", { title: "house" })
        await run("plex", "plex.watch", { title: "long pier" })
        assert.deepEqual([opened, alerts], [[page(15), page(30)], ["Dr. House: season 3, episode 5"]])
    })
    it("asks which one when nothing fits", async () => {
        answer = (options) => options[2].value
        await run("plex", "plex.watch", { title: "something" })
        assert.deepEqual(asked[0].options.map(({ label, description }) => [label, description]), [["Dr. House", "Series · 2004 · In progress"], ["Paper Boats", "Series · 2013 · Watched"], ["The Long Pier", "Film · 2010 · Watched"]])
        answer = null
        await run("plex", "plex.watch", { title: "something" })
        assert.deepEqual(opened, [page(30)])
    })
    it("shows what is playing", async () => {
        await plugins.plex.panel.refresh()
        const session = item("plex", "session")
        assert.deepEqual(rows(session), [["Dr. House · S03E05 · Fifth", "Anna · Living Room · 43 %"], ["The Long Pier", "Ben · Tablet · 10 % · Paused"]])
        assert.equal(session.command(session.entries()[0]).args.page.url, page(15))
        assert.equal(isShown(item("plex", "nothing")), false)
        assert.equal(nameOf({ title: "Song", artist: "Band" }), "Band · Song")
    })
})

describe("qbittorrent in the launcher", () => {
    it("lists the downloads, and a pick pauses one or resumes it", async () => {
        const { panel } = plugins.qbittorrent
        await panel.refresh()
        const each = item("qbittorrent", "pauseOrResume")
        assert.deepEqual(rows(each), [["Debian", "43 % · 5.1 MB/s · 12 min left"], ["Ubuntu", "99 % · Paused"]])
        assert.equal(item("qbittorrent", "speed").get(), "1 · 5.1 MB/s")
        const [debian, ubuntu] = each.entries()
        await each.run(debian)
        await each.run(ubuntu)
        assert.deepEqual(world.calls.slice(1).map(({ path, form }) => [path, ...form]), [["/api/v2/torrents/stop", "hashes=a1"], ["/api/v2/torrents/start", "hashes=b2"]])
        assert.deepEqual(rows(each).map(([, value]) => value), ["43 % · Paused", "99 % · Queued"])
    })
    it("shows others too, and copies a magnet link", async () => {
        await item("qbittorrent", "show").set("all")
        assert.deepEqual(rows(item("qbittorrent", "pauseOrResume")).at(-1), ["Fedora", "100 % · Seeding"])
        const { args } = plugins.qbittorrent.commands.find(({ id }) => id === "qbittorrent.copyMagnet")
        const choices = await args.torrent.options()
        await run("qbittorrent", "qbittorrent.copyMagnet", { torrent: choices[1].value })
        assert.deepEqual(copied, ["magnet:?xt=urn:btih:b2"])
    })
    it("leaves out an answer to the choice before", async () => {
        world.slow = "filter=downloading"
        const before = plugins.qbittorrent.panel.refresh()
        await settle()
        await item("qbittorrent", "show").set("all")
        world.held[0]()
        await before
        assert.equal(item("qbittorrent", "pauseOrResume").entries().length, 3)
    })
    it("says that a pause was refused, and leaves the torrent as it was", async () => {
        await plugins.qbittorrent.panel.refresh()
        world.servers[ADDRESS.qbittorrent].status = 409
        const each = item("qbittorrent", "pauseOrResume")
        await each.run(each.entries()[0])
        assert.deepEqual([alerts, each.entries()[0].isPaused], [["qBittorrent answered with the error 409"], false])
    })
    it("describes a torrent", () => {
        const torrent = { progress: 0.5, state: "downloading", downloadSpeed: 900, uploadSpeed: 0, secondsLeft: 7500 }
        assert.equal(torrentLine(torrent), "50 % · 900 B/s · 2 h 5 min left")
        assert.equal(torrentLine({ ...torrent, state: "waiting" }), "50 % · Waiting for peers")
        assert.deepEqual([timeLeft(59), timeLeft(60 * 60 * 72), sizeOf(0), sizeOf(2.5e12)], ["less than a minute left", "3 days left", "0 B", "2.5 TB"])
    })
})

describe("radarr and sonarr in the launcher", () => {
    const titles = (name, query) => plugins[name].sources[`${name}.titles`].rows(query)

    it("marks what is there, and ends with the search in the browser", async () => {
        const found = await titles("radarr", "long pier ")
        assert.deepEqual(found.map(({ label, description }) => [label, description]), [["The Long Pier", "2010 · In Radarr · Available"], ["The Longer Pier", "Add it to Radarr…"], ["Search Radarr for “long pier”", "In the browser"]])
        assert.deepEqual((await titles("sonarr", "house")).map(({ description }) => description), ["2004 · In Sonarr", "2004 · Add it to Sonarr…", "In the browser"])
        assert.deepEqual(await titles("radarr", "l"), [])
    })
    // Answers a form with the choice at the given place of each field.
    const pick = (...places) => (fields) => Object.fromEntries(fields.map(({ name, options }, index) => [name, options[places[index]].value]))
    const sent = () => world.calls.filter(({ json }) => json).map(({ json }) => json)

    it("asks how to add a new title, and offers the last answers first", async () => {
        const [there, film] = await titles("radarr", "long pier")
        assert.deepEqual([there.command, there.isNew, film.command, film.isNew], ["browser.open", false, "radarr.add", true])
        answer = pick(1, 1, 1)
        await run("radarr", "radarr.add", { title: film })
        assert.equal(asked[0].title, "Add “The Longer Pier” to Radarr")
        const labels = (form) => form.fields.map(({ options }) => options.map(({ label }) => label))
        assert.deepEqual(labels(asked[0]), [["Any", "HD"], ["/media/a · 2.5 TB free", "/media/b"], ["No, wait for new releases", "Yes"]])
        const [{ qualityProfileId, rootFolderPath, addOptions }] = sent()
        assert.deepEqual([qualityProfileId, rootFolderPath, addOptions], [4, "/media/b", { searchForMovie: true }])
        assert.deepEqual(alerts, ["The Longer Pier is in Radarr now, which searches for it"])
        await run("radarr", "radarr.add", { title: film })
        assert.deepEqual(labels(asked[1]), [["HD", "Any"], ["/media/b", "/media/a · 2.5 TB free"], ["Yes", "No, wait for new releases"]])
    })
    it("adds nothing when the question is left, and remembers nothing when the server refuses", async () => {
        const [, film] = await titles("radarr", "long pier")
        await run("radarr", "radarr.add", { title: film })
        assert.deepEqual([asked.length, sent().length, alerts], [1, 0, []])
        answer = pick(0, 0, 0)
        world.servers[ADDRESS.radarr].refuses = "/api/v3/movie"
        await run("radarr", "radarr.add", { title: film })
        assert.deepEqual([world.kept, alerts], [{}, ["Radarr answered with the error 500"]])
    })
    it("asks one after the other when forms are off, and which episodes of a series", async () => {
        hasForms = false
        const [, boats] = await titles("sonarr", "boats")
        answer = (options) => options[0].value
        await run("sonarr", "sonarr.add", { title: boats })
        assert.deepEqual(asked.map(({ placeholder }) => placeholder.split(": ")[1]), ["Quality", "Folder", "Which episodes", "Search for it now"])
        assert.deepEqual([sent()[0].addOptions, alerts], [{ monitor: "all", searchForMissingEpisodes: false }, ["Paper Boats is in Sonarr now"]])
        answer = (options) => options.length === 4 ? undefined : options[0].value
        await run("sonarr", "sonarr.add", { title: boats })
        assert.equal(sent().length, 1)
    })
    it("says what the server's settings lack", async () => {
        world.servers[ADDRESS.radarr].answers["/api/v3/rootfolder"] = []
        await run("radarr", "radarr.add", { title: { mediaId: 5, label: "x" } })
        assert.deepEqual([alerts, asked.length], [["Radarr needs a root folder in its settings first"], 0])
    })
    it("still offers the search in the browser without a key", async () => {
        world.keys = {}
        const [notice, browser] = await titles("radarr", "pier")
        assert.deepEqual([notice.label, notice.enabled, browser.url], ["Radarr asks for an API key: run Set API Key…", false, `${ADDRESS.radarr}/add/new?term=pier`])
    })
    it("shows what is downloading, what comes and what is missing", async () => {
        await plugins.sonarr.panel.refresh()
        const list = (id) => item("sonarr", id)
        assert.deepEqual(["downloading", "upcoming", "missing"].map((id) => list(id).value()), [3, 2, 1])
        assert.deepEqual(rows(list("downloading").items[1]), [["Dr. House", "S02 · 3 episodes · 50 % · 26 h 3 min left"], ["Dr. House", "S02E04 · 0 % · Queued"], ["Something.Unknown", "100 % · Failed · No space left"]])
        assert.match(rows(list("missing").items[1])[0][1], /^\d+ \w+( \d+)? \d\d:\d\d · S02E04 · Number 4 · Missing$/)
        const entry = list("missing").items[1]
        assert.equal(entry.command(entry.entries()[0]).args.page.url, `${ADDRESS.sonarr}/series/dr-house`)
        await plugins.radarr.panel.refresh()
        assert.deepEqual(rows(item("radarr", "health")), [["An indexer is down", "Warning"]])
        assert.equal(rows(item("radarr", "open"))[0][1], "Version 7.0.0")
    })
    it("reads only the downloads again within a minute", async () => {
        const { panel } = plugins.radarr
        await panel.refresh()
        const before = world.calls.length
        await panel.refresh()
        assert.deepEqual(world.paths().slice(before).map((path) => path.split("?")[0]), ["/api/v3/queue"])
    })
    it("finds the IMDb page in front", async () => {
        await run("radarr", "radarr.searchPage", { page: { url: "https://www.imdb.com/title/tt0000111/", label: "The Long Pier (2010) - IMDb" } })
        await run("radarr", "radarr.searchPage", { page: { url: "https://example.com/" } })
        assert.deepEqual([opened, alerts], [[`${ADDRESS.radarr}/add/new?term=imdb%3Att0000111`], ["No page of a film or series on IMDb is in front"]])
        const finds = (label) => imdbTitle({ url: "https://m.imdb.com/de/title/tt0000111/", label })?.finds
        assert.deepEqual([finds("A (2010)"), finds("B (TV Series 2017–2020)"), finds("")], [["film"], ["series"], ["film", "series"]])
    })
    it("names a day", () => {
        const now = new Date(2026, 5, 10, 23, 30)
        const names = [[2026, 5, 9], [2026, 5, 10], [2026, 5, 11], [2026, 5, 12], [2026, 5, 17], [2027, 0, 2]].map(([year, month, day]) => dayOf(new Date(year, month, day, 1), now))
        assert.deepEqual(names, ["Yesterday", "Today", "Tomorrow", "Friday", "17 Jun", "2 Jan 2027"])
    })
})

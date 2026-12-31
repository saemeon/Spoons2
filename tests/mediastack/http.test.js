// The requests with the real curl, against a server on this computer.

"use strict"

const { describe, it, before, after } = require("node:test")
const assert = require("node:assert/strict")
const { spawn } = require("node:child_process")
const { existsSync } = require("node:fs")
const { createServer } = require("node:http")
const { request } = require("../../MediaStack.spoon2/lib/host/http.js")

const missing = ["/usr/bin/curl", "/usr/bin/base64"].filter((path) => !existsSync(path))

describe("a request", { skip: missing.length ? `needs ${missing.join(", ")}` : false }, () => {
    let server, address
    const started = /** @type {string[][]} */ ([])
    before(async () => {
        globalThis.hs = {
            task: {
                create(path, args, onEnd, _, onOutput) {
                    /** @type {any} */
                    let child
                    started.push(args)
                    return {
                        start() { child = spawn(path, args); child.stdout.on("data", (data) => onOutput("stdout", String(data))); child.on("close", (code) => onEnd(code)) },
                        sendInput: (text) => child.stdin.write(text), closeInput: () => child.stdin.end(),
                    }
                },
            },
            hashing: { base64Decode: (text) => Buffer.from(text, "base64").toString("utf8") },
        }
        server = createServer((asked, answer) => {
            if (asked.url === "/slow") return
            let body = ""
            asked.on("data", (data) => { body += data })
            asked.on("end", () => {
                if (asked.url === "/away") answer.writeHead(302, { Location: "/" })
                answer.end(JSON.stringify({ method: asked.method, url: asked.url, key: asked.headers["x-key"], type: asked.headers["content-type"], body, text: "é😀".repeat(50_000) }))
            })
        })
        await new Promise((resolve) => server.listen(0, "127.0.0.1", () => resolve(undefined)))
        address = `http://127.0.0.1:${server.address().port}`
    })
    after(() => { server.closeAllConnections(); server.close(); delete globalThis.hs })

    it("brings a long answer whole, with letters that take several bytes", async () => {
        const answer = await request(`${address}/a?b=[1]`, { headers: { "X-Key": 's3c"r\\et' }, seconds: 5 })
        const { text, ...rest } = JSON.parse(answer?.body ?? "")
        assert.deepEqual([answer?.status, rest], [200, { method: "GET", url: "/a?b=[1]", key: 's3c"r\\et', body: "" }])
        assert.equal(text, "é😀".repeat(50_000))
        assert.ok(!started.flat().join(" ").includes("s3c"))
    })
    it("sends a form", async () => {
        const answer = await request(address, { form: { hashes: "a&b c" }, seconds: 5 })
        const { method, body } = JSON.parse(answer?.body ?? "")
        assert.deepEqual([method, new URLSearchParams(body).get("hashes")], ["POST", "a&b c"])
    })
    it("sends JSON as it is, also with quotes, line ends, other letters and an @", async () => {
        const json = { title: 'Say "Hé" \\ 😀\nTwice', path: "@/etc/hosts" }
        const answer = await request(address, { json, seconds: 5 })
        const { method, type, body } = JSON.parse(answer?.body ?? "")
        assert.deepEqual([method, type, JSON.parse(body)], ["POST", "application/json", json])
    })
    it("follows no answer to another place, where the key would go too", async () => {
        assert.equal((await request(`${address}/away`, { seconds: 5 }))?.status, 302)
    })
    it("gives null after the limit, without a server, and for a file", async () => {
        const start = Date.now()
        assert.equal(await request(`${address}/slow`, { seconds: 1 }), null)
        assert.ok(Date.now() - start < 4000)
        assert.equal(await request("http://127.0.0.1:1/", { seconds: 1 }), null)
        assert.equal(await request("file:///etc/hosts", { seconds: 1 }), null)
    })
})

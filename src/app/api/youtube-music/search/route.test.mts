import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { runInNewContext } from "node:vm";
import ts from "typescript";

let initializations = 0;
let searches = 0;
let failInitialization = false;
let options: unknown;
class FakeMusic {
  async initialize(value: unknown) {
    initializations++;
    options = value;
    if (failInitialization) throw new Error("initialization failed");
    return this;
  }
  async searchSongs() {
    searches++;
    return [{ videoId: "abcdefghijk", name: "Song", artists: [{ name: "Artist" }], duration: 12, thumbnails: [] }];
  }
}
class FakeRequestError extends Error {}
const source = readFileSync(new URL("./route.ts", import.meta.url), "utf8");
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, esModuleInterop: true } }).outputText;
function loadRoute() {
  const exports: { GET?: (request: never) => Promise<Response> } = {};
  const require = createRequire(import.meta.url);
  runInNewContext(compiled, { exports, require: (name: string) => name === "ytmusic-api" ? { __esModule: true, default: FakeMusic, RequestError: FakeRequestError } : name === "next/server" ? { NextResponse: { json: (body: unknown, init?: ResponseInit) => Response.json(body, init) } } : require(name), console });
  if (!exports.GET) throw new Error("Route did not export GET");
  return exports.GET;
}
const GET = loadRoute();
const request = (query: string) => ({ nextUrl: new URL(`http://localhost/?q=${encodeURIComponent(query)}`) }) as never;

test("shares initialization across concurrent and later searches", async () => {
  const responses = await Promise.all([GET(request("one")), GET(request("two"))]);
  assert.equal(initializations, 1);
  assert.equal(searches, 2);
  assert.deepEqual(await responses[0].json(), { tracks: [{ id: "abcdefghijk", name: "Song", artist: "Artist", duration: 12000, image: null }] });
  await GET(request("three"));
  assert.equal(initializations, 1);
  assert.deepEqual(JSON.parse(JSON.stringify(options)), { GL: "PH", HL: "en", timeout: 8000, retry: { retries: 0 } });
});

test("retries initialization on the next request after a failure", async () => {
  const get = loadRoute();
  const before = initializations;
  failInitialization = true;
  const failed = await get(request("one"));
  assert.equal(failed.status, 502);
  assert.match((await failed.json()).error, /Try again/i);
  failInitialization = false;
  const recovered = await get(request("two"));
  assert.equal(recovered.status, 200);
  assert.equal(initializations, before + 2);
});

test("rejects invalid queries without initialization", async () => {
  const get = loadRoute();
  const before = initializations;
  assert.equal((await get(request("  "))).status, 400);
  assert.equal((await get(request("x".repeat(101)))).status, 400);
  assert.equal(initializations, before);
});

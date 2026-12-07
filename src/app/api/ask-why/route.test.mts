import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { runInNewContext } from "node:vm";
import ts from "typescript";

function load(key = "") {
  const source = readFileSync(new URL("./route.ts", import.meta.url), "utf8");
  const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  const exports: { POST?: (request: Request) => Promise<Response> } = {};
  const portfolio = { exports: {} };
  runInNewContext(ts.transpileModule(readFileSync(new URL("../../../data/portfolio.ts", import.meta.url), "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText, portfolio);
  const nativeRequire = createRequire(import.meta.url);
  const context = { exports, require: (name: string) => name === "../../../data/portfolio" ? portfolio.exports : nativeRequire(name), process: { env: { GEMINI_API_KEY: key } }, Response, Request, URL, TextDecoder, AbortSignal, fetch: async (...args: [string, RequestInit]): Promise<Response> => { void args; throw new Error("unexpected provider call"); }, setTimeout, clearTimeout };
  runInNewContext(compiled, context);
  return { post: exports.POST!, context };
}
const request = (body: string) => new Request("http://localhost/api/ask-why", { method: "POST", headers: { origin: "http://localhost", "content-type": "application/json" }, body });

test("reports missing Gemini configuration rather than inventing an answer", async () => {
  const { post } = load();
  const response = await post(request(JSON.stringify({ question: "Why was the candidate rejected?" })));
  assert.equal(response.status, 503);
  const fallback = await response.json().catch(() => ({}));
  assert.equal(fallback.error, "Ask why is unavailable because the AI service is not configured.");
  assert.equal(fallback.source, undefined);
});

test("rejects cross-origin and invalid requests", async () => {
  const { post } = load("test");
  const cross = new Request("http://localhost/api/ask-why", { method: "POST", headers: { origin: "https://evil.example", "content-type": "application/json" }, body: '{"question":"hi"}' });
  assert.equal((await post(cross)).status, 403);
  assert.equal((await post(request("{"))).status, 400);
  assert.equal((await post(request(JSON.stringify({ question: "x".repeat(501) })))).status, 400);
  assert.equal((await post(request(JSON.stringify({ question: "x".repeat(5000) })))).status, 413);
});

test("returns explicit unsupported answer for an empty fact selection", async () => {
  const { post, context } = load("test");
  context.fetch = async () => Response.json({ candidates: [{ finishReason: "STOP", content: { parts: [{ text: '{"facts":[]}' }] } }] });
  const response = await post(request('{"question":"Who funded it?"}'));
  assert.deepEqual(await response.json(), { answer: "That is not documented in the published portfolio.", source: null });
});

test("provider errors include the published source fallback", async () => {
  const { post } = load("test");
  const response = await post(request('{"question":"Why?"}'));
  assert.equal(response.status, 502);
  const fallback = await response.json();
  assert.equal(fallback.source, undefined);
  assert.equal(fallback.error, "Ask why is unavailable right now.");
});

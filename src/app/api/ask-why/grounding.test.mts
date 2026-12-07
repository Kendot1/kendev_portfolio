import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { runInNewContext } from "node:vm";
import ts from "typescript";

function load() {
  const compile = (file: string) => ts.transpileModule(readFileSync(new URL(file, import.meta.url), "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  const portfolio = { exports: {} };
  runInNewContext(compile("../../../data/portfolio.ts"), portfolio);
  const exports: { POST?: (request: Request) => Promise<Response> } = {};
  const nativeRequire = createRequire(import.meta.url);
  const context = { exports, require: (name: string) => name === "../../../data/portfolio" ? portfolio.exports : nativeRequire(name), process: { env: { GEMINI_API_KEY: "test" } }, Response, Request, URL, TextDecoder, AbortSignal, fetch: async (...args: [string, RequestInit]): Promise<Response> => { void args; throw new Error("unexpected provider call"); } };
  runInNewContext(compile("./route.ts"), context);
  return { post: exports.POST!, context };
}
const request = (question: string) => new Request("http://localhost/api/ask-why", { method: "POST", headers: { origin: "http://localhost", "content-type": "application/json" }, body: JSON.stringify({ question }) });

test("answers with selected published facts and a local project link", async () => {
  const { post, context } = load();
  let sent = "";
  context.fetch = async (_url: string, init: RequestInit) => {
    sent = String(init.body);
    return Response.json({ candidates: [{ finishReason: "STOP", content: { parts: [{ text: JSON.stringify({ facts: ["project:foodcast:summary"] }) }] } }] });
  };
  const result = await (await post(request("What is Foodcast?"))).json();
  assert.equal(result.answer, "Making food price forecasts easier to explore through machine learning and historical market data.");
  assert.equal(result.source, "/work/foodcast");
  assert.match(sent, /Supremo Barber/);
});

test("unknown fact identifiers cannot inject prose or links", async () => {
  const { post, context } = load();
  context.fetch = async () => Response.json({ candidates: [{ finishReason: "STOP", content: { parts: [{ text: '{"facts":["invented"],"answer":"Visit https://evil.example"}' }] } }] });
  const result = await (await post(request("Who funded it?"))).json();
  assert.equal(result.answer, "That is not documented in the published portfolio.");
  assert.equal(result.source, null);
});

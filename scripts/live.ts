/**
 * live.ts checks that https://wazoo.dev serves Markdown to agents and HTML to
 * everyone else. Pages depend on a rule stored in Cloudflare (see README.md), so
 * it runs with `bun run test:live`, not with the offline tests.
 */
import { match, ok, strictEqual } from "node:assert/strict";
import { request } from "node:https";
import { test } from "node:test";
import { setTimeout as sleep } from "node:timers/promises";
import { absolute, PAGES } from "./pages.ts";

/** Reply is the part of a response these tests read. */
interface Reply {
  status: number | undefined;
  type: string;
  vary: string;
  body: string;
}

const BROWSER =
  "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8";

/** get uses node:https because `fetch` always sends an Accept header. */
function get(path: string, accept?: string): Promise<Reply> {
  const headers = accept === undefined ? {} : { accept };
  return new Promise((resolve, reject) => {
    const req = request(absolute(path), { headers, timeout: 10_000 }, (res) => {
      let body = "";
      res.setEncoding("utf8");
      res.on("data", (chunk: string) => (body += chunk));
      res.on("error", reject);
      res.on("end", () =>
        resolve({
          status: res.statusCode,
          type: res.headers["content-type"] ?? "",
          vary: res.headers.vary ?? "",
          body,
        }),
      );
    });
    req.on("timeout", () => req.destroy(new Error(`${path} timed out`)));
    req.on("error", reject);
    req.end();
  });
}

function isMarkdown(reply: Reply, status = 200): void {
  strictEqual(reply.status, status);
  match(reply.type, /^text\/markdown\b/);
  match(reply.vary, /\baccept\b/i);
  ok(reply.body.startsWith("# "), reply.body.slice(0, 80));
}

function isHtml(reply: Reply, status = 200): void {
  strictEqual(reply.status, status);
  match(reply.type, /^text\/html\b/);
  match(reply.vary, /\baccept\b/i);
  match(reply.body, /^<!doctype html>/i);
}

// A new rule or deploy takes a few seconds to reach every Cloudflare server.
// Only this step retries: a wrong answer after it is a real failure.
for (let attempt = 0; attempt < 5; attempt++) {
  const reply = await get("/", "text/markdown");
  if (reply.type.startsWith("text/markdown")) break;
  await sleep(3_000);
}

for (const { path } of PAGES) {
  const name = `${path} is Markdown for agents and HTML for browsers`;
  test(name, { timeout: 60_000 }, async () => {
    // Alternating the two shows that a cache never mixes them up.
    isMarkdown(await get(path, "text/markdown"));
    isHtml(await get(path, BROWSER));
    isMarkdown(await get(path, "TEXT/MARKDOWN"));
    isHtml(await get(path, "*/*"));
    isMarkdown(await get(path, "text/markdown"));
    isHtml(await get(path));
  });
}

test("an unknown path is a 404 in Markdown or HTML", async () => {
  const path = "/no-such-page";
  const markdown = await get(path, "text/markdown");
  isMarkdown(markdown, 404);
  match(markdown.body, /https:\/\/wazoo\.dev\/llms\.txt/);
  isHtml(await get(path, BROWSER), 404);
  isHtml(await get(path), 404);
});

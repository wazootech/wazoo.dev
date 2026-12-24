import { deepStrictEqual, match, ok, strictEqual } from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { parseHTML } from "linkedom";
import * as entry from "../worker/index.ts";
import { NOT_FOUND, prefersMarkdown } from "../worker/not_found.ts";
import { SITE } from "./pages.ts";

const HTML = "<!DOCTYPE html>";

/** ask sends the Worker a request that static assets answer with `status`. */
function ask(accept: string | undefined, status = 404): Promise<Response> {
  const headers = new Headers({ "content-type": "text/html" });
  const ASSETS = {
    fetch: () => Promise.resolve(new Response(HTML, { status, headers })),
  };
  const request = new Request(`${SITE}/no-such-page`, {
    headers: accept === undefined ? {} : { accept },
  });
  return entry.default.fetch(request, { ASSETS });
}

test("an unknown path is a Markdown 404 for agents", async () => {
  const response = await ask("text/markdown");
  strictEqual(response.status, 404);
  strictEqual(
    response.headers.get("content-type"),
    "text/markdown; charset=utf-8",
  );
  strictEqual(response.headers.get("vary"), "Accept");
  strictEqual(
    response.headers.get("cache-control"),
    "public, max-age=0, must-revalidate",
  );
  strictEqual(await response.text(), NOT_FOUND);
});

test("an unknown path is the HTML 404 for everyone else", async () => {
  for (const accept of [undefined, "*/*", "text/html,*/*;q=0.8"]) {
    const response = await ask(accept);
    strictEqual(response.status, 404);
    strictEqual(response.headers.get("content-type"), "text/html");
    strictEqual(response.headers.get("vary"), "Accept");
    strictEqual(await response.text(), HTML);
  }
});

test("a response that is not a 404 passes through unchanged", async () => {
  const response = await ask("text/markdown", 405);
  strictEqual(response.status, 405);
  strictEqual(response.headers.get("vary"), null);
  strictEqual(await response.text(), HTML);
});

test("prefersMarkdown follows the Accept weights", () => {
  for (const accept of [
    "TEXT/MARKDOWN",
    "text/markdown, text/html, */*",
    "text/html;q=0.8, text/markdown; q=0.9",
    "text/markdown;charset=utf-8;q=0.5, */*;q=0.1",
    "text/markdown;q=0.5, text/html;q=0.4, */*",
  ]) {
    ok(prefersMarkdown(accept), accept);
  }
  for (const accept of [
    "",
    "text/*",
    "text/markdown;q=0",
    "text/markdown;q=x",
    "text/markdown;q=0.5, text/html",
    "text/markdown;q=0.5, */*",
    "text/markdown;q=0.5, text/*, */*;q=0.1",
  ]) {
    ok(!prefersMarkdown(accept), accept);
  }
});

test("both 404 pages link to the home page, llms.txt, sitemap, and docs", () => {
  const { document } = parseHTML(readFileSync("404.html", "utf8"));
  for (const path of ["/", "/llms.txt", "/sitemap.xml"]) {
    ok(document.querySelector(`a[href="${path}"]`), path);
    ok(NOT_FOUND.includes(`(${SITE}${path})`), path);
    ok(existsSync(path === "/" ? "index.html" : path.slice(1)), path);
  }
  ok(document.querySelector('a[href="https://docs.wazoo.dev/"]'));
  ok(NOT_FOUND.includes("(https://docs.wazoo.dev/llms.txt)"));
});

test("the Worker entry exports only its handler, or it cannot start", () => {
  deepStrictEqual(Object.keys(entry), ["default"]);
});

test("the Worker source is not published as a static asset", () => {
  match(readFileSync(".assetsignore", "utf8"), /^worker$/m);
});

import { test } from "node:test";
import { strictEqual, ok, match } from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { parseHTML } from "linkedom";
import { PAGES, absolute, markdownPathFor } from "./pages.ts";
import { serve } from "./worker.ts";

function get(path: string, accept: string, method = "GET") {
  return serve(new Request(absolute(path), { method, headers: { accept } }), {
    async fetch(req) {
      const url = new URL(req.url);
      const file =
        PAGES.find((p) => p.path === url.pathname)?.source ??
        url.pathname.slice(1);
      if (!existsSync(file))
        return new Response("browser fallback", { status: 404 });
      return new Response(method === "HEAD" ? null : readFileSync(file), {
        headers: {
          "Content-Type": file.endsWith(".html") ? "text/html" : "text/plain",
          Vary: "Accept-Encoding",
        },
      });
    },
  });
}

for (const page of PAGES) {
  test(page.path + " serves complete HTML and its own Markdown", async () => {
    const response = await get(page.path, "text/html");
    strictEqual(response.status, 200);
    match(response.headers.get("vary")!, /Accept-Encoding, Accept/i);
    const { document } = parseHTML(await response.text());
    strictEqual(document.querySelectorAll("h1").length, 1);
    let level = 0;
    for (const heading of document.querySelectorAll("h1,h2,h3,h4,h5,h6")) {
      const n = Number(heading.tagName[1]);
      ok(n <= level + 1, heading.textContent ?? "");
      level = n;
    }
    for (const el of document.querySelectorAll("style,script,svg")) el.remove();
    const text = document
      .querySelector("main")!
      .textContent!.replace(/\s+/g, " ")
      .trim();
    if (page.path === "/team/") {
      match(text, /Ethan Davidson/);
      match(text, /John Carlo Manuel/);
      match(text, /open-source projects/);
    } else {
      ok(text.length >= 500, String(text.length));
    }
    const md = await get(page.path, "text/markdown");
    strictEqual(md.status, 200);
    match(md.headers.get("content-type")!, /^text\/markdown/);
    match(md.headers.get("vary")!, /\bAccept$/);
    strictEqual(
      await md.text(),
      readFileSync(markdownPathFor(page.path).slice(1), "utf8"),
    );
  });
}
test("explicit Markdown wins ties, wildcards default to HTML and exclusions win", async () => {
  for (const [accept, type] of [
    ["*/*", "html"],
    ["text/html,text/markdown", "markdown"],
    ["text/markdown;q=0.3,text/html", "html"],
    ["text/markdown;q=0,*/*", "html"],
    ["text/html;q=0,text/*", "markdown"],
    ["image/png", "none"],
  ]) {
    const res = await get("/", accept);
    if (type === "none") strictEqual(res.status, 406);
    else ok(res.headers.get("content-type")?.startsWith("text/" + type));
  }
  strictEqual(await (await get("/", "text/markdown", "HEAD")).text(), "");
});
test("missing pages explain recovery and retain the browser fallback", async () => {
  const res = await get("/not-found", "text/markdown");
  strictEqual(res.status, 404);
  match(res.headers.get("content-type")!, /^text\/markdown/);
  match(await res.text(), /does not exist.*llms\.txt/);
  strictEqual(
    await (await get("/not-found", "text/html")).text(),
    "browser fallback",
  );
});
test("all ten footer icons resolve to a shape in the sprite", () => {
  const icons = parseHTML(readFileSync("assets/social.svg", "utf8")).document;
  const uses = parseHTML(
    readFileSync("index.html", "utf8"),
  ).document.querySelectorAll("use");
  strictEqual(uses.length, 10);
  for (const use of uses)
    ok(
      icons.querySelector(
        use.getAttribute("href")!.replace("/assets/social.svg", "") + " path",
      ),
    );
});

test("the brand guide's design file is public Markdown", async () => {
  match(readFileSync(".assetsignore", "utf8"), /^!DESIGN\.md$/m);
  const design = await get("/DESIGN.md", "text/markdown");
  strictEqual(design.status, 200);
  match(design.headers.get("content-type")!, /^text\/markdown/);
  match(await design.text(), /name: Wazoo/);
});

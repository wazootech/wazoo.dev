import { parseHTML } from "linkedom";
import { deepStrictEqual, ok, strictEqual, throws } from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { buildArtifacts, redirects } from "./artifacts.ts";
import { readPage, resolveHref } from "./markdown.ts";
import { absolute, markdownPathFor, PAGES } from "./pages.ts";

const root = new URL("../", import.meta.url);
const read = (path: string) => readFileSync(new URL(path, root), "utf8");

test("committed files match the pages (run `bun run generate`)", () => {
  for (const [path, content] of buildArtifacts(root)) {
    strictEqual(read(path), content, `${path} is out of date`);
  }
});

test("each page advertises its Markdown version and llms.txt", () => {
  for (const page of PAGES) {
    const html = read(page.source).replace(/\s+/g, " ");
    const markdown = absolute(markdownPathFor(page.path));
    ok(
      html.includes(
        `<link rel="alternate" type="text/markdown" href="${markdown}"`,
      ),
      `${page.source} is missing its Markdown alternate link`,
    );
    ok(
      html.includes(`<link rel="describedby" href="${absolute("/llms.txt")}"`),
      `${page.source} is missing its llms.txt link`,
    );
  }
});

test("page links point at Markdown, other links stay absolute", () => {
  strictEqual(resolveHref("/team", "/"), "https://wazoo.dev/team/index.md");
  strictEqual(resolveHref("/", "/brand/"), "https://wazoo.dev/index.md");
  strictEqual(
    resolveHref("#colors", "/brand/"),
    "https://wazoo.dev/brand/#colors",
  );
  strictEqual(
    resolveHref("/wazoo.svg", "/brand/"),
    "https://wazoo.dev/wazoo.svg",
  );
  strictEqual(resolveHref("https://etok.me/", "/team/"), "https://etok.me/");
});

test("scripts, hidden content, and unfilled links are dropped", () => {
  const page = readPage(
    `<meta name="description" content="About."><h1>Title</h1><main>
      <p>Kept</p><script>hidden()</script><p aria-hidden="true">Hidden</p>
      <a href="#">Placeholder</a><a href="https://x.com/" aria-label="X"><svg></svg></a>
    </main>`,
    "/",
  );
  strictEqual(page.title, "Title");
  strictEqual(page.body, "Kept\n\n[X](https://x.com/)");
});

test("a page without a description fails loudly", () => {
  throws(() => readPage("<h1>Title</h1><main></main>", "/"), /description/);
});

test("short links become redirects, exact rules first", () => {
  strictEqual(
    redirects({ meet: "https://a.example/b", in: "https://c.example/d/" }),
    [
      "/meet https://a.example/b 302",
      "/meet/ https://a.example/b 302",
      "/in https://c.example/d/ 302",
      "/in/ https://c.example/d/ 302",
      "/meet/* https://a.example/b/:splat 302",
      "/in/* https://c.example/d/:splat 302",
      "",
    ].join("\n"),
  );
});

test("the documented Cloudflare rule lists every page", () => {
  const rule = read("README.md").match(/uri\.path in \{([^}]*)\}/)?.[1];
  const paths = Array.from(rule?.matchAll(/"([^"]+)"/g) ?? [], (m) => m[1]);
  deepStrictEqual(
    paths,
    PAGES.map((page) => page.path),
    "update the rule in README.md, then in Cloudflare",
  );
});

test("agent guide explains when to use Wazoo", () => {
  ok(buildArtifacts(root).get("llms.txt")?.includes("## When to use Wazoo"));
});

test("homepage preview matches the canonical page and image dimensions", () => {
  const { document } = parseHTML(read("index.html"));
  const og = (key: string) =>
    document
      .querySelector(`meta[property="og:${key}"]`)
      ?.getAttribute("content");
  strictEqual(og("type"), "website");
  strictEqual(og("url"), absolute("/"));
  strictEqual(
    og("url"),
    document.querySelector('link[rel="canonical"]')?.getAttribute("href"),
  );
  strictEqual(og("title"), document.title);
  strictEqual(
    og("description"),
    document.querySelector('meta[name="description"]')?.getAttribute("content"),
  );
  const image = "assets/wazoo_preview.png";
  strictEqual(og("image"), absolute("/" + image));
  const png = readFileSync(new URL(image, root));
  strictEqual(png.readUInt32BE(16), 1200);
  strictEqual(png.readUInt32BE(20), 630);
  strictEqual(og("image:width"), "1200");
  strictEqual(og("image:height"), "630");
  ok(og("image:alt"));
});

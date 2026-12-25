import { test } from "node:test";
import { strictEqual, ok, match } from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { parseHTML } from "linkedom";
import { PAGES } from "./pages.ts";

for (const page of PAGES) {
  test(page.path + " includes structured content without JavaScript", () => {
    const { document } = parseHTML(readFileSync(page.source, "utf8"));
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
  });
}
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

test("homepage shows the Cartesia Startups logo without JavaScript", () => {
  const { document } = parseHTML(readFileSync("index.html", "utf8"));
  const link = document.querySelector('a[href="https://cartesia.ai"]');
  ok(link);
  const image = link.querySelector("picture img");
  ok(image?.getAttribute("alt"));
  for (const source of link.querySelectorAll("picture source")) {
    const asset = source.getAttribute("srcset")!.replace(/^\//, "");
    ok(existsSync(asset), asset);
  }
});

test("homepage credits The Little AI Company for evals without JavaScript", () => {
  const { document } = parseHTML(readFileSync("index.html", "utf8"));
  const link = document.querySelector(
    '.partner-logos a[href="https://littleaicompany.com/"]',
  );
  ok(link);
  match(link.textContent ?? "", /Evals sponsored by The Little AI Company/);
  const image = link.querySelector("img");
  ok(image);
  ok(image.getAttribute("alt"));
  const asset = image.getAttribute("src")!.replace(/^\//, "");
  ok(existsSync(asset), asset);
});

test("the brand guide's design file is included in static assets", () => {
  match(readFileSync(".assetsignore", "utf8"), /^!DESIGN\.md$/m);
  match(readFileSync("DESIGN.md", "utf8"), /name: Wazoo/);
});

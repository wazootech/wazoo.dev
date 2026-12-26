# [wazoo.dev](https://wazoo.dev/) (formerly [wazoo.tech](https://github.com/wazootech/wazoo.tech))

You found Wazoo's official company website.

## Development

1\. Install Bun 1.4.5 or newer: <https://bun.sh>

2\. Start the project:

```sh
bun install
bun run dev
```

This will serve the project directory.

## Agent files

`llms.txt`, `llms-full.txt`, `sitemap.xml`, and each page's `index.md` are
generated from the HTML. After editing a page, run:

```sh
bun run generate
```

CI fails if they are out of date. The page list is in `scripts/pages.ts`.

### Markdown at the page URL

A request for a page with `Accept: text/markdown` gets the page's `index.md`.
The rule that does this is **not in this repository**. It is a URL rewrite rule
in Cloudflare, under Rules for the `wazoo.dev` zone:

```text
Match:        http.host eq "wazoo.dev" and http.request.uri.path in {"/" "/team/" "/contact/" "/brand/" "/stream-privacy/"} and any(lower(http.request.headers["accept"][*])[*] contains "text/markdown")
Rewrite path: concat(http.request.uri.path, "index.md")
```

When you add or remove a page, update the rule here and in Cloudflare. The
generated `_headers` file sends `Vary: Accept`, so caches keep both versions
apart. For these pages, previews and `bun run dev` always serve HTML.

An unknown path is a 404 for everyone. A client that prefers `text/markdown`
gets a short Markdown body with links to recover, and everyone else gets
`404.html`. The Worker in `worker/index.ts` does this, on previews too. It runs
only when no page, file, or short link matches. To try it locally, run
`npx wrangler dev`.

`bun run test:live` checks the live site. The
[markdown-live workflow](https://github.com/wazootech/wazoo.dev/actions/workflows/markdown-live.yml)
runs it daily, and fails if the rule is changed or removed.

## Short links

`shortlinks.json` lists short links such as <https://wazoo.dev/meet>. After
editing it, run `bun run generate` to update `_redirects`, which Cloudflare
turns into HTTP redirects.

## Deploys

The site runs on Cloudflare Workers as static assets, with a small Worker for
unknown paths (`wrangler.jsonc`).
Workers Builds deploys `main` to <https://wazoo.dev>, and every other branch
gets a preview at `<branch>.preview.wazoo.dev`, linked from its pull request.

---

Programmed with 💖 [**@wazootech**](https://github.com/wazootech)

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

Send `Accept: text/markdown` to any page in the sitemap to read its generated
Markdown. Browsers and requests without a preference receive HTML. Both
variants send `Vary: Accept`. Missing pages return 404 with a link to the
agent guide when Markdown is requested.

## Deploys

The site runs on Cloudflare Workers with a Worker that negotiates static assets (`wrangler.jsonc`).
Workers Builds deploys `main` to <https://wazoo.dev>, and every other branch
gets a preview at `<branch>.preview.wazoo.dev`, linked from its pull request.

---

Programmed with 💖 [**@wazootech**](https://github.com/wazootech)

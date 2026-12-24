/**
 * The Worker that answers unknown paths. Cloudflare serves pages, files, and
 * short links without running it. Agents that ask for Markdown get a short
 * Markdown 404; everyone else gets 404.html.
 *
 * Export only the handler here: Cloudflare rejects other values.
 */
import { NOT_FOUND, prefersMarkdown } from "./not_found.ts";

/** Env holds the bindings set in wrangler.jsonc. */
interface Env {
  ASSETS: { fetch(request: Request): Promise<Response> };
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const asset = await env.ASSETS.fetch(request);
    if (asset.status !== 404) return asset;
    const markdown = prefersMarkdown(request.headers.get("accept") ?? "");
    const response = markdown
      ? new Response(NOT_FOUND, {
          status: 404,
          headers: {
            "content-type": "text/markdown; charset=utf-8",
            "cache-control": "public, max-age=0, must-revalidate",
          },
        })
      : new Response(asset.body, asset);
    response.headers.append("vary", "Accept");
    return response;
  },
};

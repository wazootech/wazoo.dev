import { markdownPathFor, PAGES } from "./pages.ts";

interface Assets {
  fetch(request: Request): Promise<Response>;
}

function preference(accept: string) {
  const weights = new Map<string, number>();
  for (const range of accept.toLowerCase().split(",")) {
    const [type, ...params] = range.split(";").map((part) => part.trim());
    const q = params.find((part) => part.startsWith("q="))?.slice(2);
    const weight = q === undefined ? 1 : Number(q);
    weights.set(type, weight >= 0 && weight <= 1 ? weight : 0);
  }
  const fallback = weights.get("text/*") ?? weights.get("*/*") ?? 0;
  const html = weights.get("text/html") ?? fallback;
  const markdown = weights.get("text/markdown") ?? fallback;
  if (!html && !markdown) return "none";
  if (markdown > html || (markdown === html && weights.has("text/markdown")))
    return "markdown";
  return "html";
}

function variant(response: Response, markdown = false) {
  const result = new Response(response.body, response);
  if (markdown)
    result.headers.set("Content-Type", "text/markdown; charset=utf-8");
  result.headers.append("Vary", "Accept");
  return result;
}

const missing =
  "# Page not found\n\nThis page does not exist. Find available pages in [Wazoo’s agent guide](https://wazoo.dev/llms.txt).\n";

/** serve selects a representation without changing asset redirects or browser shortlinks. */
export async function serve(
  request: Request,
  assets: Assets,
): Promise<Response> {
  const url = new URL(request.url);
  const page = PAGES.find(({ path }) => path === url.pathname);
  const read = request.method === "GET" || request.method === "HEAD";
  if (!read) return assets.fetch(request);
  const choice = preference(request.headers.get("Accept") || "*/*");
  if (page && choice === "none")
    return variant(new Response(null, { status: 406 }));
  if (page && choice === "markdown") url.pathname = markdownPathFor(page.path);
  const response = await assets.fetch(new Request(url, request));
  if (response.status === 404) {
    if (choice === "markdown")
      return variant(
        new Response(request.method === "HEAD" ? null : missing, {
          status: 404,
        }),
        true,
      );
    return variant(response);
  }
  if (page) return variant(response, choice === "markdown");
  if (
    url.pathname === "/DESIGN.md" ||
    PAGES.some(({ path }) => markdownPathFor(path) === url.pathname)
  )
    return variant(response, true);
  return response;
}

export default {
  fetch(request: Request, env: { ASSETS: Assets }) {
    return serve(request, env.ASSETS);
  },
};

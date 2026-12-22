/** Serve the repository root on http://localhost:8000 for local development. */
import { readFile, stat } from "node:fs/promises";
import { createServer } from "node:http";
import { serve } from "./worker.ts";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const types: Record<string, string> = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
  ".webmanifest": "application/manifest+json",
  ".webp": "image/webp",
  ".xml": "application/xml",
};

async function asset(request: Request) {
  const path = decodeURIComponent(new URL(request.url).pathname);
  let file = normalize(join(root, path));
  if (!file.startsWith(root)) return new Response(null, { status: 400 });
  try {
    if ((await stat(file)).isDirectory()) file = join(file, "index.html");
    return new Response(
      request.method === "HEAD" ? null : await readFile(file),
      {
        headers: {
          "Content-Type": types[extname(file)] ?? "application/octet-stream",
        },
      },
    );
  } catch {
    return new Response(
      request.method === "HEAD" ? null : await readFile(join(root, "404.html")),
      { status: 404, headers: { "Content-Type": types[".html"] } },
    );
  }
}

createServer(async (req, res) => {
  try {
    const request = new Request(new URL(req.url ?? "/", "http://localhost"), {
      method: req.method,
      headers: { Accept: req.headers.accept ?? "*/*" },
    });
    const response = await serve(request, { fetch: asset });
    res
      .writeHead(response.status, Object.fromEntries(response.headers))
      .end(new Uint8Array(await response.arrayBuffer()));
  } catch {
    res.writeHead(400).end();
  }
}).listen(8000, "localhost", () =>
  console.log("serving on http://localhost:8000"),
);

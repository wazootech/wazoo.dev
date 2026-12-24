/** NOT_FOUND is the Markdown 404 body. It has the same links as 404.html. */
export const NOT_FOUND = `# 404 Not Found

This page does not exist. Try one of these instead:

- [Home page](https://wazoo.dev/)
- [llms.txt: site guide for agents](https://wazoo.dev/llms.txt)
- [sitemap.xml: all pages](https://wazoo.dev/sitemap.xml)
- [Documentation index](https://docs.wazoo.dev/llms.txt)
`;

/** quality is the q-value of the first listed range that `accept` contains. */
function quality(accept: string, ranges: string[]): number {
  const weights = new Map<string, number>();
  for (const entry of accept.toLowerCase().split(",")) {
    const [range, ...params] = entry.split(";").map((part) => part.trim());
    const q = params.find((param) => param.startsWith("q="));
    const weight = q === undefined ? 1 : Number.parseFloat(q.slice(2));
    weights.set(range, Number.isNaN(weight) ? 0 : weight);
  }
  const match = ranges.find((range) => weights.has(range));
  return match === undefined ? 0 : weights.get(match)!;
}

/**
 * prefersMarkdown reports whether `accept` names text/markdown and ranks it at
 * least as high as HTML. Wildcards alone, such as curl's default, mean HTML.
 */
export function prefersMarkdown(accept: string): boolean {
  const markdown = quality(accept, ["text/markdown"]);
  const html = quality(accept, ["text/html", "text/*", "*/*"]);
  return markdown > 0 && markdown >= html;
}

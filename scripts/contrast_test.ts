/**
 * contrast_test.ts checks that every text color in design-system/tokens.json meets WCAG AA (4.5:1) on every
 * background it sits on, in both themes. See "Readable text" in DESIGN.md.
 */
import { ok } from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

/** Tokens is the part of tokens.json this test reads. */
interface Tokens {
  color: {
    primitive: Record<string, string>;
    semantic: Record<Theme, Record<string, string>>;
    status: Record<Theme, Record<string, string>>;
  };
}

type Theme = "dark" | "light";

const AA = 4.5;
const tokens = JSON.parse(
  readFileSync(
    new URL("../design-system/tokens.json", import.meta.url),
    "utf8",
  ),
) as Tokens;

/** resolve turns a semantic value (a primitive name or a hex) into a hex. */
function resolve(value: string | undefined): string {
  const hex = value?.startsWith("#")
    ? value
    : tokens.color.primitive[value ?? ""];
  if (!hex) throw new Error(`unknown color: ${value}`);
  return hex;
}

function luminance(hex: string): number {
  const [r = 0, g = 0, b = 0] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** contrast is the WCAG 2.x contrast ratio of two hex colors. */
function contrast(a: string, b: string): number {
  const [hi = 0, lo = 0] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

const TEXT = ["text", "textMuted", "heading", "primaryText"];
const BACKGROUNDS = ["bg", "surface"];

for (const theme of ["dark", "light"] as const) {
  const semantic = tokens.color.semantic[theme];
  const pairs: [string, string, string, string][] = [];
  for (const background of BACKGROUNDS) {
    const bg = resolve(semantic[background]);
    for (const name of TEXT)
      pairs.push([name, resolve(semantic[name]), background, bg]);
    for (const [role, hex] of Object.entries(tokens.color.status[theme])) {
      pairs.push([`status.${role}`, resolve(hex), background, bg]);
    }
  }
  pairs.push([
    "selectionText",
    resolve(semantic.selectionText),
    "selection",
    resolve(semantic.selection),
  ]);
  pairs.push([
    "void",
    resolve("void"),
    "primary fill",
    resolve(semantic.primary),
  ]);

  for (const [name, fg, on, bg] of pairs) {
    test(`${theme}: ${name} on ${on} meets AA`, () => {
      const ratio = contrast(fg, bg);
      ok(
        ratio >= AA,
        `${name} ${fg} on ${on} ${bg} is ${ratio.toFixed(2)}:1, under ${AA}:1`,
      );
    });
  }
}

test("brand orange is not readable as text on eggshell, which is why primaryText exists", () => {
  ok(contrast(resolve("orange-500"), resolve("eggshell")) < 3);
});

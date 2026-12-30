import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const css = readFileSync("src/index.css", "utf8");

function readTokens(selector: string): Record<string, string> {
  const start = css.indexOf(`${selector} {`);
  const block = css.slice(start, css.indexOf("}", start));
  return Object.fromEntries(
    [...block.matchAll(/--([\w-]+): (#[0-9a-f]{6});/g)].map((match) => [
      match[1]!,
      match[2]!,
    ]),
  );
}

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((at) => {
    const channel = parseInt(hex.slice(at, at + 2), 16) / 255;
    return channel <= 0.04045
      ? channel / 12.92
      : ((channel + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [
    number,
    number,
  ];
  return (light + 0.05) / (dark + 0.05);
}

const TEXT_PAIRS = [
  ...["paper", "paper-raised"].flatMap((ground) =>
    ["ink", "ink-soft", "lavender-ink", "sage-ink", "alert"].map(
      (text) => [text, ground] as const,
    ),
  ),
  ["ink", "highlight"],
  ["ink", "desk"],
  ["ink", "lavender-soft"],
  ["ink", "tab-highlight"],
  ["ink", "tab-lavender"],
  ["ink", "tab-sage"],
  ["paper", "ink"],
] as const;

describe.each([
  ["day", ":root"],
  ["night", ':root[data-theme="night"]'],
])("%s colours", (_name, selector) => {
  const tokens = readTokens(selector);

  it.each(TEXT_PAIRS)("%s text on %s meets AA", (text, ground) => {
    expect(contrast(tokens[text]!, tokens[ground]!)).toBeGreaterThanOrEqual(
      4.5,
    );
  });

  it("gives controls a visible border", () => {
    for (const ground of ["paper", "paper-raised"]) {
      expect(contrast(tokens.control!, tokens[ground]!)).toBeGreaterThanOrEqual(
        3,
      );
    }
  });
});

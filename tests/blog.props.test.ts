/**
 * Purpose: property-based tests (Hegel) for the blog build in scripts/blog/.
 * Responsibilities: assert invariants that must hold for ANY input, where
 *   scripts/visual/checks-blog.mjs pins hand-picked examples: the renderer
 *   never emits live markup, the date check matches the calendar, feed and
 *   llms.txt escape any title so it reads back unchanged.
 * Rationale: markup, escaping and dates are where blog bugs hide; Hegel
 *   generates the odd inputs (stray backticks, brackets, quotes, 31 de
 *   febrero) and shrinks a failure to a minimal case.
 */

import { expect, test } from "vitest";
import * as hegel from "@hegeldev/hegel";
import * as gs from "@hegeldev/hegel/generators";
import { rssFeed } from "../scripts/blog/feed.mjs";
import { llmsTxt } from "../scripts/blog/llms.mjs";
import { render } from "../scripts/blog/markdown.mjs";
import { parsePost } from "../scripts/blog/post.mjs";

const SITE = { url: "https://example.test", version: "" };
const FRAGMENTS = [
  "`", "*", "**", "[", "](", ")", "![", "<", ">", "&", '"', "#", "## ", "- ", "1. ",
  "> ", "```", "\n", "\n\n", "---", "javascript:", "onerror=", "<script>",
];

const join = (parts: string[]) => parts.join("");

// Random fragments: stray syntax, rarely forms anything valid.
const noisy = gs.arrays(gs.oneOf(gs.sampledFrom(FRAGMENTS), gs.text({ maxSize: 8 }))).map(join);

// Well-formed pieces whose text and URLs carry hostile characters, so link and
// image attributes, fences, headings, lists and quotes are all exercised.
const HOSTILE = ['"', "<", ">", "&", "'", "\\", "*", "[", "]", "(", ")"];
const URL_CHARS = ['"', "<", ">", "&", "'", "*", "`", "(", "\\", "x", "/", ":", "."];
const piece = gs.arrays(gs.oneOf(gs.text({ maxSize: 6 }), gs.sampledFrom(HOSTILE)), { maxSize: 4 }).map(join);
const url = gs.arrays(gs.sampledFrom(URL_CHARS), { minSize: 1, maxSize: 8 }).map(join);
const link = gs.composite((tc) => `[${tc.draw(piece)}](${tc.draw(url)})`);
const image = gs.composite((tc) => `![${tc.draw(piece)}](${tc.draw(url)})`);
const codeSpan = piece.map((s: string) => `\`${s.replace(/`/g, "")}\``);
const line = gs.arrays(gs.oneOf(piece, link, image, codeSpan), { minSize: 1, maxSize: 4 }).map((p: string[]) => p.join(" "));
const fenced = gs.arrays(piece, { maxSize: 3 }).map((c: string[]) => "```\n" + c.join("\n") + "\n```");
const block = gs.oneOf(
  line,
  line.map((l: string) => `## ${l}`),
  line.map((l: string) => `- ${l}`),
  line.map((l: string) => `1. ${l}`),
  line.map((l: string) => `> ${l}`),
  fenced,
);
const structured = gs.arrays(block, { maxSize: 5 }).map((b: string[]) => b.join("\n\n"));

const markdownish = gs.oneOf(noisy, structured);
const oneLine = gs.text({ maxSize: 40 }).map((s: string) => s.replace(/[\r\n\u2028\u2029]+/g, " "));

// Every tag the renderer may emit, in its exact shape. Whatever is left after
// removing them must contain no markup at all.
const ALLOWED_TAG = new RegExp(
  [
    "</?(?:p|h[2-4]|ul|ol|li|pre|code|blockquote|strong|em)>",
    "<hr>",
    '<a href="[^"<>]*">',
    "</a>",
    '<img src="[^"<>]*" alt="[^"<>]*" loading="lazy">',
    '<section class="footnotes" role="doc-endnotes">',
    "</section>",
    '<sup class="fn-ref" id="fnref-\\d+">',
    '<sup class="fn-ref">',
    "</sup>",
    '<li id="fn-\\d+" role="doc-footnote">',
    '<a class="fn-back" href="#fnref-\\d+" aria-label="[^"<>]*">',
  ].join("|"),
  "g",
);

// The only errors render() may raise: the documented ones.
const DOCUMENTED = /sin cerrar|front matter|no está definida|nadie las referencia|nota duplicada|dentro de una cita|KaTeX parse error/;

// La salida de KaTeX son decenas de <span> anidados propios del renderizador;
// se descuentan contando profundidad desde cada <span class="katex...>.
const stripKatex = (html: string): string => {
  const blockEnd = (from: number): number => {
    let depth = 0;
    let i = from;
    while (i < html.length) {
      if (html.startsWith("<span", i)) { depth++; i += 5; continue; }
      if (html.startsWith("</span>", i)) {
        depth--;
        i += 7;
        if (depth === 0) return i;
        continue;
      }
      i++;
    }
    throw new Error("katex sin cerrar");
  };
  let out = "";
  let i = 0;
  for (;;) {
    const start = html.indexOf('<span class="katex', i);
    if (start === -1) return out + html.slice(i);
    out += html.slice(i, start);
    i = blockEnd(start);
  }
};

const rendered = (md: string): string | null => {
  try {
    return render(md);
  } catch (e) {
    expect((e as Error).message).toMatch(DOCUMENTED);
    return null;
  }
};

test("render only emits its own tags, whatever the input", () =>
  hegel.test((tc) => {
    const html = rendered(tc.draw(markdownish, "md"));
    tc.assume(html !== null);
    expect(stripKatex(html!).replace(ALLOWED_TAG, "")).not.toContain("<");
  }));

const daysInMonth = (y: number, m: number) => new Date(Date.UTC(y, m, 0)).getUTCDate();
const pad = (n: number) => String(n).padStart(2, "0");

test("a date is accepted exactly when it exists in the calendar", () =>
  hegel.test((tc) => {
    const y = tc.draw(gs.integers({ minValue: 1970, maxValue: 2100 }), "y");
    const m = tc.draw(gs.integers({ minValue: 1, maxValue: 12 }), "m");
    const d = tc.draw(gs.integers({ minValue: 1, maxValue: 31 }), "d");
    const parse = () => parsePost("t.md", `---\ntitle: T\ndate: ${y}-${pad(m)}-${pad(d)}\n---\nx\n`);
    if (d <= daysInMonth(y, m)) expect(parse).not.toThrow();
    else expect(parse).toThrow(/fecha real/);
  }));

const XML_ENTITY = /&(?:amp|lt|gt|quot|apos);/g;
const unescapeXml = (s: string) =>
  s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&amp;/g, "&");

test("feed titles and descriptions read back unchanged and carry no raw markup", () =>
  hegel.test((tc) => {
    const title = tc.draw(oneLine, "title");
    const description = tc.draw(oneLine, "description");
    const xml = rssFeed([{ slug: "t", title, date: "2026-03-01", description }], SITE);
    for (const [tag, want] of [["title", title], ["description", description]] as const) {
      const got = [...xml.matchAll(new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`, "g"))].at(-1)![1];
      expect(got.replace(XML_ENTITY, "")).not.toMatch(/[<&]/);
      expect(unescapeXml(got)).toBe(want);
    }
  }));

// CommonMark: a backslash before ASCII punctuation escapes it.
const unescapeMarkdown = (s: string) => s.replace(/\\([!-/:-@[-`{-~])/g, "$1");
const LINK_TEXT = /^- \[((?:\\[\s\S]|[^\]\\])*)\]\(/;

test("llms.txt link text reads back as the title", () =>
  hegel.test((tc) => {
    const title = tc.draw(oneLine, "title");
    const txt = llmsTxt([{ slug: "t", title, date: "2026-03-01", description: "" }], SITE);
    const line = txt.split("\n").find((l: string) => l.startsWith("- ["))!;
    expect(unescapeMarkdown(LINK_TEXT.exec(line)![1])).toBe(title);
  }));

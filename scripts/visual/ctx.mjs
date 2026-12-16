/**
 * Purpose: load, once, the project files the visual checks inspect.
 * Responsibilities: expose html, css, workflow, widget sources, the vendored
 *   color ramp, the SVG list, and the light/dark CSS variable blocks.
 * Rationale: a single read keeps every check a pure function of this context.
 */

import { existsSync, readdirSync } from "node:fs";
import { expand } from "./color.mjs";
import { first, group, read } from "./util.mjs";

const listSvgs = () => (existsSync("img") ? readdirSync("img") : []);

export const html = read("index.html");
export const css = read("styles.css");
export const wf = read(".github/workflows/deploy-pages.yml");
export const dataTs = read("src/dialogo/data.ts");
export const viewTs = read("src/dialogo/view.ts");
export const ramp = JSON.parse(read("scripts/ramp.json"));
export const svgFiles = listSvgs().filter((f) => f.endsWith(".svg"));
export const darkBlock = first(css, /@media\s*\(prefers-color-scheme:\s*dark\)\s*\{[\s\S]*?\}\s*\}/);
export const lightBlock = first(css.replace(darkBlock, ""), /:root\s*\{[\s\S]*?\}/);

export const section = (id) => first(html, new RegExp(`<section[^>]*id="${id}"[\\s\\S]*?</section>`));
export const cssVar = (block, name) => {
  const m = group(block, new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{3,6})`));
  return m && expand(m).toUpperCase();
};

/**
 * Purpose: asset checks — fonts, raster images, SVG illustrations, workflow.
 * Responsibilities: scenarios fuentes, raster, svg, workflow.
 * Rationale: all file-system / text facts about shipped assets live here.
 */

import { existsSync } from "node:fs";
import { css, html, svgFiles, wf } from "./ctx.mjs";
import { first, forbid, group, matches, need, read } from "./util.mjs";

const NEED_SVG = ["regla", "veta", "melamina", "escuadra", "serrucho", "lapiz", "logo", "favicon"];
const FIXED_PAINT = /^(none|currentColor|var\(--[a-z-]+\))$/;
const RASTER = /\.(jpe?g|png|webp|gif)\b/i;

const faces = () => matches(css, /@font-face\s*\{[\s\S]*?\}/g);
const faceUrl = (f) => group(f, /url\(["']?([^)"']+)["']?\)/);
const urlErrors = (u) => (u ? urlProblems(u) : ["@font-face sin url"]);
const urlProblems = (u) => [
  ...forbid(/^https?:/.test(u), `fuente externa ${u}`),
  ...forbid(!/^https?:/.test(u) && !existsSync(u.replace(/^\.\//, "")), `no existe ${u}`),
];
const faceErrors = (f) => [
  ...urlErrors(faceUrl(f)),
  ...need(/font-display:\s*swap/.test(f), "@font-face sin font-display: swap"),
];

const badPaints = (t) =>
  [...t.matchAll(/\b(?:fill|stroke)="([^"]+)"/g)].map((m) => m[1]).filter((c) => !FIXED_PAINT.test(c));
const svgErrors = (f) => [
  ...need(/aria-hidden="true"/.test(read(`img/${f}`)), `${f} sin aria-hidden`),
  ...badPaints(read(`img/${f}`)).map((c) => `${f} color fijo ${c}`),
];

const stage = () => first(wf, /Stage site[\s\S]*?(?=\n\s*- (?:uses|name|id))/);

export const assetChecks = {
  fuentes: () => [
    ...need(faces().length > 0, "sin @font-face"),
    ...faces().flatMap(faceErrors),
    ...need(existsSync("fonts/LICENSE-OFL.txt"), "falta fonts/LICENSE-OFL.txt"),
  ],
  raster: () =>
    [["index.html", html], ["styles.css", css]].flatMap(([n, t]) =>
      forbid(RASTER.test(t), `${n} referencia una imagen raster`)),
  svg: () => [
    ...NEED_SVG.flatMap((n) => need(svgFiles.includes(`${n}.svg`), `falta img/${n}.svg`)),
    ...svgFiles.flatMap(svgErrors),
  ],
  workflow: () =>
    ["fonts", "img"].flatMap((d) => need(new RegExp(`cp\\s+-[rR]\\s+${d}\\b`).test(stage()), `Stage site no copia ${d}`)),
};

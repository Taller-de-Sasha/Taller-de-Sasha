/**
 * Purpose: palette checks — grayscale only, light/dark modes, contrast gates.
 * Responsibilities: scenarios paleta, modo-claro, modo-oscuro, contraste.
 * Rationale: values come from the vendored michael ramp (scripts/ramp.json).
 */

import { contrast, hexes, isGray } from "./color.mjs";
import { css, cssVar, darkBlock, html, lightBlock, ramp, svgFiles, viewTs } from "./ctx.mjs";
import { forbid, read } from "./util.mjs";

const LEVELS = ["ink", "strong", "fg", "muted", "faint"];
const MIN = { ink: 10, strong: 10, fg: 7, muted: 4.5, faint: 3 };

const allHexes = () => [...hexes(css), ...svgFiles.flatMap((f) => hexes(read(`img/${f}`)))];
const nonGrayColors = () => allHexes().filter((h) => !isGray(h)).map((h) => `color no acromático ${h}`);
const bannedColors = () =>
  ["#c2541e", "#f9f8f5"].filter((b) => (css + html).toLowerCase().includes(b)).map((b) => `aparece ${b}`);
const nonGrayRgb = () =>
  [...css.matchAll(/rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/g)]
    .filter((m) => !(m[1] === m[2] && m[2] === m[3]))
    .map((m) => `rgb() no acromático ${m[0]}`);
const nonGrayWidget = () =>
  [...viewTs.matchAll(/:\s*Color\s*=\s*\[([^\]]+)\]/g)]
    .map((m) => m[1].split(",").map((x) => x.trim()))
    .filter(([r, g, b]) => !(r === g && g === b))
    .map((c) => `widget view.ts color no gris [${c.join(", ")}]`);

const modeErrors = (block, v, mode) =>
  ["bg", "ink"].flatMap((k) => forbid(cssVar(block, k) !== v[k].hex.toUpperCase(), `--${k} ${mode} != ${v[k].hex}`));

const levelErrors = (x, l) => {
  const c = cssVar(x.block, l);
  return c ? valueErrors(x, l, c) : [`sin --${l} en modo ${x.mode}`];
};
const valueErrors = (x, l, c) => [
  ...forbid(c !== x.v[l].hex.toUpperCase(), `--${l} ${x.mode} ${c} != ramp ${x.v[l].hex}`),
  ...forbid(contrast(c, x.bg) < MIN[l], `--${l} ${x.mode}: contraste ${contrast(c, x.bg).toFixed(2)} < ${MIN[l]}`),
];
const modeContrast = (block, v, mode) => {
  const bg = cssVar(block, "bg");
  return bg ? LEVELS.flatMap((l) => levelErrors({ block, v, mode, bg }, l)) : [`sin --bg en modo ${mode}`];
};

export const colorChecks = {
  paleta: () => [...nonGrayColors(), ...bannedColors(), ...nonGrayRgb(), ...nonGrayWidget()],
  "modo-claro": () => modeErrors(lightBlock, ramp.variants.light, "claro"),
  "modo-oscuro": () =>
    darkBlock ? modeErrors(darkBlock, ramp.variants.dark, "oscuro") : ["falta @media (prefers-color-scheme: dark)"],
  contraste: () => [
    ...modeContrast(lightBlock, ramp.variants.light, "claro"),
    ...modeContrast(darkBlock, ramp.variants.dark, "oscuro"),
    ...forbid(/body[^{]*\{[^}]*color:\s*var\(--faint\)/.test(css), "el texto de lectura usa --faint"),
  ],
};

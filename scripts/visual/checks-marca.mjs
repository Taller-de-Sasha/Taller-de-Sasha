/**
 * Purpose: checks for the workshop mark — header logo, SVG favicon, .ico fallback.
 * Responsibilities: scenario marca (logo wired into the header, favicon file
 *   referenced and legible on any tab color, palette taken from the ramp,
 *   fallback shipped to Pages).
 * Rationale: the favicon cannot inherit page CSS, so its colors are fixed;
 *   asserting they come from scripts/ramp.json keeps it from drifting.
 */

import { existsSync } from "node:fs";
import { hexes } from "./color.mjs";
import { css, html, ramp, wf } from "./ctx.mjs";
import { forbid, group, need, read } from "./util.mjs";

const FAVICON = "img/favicon.svg";
const rampHexes = () => new Set(JSON.stringify(ramp).match(/#[0-9A-Fa-f]{6}/g).map((h) => h.toUpperCase()));
const offRamp = () => hexes(read(FAVICON)).filter((h) => !rampHexes().has(h.toUpperCase()));
const iconFile = () => group(html, /<link rel="icon" href="([^"]+)"/).replace(/^\.\//, "");

const header = () => [
  ...need(/class="brand"[^>]*><span class="ilus ilus-logo"/.test(html), "el .brand del header no lleva el logo (.ilus-logo)"),
  ...need(/\.ilus-logo\s*\{[^}]*img\/logo\.svg/.test(css), ".ilus-logo no apunta a img/logo.svg"),
];
const favicon = () => [
  ...need(iconFile() === FAVICON, `<link rel=icon> no apunta a ${FAVICON}`),
  ...need(existsSync(FAVICON), `falta ${FAVICON}`),
  ...need(/<rect id="fondo"/.test(read(FAVICON)), "el favicon no tiene fondo propio (rect#fondo): se pierde sobre pestañas del color de la tinta"),
  ...forbid(/prefers-color-scheme/.test(read(FAVICON)), "el favicon depende de prefers-color-scheme (el tema del navegador puede discrepar)"),
  ...offRamp().map((h) => `el favicon usa ${h}, fuera de scripts/ramp.json`),
];
const fallback = () => [
  ...need(existsSync("favicon.ico"), "falta favicon.ico (Safari < 26 no soporta favicon SVG y pide /favicon.ico)"),
  ...need(/cp\s[^\n]*favicon\.ico/.test(wf), "Stage site no copia favicon.ico"),
];

export const marcaChecks = { marca: () => [...header(), ...favicon(), ...fallback()] };

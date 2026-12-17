/**
 * Purpose: small usability checks on styles.css — rules that were silently
 *   losing, targets too small to tap, a header that cannot grow, numerals
 *   that wobble.
 * Responsibilities: scenarios cota, objetivos, encabezado, numeros, medida.
 * Rationale: each is a one-line CSS fact; asserting it keeps a future edit
 *   from reintroducing the specificity bug or the fixed header height.
 */

import { css } from "./ctx.mjs";
import { forbid, group, need } from "./util.mjs";

const rule = (selector) => css.match(new RegExp(`(?:^|\\n)${selector}\\s*\\{[^}]*\\}`))?.[0] ?? "";

const FONDO = ["\\.hero", "#metodo", "#encuentro", "#sobre-mi", "#grupos", "#programan", "#preguntas"].map((s) => `main > ${s}`);
const stop = (sel, v) => Number(group(rule(sel), new RegExp(`--${v}:\\s*([\\d.]+)`)));
const seams = () =>
  FONDO.slice(1).flatMap((sel, i) =>
    forbid(stop(FONDO[i], "v1") !== stop(sel, "v0"), `${sel} no empieza donde termina ${FONDO[i]}`));
const fades = () =>
  FONDO.flatMap((sel) => forbid(!(stop(sel, "v0") >= stop(sel, "v1")), `${sel} aumenta la veta en vez de aflojarla`));

export const styleChecks = {
  cota: () => need(/\.(card|slot) \.cota/.test(css), ".cota pierde contra `.card p, .slot p`: falta `.slot .cota`"),
  objetivos: () => [
    ...need(/padding-block/.test(rule("\\.site-header nav a")), "los enlaces del nav no tienen padding vertical"),
    ...need(/padding-block/.test(rule("\\.link-secundario")), ".link-secundario no tiene padding vertical"),
  ],
  encabezado: () => [
    ...need(/min-height:\s*var\(--header-h\)/.test(rule("\\.site-header")), ".site-header debe usar min-height"),
    ...forbid(/(?<![-\w])height:\s*var\(--header-h\)/.test(rule("\\.site-header")), ".site-header fija la altura"),
  ],
  numeros: () => need(/font-variant-numeric:\s*lining-nums/.test(rule("body")), "body sin lining-nums"),
  fondo: () => [
    ...need(/veta-fondo\.svg/.test(css), "el fondo no usa img/veta-fondo.svg"),
    ...seams(),
    ...fades(),
    ...need(stop(FONDO[0], "v0") > stop(FONDO.at(-1), "v1"), "la veta no se afloja de la primera a la última sección"),
    ...need(/background:\s*var\(--ink\)/.test(rule("main > \\.contact::before")), "#contacto no está invertido (fondo --ink)"),
  ],
  medida: () => need(/max-width:\s*62ch/.test(css), "los párrafos no limitan el ancho a 62ch"),
};

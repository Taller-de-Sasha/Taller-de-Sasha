/**
 * Purpose: small usability checks on styles.css — rules that were silently
 *   losing, targets too small to tap, a header that cannot grow, numerals
 *   that wobble.
 * Responsibilities: scenarios cota, objetivos, encabezado, numeros, medida.
 * Rationale: each is a one-line CSS fact; asserting it keeps a future edit
 *   from reintroducing the specificity bug or the fixed header height.
 */

import { css } from "./ctx.mjs";
import { forbid, need } from "./util.mjs";

const rule = (selector) => css.match(new RegExp(`(?:^|\\n)${selector}\\s*\\{[^}]*\\}`))?.[0] ?? "";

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
  medida: () => need(/max-width:\s*62ch/.test(css), "los párrafos no limitan el ancho a 62ch"),
};

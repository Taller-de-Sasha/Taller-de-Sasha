/**
 * Purpose: small usability checks on styles.css — rules that were silently
 *   losing, targets too small to tap, a header that cannot grow, numerals
 *   that wobble.
 * Responsibilities: scenarios cota, objetivos, encabezado, numeros, medida.
 * Rationale: each is a one-line CSS fact; asserting it keeps a future edit
 *   from reintroducing the specificity bug or the fixed header height.
 */

import { css, html } from "./ctx.mjs";
import { count, forbid, group, need } from "./util.mjs";

const rule = (selector) => css.match(new RegExp(`(?:^|\\n)${selector}\\s*\\{[^}]*\\}`))?.[0] ?? "";

const PROGRESO = ["metodo", "encuentro", "sobre-mi", "grupos", "preguntas", "contacto", "empresas"];
const paso = (id) => Number(group(rule(`main > #${id}`), /--n:\s*(\d+)/));
// el hero es el bloque 1 y no lleva indicador: las secciones pintan de 2 a 8
const pasos = () =>
  PROGRESO.flatMap((id, i) => forbid(paso(id) !== i + 2, `#${id} no pinta ${i + 2} cuadrado(s) (--n)`));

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
  progreso: () => [
    ...forbid(count(html, /<span class="progreso" aria-hidden="true"><\/span>/g) !== 7, "los encabezados no llevan 7 indicadores .progreso"),
    ...forbid(/class="sello"/.test(html), "quedan sellos de texto 'NN / 08'"),
    ...need(/\.progreso\s*\{/.test(css), "falta la regla .progreso"),
    ...pasos(),
  ],
  "contacto-invertido": () =>
    need(/background:\s*var\(--ink\)/.test(rule("main > \\.contact::before")), "#contacto no está invertido (fondo --ink)"),
  medida: () => need(/max-width:\s*62ch/.test(css), "los párrafos no limitan el ancho a 62ch"),
};

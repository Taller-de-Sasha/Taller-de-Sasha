/**
 * Purpose: executable acceptance checks for the "identidad-visual-taller"
 *   OpenSpec change (specs identidad-visual and voz-y-metaforas) and for
 *   the blog build (scripts/visual/checks-blog.mjs), the shellcheck gate
 *   (scripts/visual/checks-shell.mjs) and the voice about AI
 *   (scripts/visual/checks-voz.mjs).
 * Responsibilities: pick the scenarios to run (`--only a,b` or all), run
 *   them, print ✓/✗ with the failing facts, exit non-zero if any fails.
 *   The checks themselves live in scripts/visual/*.mjs.
 * Rationale: the site is static HTML/CSS, so plain string/regex checks are
 *   enough and keep CI free of a browser. Visual-only scenarios (360px
 *   layout) stay manual (see tasks.md 5.2).
 */

import { assetChecks } from "./visual/checks-assets.mjs";
import { blogChecks } from "./visual/checks-blog.mjs";
import { colorChecks } from "./visual/checks-color.mjs";
import { contentChecks } from "./visual/checks-content.mjs";
import { copyChecks } from "./visual/checks-copy.mjs";
import { marcaChecks } from "./visual/checks-marca.mjs";
import { shellChecks } from "./visual/checks-shell.mjs";
import { styleChecks } from "./visual/checks-style.mjs";
import { vozChecks } from "./visual/checks-voz.mjs";

const CHECKS = { ...colorChecks, ...assetChecks, ...blogChecks, ...contentChecks, ...copyChecks, ...marcaChecks, ...shellChecks, ...styleChecks, ...vozChecks };

// `--only a,b` or a prefix glob (`--only 'blog-*'`); a glob that matches nothing is reported as unknown.
const expand = (pattern) => {
  if (!pattern.endsWith("*")) return [pattern];
  const ids = Object.keys(CHECKS).filter((id) => id.startsWith(pattern.slice(0, -1)));
  return ids.length ? ids : [pattern];
};
const selected = () => {
  const i = process.argv.indexOf("--only");
  return i > -1 ? process.argv[i + 1].split(",").flatMap(expand) : Object.keys(CHECKS);
};
const outcome = (id) => ({ id, errs: CHECKS[id] ? CHECKS[id]() : [`desconocido: ${id}`] });
const lines = ({ id, errs }) => (errs.length ? [`✗ ${id}`, ...errs.map((e) => `    - ${e}`)] : [`✓ ${id}`]);

const results = selected().map(outcome);
const failed = results.filter((r) => r.errs.length).length;
console.log(results.flatMap(lines).join("\n"));
console.log(failed ? `\n${failed} escenario(s) fallan` : "\ntodo en verde");
process.exit(failed ? 1 : 0);

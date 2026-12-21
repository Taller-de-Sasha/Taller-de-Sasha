/**
 * Purpose: render LaTeX to static HTML with KaTeX at build time.
 * Responsibilities: one call, `renderMath(tex, displayMode)`, wrapping KaTeX
 *   with the site's options: HTML plus MathML (screen readers read the
 *   MathML; the HTML branch is aria-hidden), and errors raised — a formula
 *   that does not parse fails the build instead of publishing a broken page.
 * Rationale: the site ships no runtime JS; KaTeX is a dev-only dependency
 *   (like mjml or wrangler) and its output is plain HTML+CSS baked into the
 *   page. The stylesheet and fonts are copied into blog/ by the build only
 *   when a post actually uses a formula.
 */

import katex from "katex";

export const renderMath = (tex, displayMode) =>
  katex.renderToString(tex.trim(), { displayMode, strict: false });

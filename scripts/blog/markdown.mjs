/**
 * Purpose: convert the Markdown subset used by blog posts to HTML.
 * Responsibilities: block parsing (headings, paragraphs, lists, quotes,
 *   fenced code, rules), inline spans (code, links, images, bold, italic,
 *   math)
 *   and footnotes: `[^id]` in the text plus `[^id]: text` on its own line
 *   become native anchors (ref → note, note → back), with no JS. A note
 *   cited twice repeats its number; only the first ref carries the id.
 *   Escapes all text; nothing else is interpreted.
 * Rationale: the site has no dependencies or package.json; a small subset
 *   covers what a simple blog needs. Unsupported syntax (tables, raw HTML,
 *   nested lists) is rendered as escaped text, never executed. Math `$…$`
 *   and `$$…$$` render to KaTeX at build time (scripts/blog/math.mjs, a
 *   dev dependency). A `$` opens a formula only when it is not followed by
 *   whitespace, its closer is not preceded by whitespace and not followed by
 *   a digit, so prices stay literal ("$5", "Salía $5 y $x$ hoy"); `\$`
 *   yields a literal `$`; inside code `$` is always text. Footnote
 *   ids are letters, digits, `-` or `_`; a definition is a single line of
 *   its own at the top level (with blank lines around it, never inside a
 *   quote); refs inside code spans or fences stay literal. Input that
 *   would publish a broken page raises instead: `#` headings (the title
 *   comes from the front matter), unclosed code fences, a ref with no
 *   definition, a definition nobody references, duplicated definitions
 *   and a definition inside a quote.
 */

import { renderMath } from "./math.mjs";

export const escapeHtml = (s) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const EMPHASIS = [
  [/\*\*([^*]+)\*\*/g, "<strong>$1</strong>"],
  [/(^|[^*])\*([^*\s][^*]*)\*/g, "$1<em>$2</em>"],
];

// Finished HTML (code spans, link and image tags) is parked as \u0000N\u0000
// before emphasis runs, so `*` inside a URL stays a `*` instead of becoming
// <em> inside an attribute. URLs and alt text cannot contain parked code, so
// markup never lands inside an attribute value. NULs in the input are dropped
// so text cannot forge a placeholder.
export const inline = (text, notes) => {
  const parked = [];
  const park = (html) => `\u0000${parked.push(html) - 1}\u0000`;
  // El math se extrae antes de escapar (la sintaxis LaTeX usa &, < y >) y
  // el código antes que el math, para que `$x$` dentro de backticks quede.
  const spans = escapeHtml(
    text
      .replace(/\u0000/g, "")
      .replace(/`([^`]+)`/g, (_, code) => park(`<code>${escapeHtml(code)}</code>`))
      .replace(/\\\$/g, () => park("$"))
      .replace(/\$\$([^$]+)\$\$/g, (_, tex) => park(renderMath(tex, true)))
      .replace(/\$([^$\s](?:[^$]*[^$\s])?)\$(?!\d)/g, (_, tex) => park(renderMath(tex, false))),
  )
    .replace(NOTE_REF, (_, id) => refHtml(notes, id))
    .replace(/!\[([^\]\u0000]*)\]\(([^)\s\u0000]+)\)/g, (_, alt, src) => park(`<img src="${src}" alt="${alt}" loading="lazy">`))
    .replace(/\[([^\]]+)\]\(([^)\s\u0000]+)\)/g, (_, label, href) => `${park(`<a href="${href}">`)}${label}${park("</a>")}`);
  const emphasized = EMPHASIS.reduce((s, [re, to]) => s.replace(re, to), spans);
  return emphasized.replace(/\u0000(\d+)\u0000/g, (_, i) => parked[i]);
};

// Footnotes: `notes` carries the definitions (extracted before rendering)
// and the ids in order of first reference; the number of a ref is its
// position there, so it never depends on where the definitions sit.
const NOTE_ID = "[a-zA-Z0-9][a-zA-Z0-9_-]*";
const NOTE_DEF = new RegExp(`^\\[\\^(${NOTE_ID})\\]: ?(.*)$`);
const NOTE_REF = new RegExp(`\\[\\^(${NOTE_ID})\\]`, "g");

// El id va solo en la primera referencia; las demás repiten el número y el
// ancla, para que `#fnref-N` siga siendo único en el HTML.
const refSup = (n, first) => `<sup class="fn-ref"${first ? ` id="fnref-${n}"` : ""}><a href="#fn-${n}">${n}</a></sup>`;

const refHtml = (notes, id) => {
  const seen = notes.order.indexOf(id);
  if (seen !== -1) return refSup(seen + 1, false);
  if (!notes.defs.has(id)) {
    throw new Error(`la nota \`[^${id}]\` no está definida (agregá la línea \`[^${id}]: texto de la nota\`)`);
  }
  notes.order.push(id);
  return refSup(notes.order.length, true);
};

// Definitions are top-level lines (`[^id]: text`); inside a fence they are
// code, not notes.
const extractNotes = (lines) => {
  const defs = new Map();
  const body = [];
  let fenced = false;
  for (const line of lines) {
    if (line.startsWith(FENCE)) fenced = !fenced;
    const def = fenced ? null : NOTE_DEF.exec(line);
    if (!def) body.push(line);
    else if (defs.has(def[1])) throw new Error(`nota \`[^${def[1]}]\` duplicada`);
    else {
      defs.set(def[1], def[2]);
      body.push(""); // corta el párrafo: la definición no pega las líneas vecinas
    }
  }
  return { defs, body };
};

const endnotes = (order, defs, notes) => {
  const items = order.map((id, i) => {
    const n = i + 1;
    return `<li id="fn-${n}" role="doc-footnote">${inline(defs.get(id), notes)} <a class="fn-back" href="#fnref-${n}" aria-label="Volver al texto">↩</a></li>`;
  });
  return `<section class="footnotes" role="doc-endnotes">\n<ol>\n${items.join("\n")}\n</ol>\n</section>`;
};

const BLOCK_START = /^(#{1,4} |```|>|[-*] |\d+\. |---+$)/;

const FENCE = "```";

const fence = (lines, i) => {
  if (!lines[i].startsWith(FENCE)) return null;
  const close = lines.findIndex((l, j) => j > i && l.startsWith(FENCE));
  if (close === -1) throw new Error(`bloque de código sin cerrar: falta la línea de cierre ${FENCE} (abre en la línea ${i + 1} del cuerpo)`);
  const code = escapeHtml(lines.slice(i + 1, close).join("\n"));
  return [`<pre><code>${code}</code></pre>`, close + 1];
};

const heading = (lines, i, notes) => {
  const m = /^(#{1,4}) +(.+)$/.exec(lines[i]);
  if (!m) return null;
  const n = m[1].length;
  if (n === 1) throw new Error(`"# ${m[2]}": el título sale del front matter; usá ## para las secciones`);
  return [`<h${n}>${inline(m[2], notes)}</h${n}>`, i + 1];
};

const rule = (lines, i) => (/^---+$/.test(lines[i]) ? ["<hr>", i + 1] : null);

const takeWhile = (lines, i, test) => {
  let j = i;
  while (j < lines.length && test(lines[j])) j++;
  return j;
};

const quote = (lines, i, notes) => {
  if (!lines[i].startsWith(">")) return null;
  const end = takeWhile(lines, i, (l) => l.startsWith(">"));
  const inner = lines.slice(i, end).map((l) => l.replace(/^> ?/, ""));
  const def = inner.find((l) => NOTE_DEF.exec(l));
  if (def) throw new Error(`las notas se definen en líneas propias al nivel superior, no dentro de una cita ("${def}")`);
  return [`<blockquote>\n${renderBody(inner.join("\n"), notes)}\n</blockquote>`, end];
};

const LIST_ITEM = /^([-*]|\d+\.) +(.*)$/;

const list = (lines, i, notes) => {
  const first = LIST_ITEM.exec(lines[i]);
  if (!first) return null;
  const end = takeWhile(lines, i, (l) => LIST_ITEM.test(l));
  const tag = /\d/.test(first[1]) ? "ol" : "ul";
  const items = lines.slice(i, end).map((l) => `<li>${inline(LIST_ITEM.exec(l)[2], notes)}</li>`);
  return [`<${tag}>\n${items.join("\n")}\n</${tag}>`, end];
};

const paragraph = (lines, i, notes) => {
  const end = takeWhile(lines.slice(i + 1), 0, (l) => l.trim() && !BLOCK_START.test(l)) + i + 1;
  return [`<p>${inline(lines.slice(i, end).join(" "), notes)}</p>`, end];
};

const BLOCKS = [fence, heading, rule, quote, list, paragraph];

const nextBlock = (lines, i, notes) => {
  for (const block of BLOCKS) {
    const found = block(lines, i, notes);
    if (found) return found;
  }
};

const renderBody = (markdown, notes) => {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  const out = [];
  for (let i = 0; i < lines.length; ) {
    if (!lines[i].trim()) {
      i++;
      continue;
    }
    const [html, next] = nextBlock(lines, i, notes);
    out.push(html);
    i = next;
  }
  return out.join("\n");
};

export const render = (markdown) => {
  const { defs, body } = extractNotes(markdown.replace(/\r\n/g, "\n").split("\n"));
  const notes = { defs, order: [] };
  const out = [renderBody(body.join("\n"), notes)];
  // Notas que se citan entre sí: resolverlas antes de decidir qué sobra.
  for (const text of defs.values()) inline(text, notes);
  const unused = [...defs.keys()].filter((id) => !notes.order.includes(id));
  if (unused.length) {
    throw new Error(`las notas ${unused.map((id) => `\`[^${id}]\``).join(", ")} están definidas pero nadie las referencia (¿error de tipeo en el id?)`);
  }
  if (defs.size) out.push(endnotes(notes.order, defs, notes));
  return out.join("\n");
};

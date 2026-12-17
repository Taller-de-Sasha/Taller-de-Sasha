/**
 * Purpose: convert the Markdown subset used by blog posts to HTML.
 * Responsibilities: block parsing (headings, paragraphs, lists, quotes,
 *   fenced code, rules) and inline spans (code, links, images, bold,
 *   italic). Escapes all text; nothing else is interpreted.
 * Rationale: the site has no dependencies or package.json; a ~100-line
 *   subset covers what a simple blog needs. Unsupported syntax (tables,
 *   raw HTML, nested lists) is rendered as escaped text, never executed.
 *   Input that would publish a broken page raises instead: `#` headings
 *   (the title comes from the front matter) and unclosed code fences.
 */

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
export const inline = (text) => {
  const parked = [];
  const park = (html) => `\u0000${parked.push(html) - 1}\u0000`;
  const spans = escapeHtml(text.replace(/\u0000/g, ""))
    .replace(/`([^`]+)`/g, (_, code) => park(`<code>${code}</code>`))
    .replace(/!\[([^\]\u0000]*)\]\(([^)\s\u0000]+)\)/g, (_, alt, src) => park(`<img src="${src}" alt="${alt}" loading="lazy">`))
    .replace(/\[([^\]]+)\]\(([^)\s\u0000]+)\)/g, (_, label, href) => `${park(`<a href="${href}">`)}${label}${park("</a>")}`);
  const emphasized = EMPHASIS.reduce((s, [re, to]) => s.replace(re, to), spans);
  return emphasized.replace(/\u0000(\d+)\u0000/g, (_, i) => parked[i]);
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

const heading = (lines, i) => {
  const m = /^(#{1,4}) +(.+)$/.exec(lines[i]);
  if (!m) return null;
  const n = m[1].length;
  if (n === 1) throw new Error(`"# ${m[2]}": el título sale del front matter; usá ## para las secciones`);
  return [`<h${n}>${inline(m[2])}</h${n}>`, i + 1];
};

const rule = (lines, i) => (/^---+$/.test(lines[i]) ? ["<hr>", i + 1] : null);

const takeWhile = (lines, i, test) => {
  let j = i;
  while (j < lines.length && test(lines[j])) j++;
  return j;
};

const quote = (lines, i) => {
  if (!lines[i].startsWith(">")) return null;
  const end = takeWhile(lines, i, (l) => l.startsWith(">"));
  const inner = lines.slice(i, end).map((l) => l.replace(/^> ?/, "")).join("\n");
  return [`<blockquote>\n${render(inner)}\n</blockquote>`, end];
};

const LIST_ITEM = /^([-*]|\d+\.) +(.*)$/;

const list = (lines, i) => {
  const first = LIST_ITEM.exec(lines[i]);
  if (!first) return null;
  const end = takeWhile(lines, i, (l) => LIST_ITEM.test(l));
  const tag = /\d/.test(first[1]) ? "ol" : "ul";
  const items = lines.slice(i, end).map((l) => `<li>${inline(LIST_ITEM.exec(l)[2])}</li>`);
  return [`<${tag}>\n${items.join("\n")}\n</${tag}>`, end];
};

const paragraph = (lines, i) => {
  const end = takeWhile(lines.slice(i + 1), 0, (l) => l.trim() && !BLOCK_START.test(l)) + i + 1;
  return [`<p>${inline(lines.slice(i, end).join(" "))}</p>`, end];
};

const BLOCKS = [fence, heading, rule, quote, list, paragraph];

const nextBlock = (lines, i) => {
  for (const block of BLOCKS) {
    const found = block(lines, i);
    if (found) return found;
  }
};

export const render = (markdown) => {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  const out = [];
  for (let i = 0; i < lines.length; ) {
    if (!lines[i].trim()) {
      i++;
      continue;
    }
    const [html, next] = nextBlock(lines, i);
    out.push(html);
    i = next;
  }
  return out.join("\n");
};

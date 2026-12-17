/**
 * Purpose: turn one posts/<name>.md file into a validated post object.
 * Responsibilities: split the front matter (`key: value` lines between
 *   `---`), derive the slug (front matter `slug`, else the file name),
 *   validate title/date/slug, render the body to HTML.
 * Rationale: failing the build with the file name beats publishing a page
 *   with a broken URL or a missing date.
 */

import { basename } from "node:path";
import { render } from "./markdown.mjs";

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

// Rejects impossible dates (2026-02-30), which Date would silently roll over.
const isRealDate = (s) => {
  const d = new Date(`${s}T00:00:00Z`);
  return DATE.test(s) && !Number.isNaN(d.getTime()) && d.toISOString().startsWith(s);
};

const unquote = (v) => v.replace(/^(["'])(.*)\1$/, "$2");

const META_LINE = /^([A-Za-z][\w-]*):[ \t]*(.*)$/;
const BLOCK_SCALAR = /^[>|][+-]?$/;

const parseMetaLine = (line) => {
  const m = META_LINE.exec(line);
  if (!m) throw new Error(`línea de front matter inválida: "${line}" (solo se admite \`clave: valor\` en una línea)`);
  if (BLOCK_SCALAR.test(m[2])) throw new Error(`\`${m[1]}\`: los valores multilínea (> o |) no están soportados; escribilo en una línea`);
  return [m[1], unquote(m[2].trim())];
};

const parseMeta = (block) =>
  Object.fromEntries(block.split("\n").filter((l) => l.trim()).map(parseMetaLine));

const splitFrontMatter = (src) => {
  const m = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/.exec(src.replace(/\r\n/g, "\n"));
  if (!m) throw new Error("falta el front matter (bloque --- ... --- al principio)");
  return { meta: parseMeta(m[1]), body: m[2] };
};

const RULES = [
  [(p) => p.title, "falta `title`"],
  [(p) => isRealDate(p.date ?? ""), "`date` debe ser una fecha real AAAA-MM-DD"],
  [(p) => SLUG.test(p.slug), "`slug` inválido (minúsculas, números y guiones)"],
];

const validate = (post) => {
  const errors = RULES.filter(([ok]) => !ok(post)).map(([, msg]) => msg);
  if (errors.length) throw new Error(errors.join("; "));
};

export const parsePost = (file, src) => {
  try {
    const { meta, body } = splitFrontMatter(src);
    const post = {
      slug: meta.slug ?? basename(file, ".md"),
      title: meta.title,
      date: meta.date,
      description: meta.description ?? "",
      markdown: body.trim(),
      html: render(body),
    };
    validate(post);
    return post;
  } catch (e) {
    throw new Error(`${file}: ${e.message}`);
  }
};

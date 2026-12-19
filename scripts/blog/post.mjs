/**
 * Purpose: turn one posts/<name>.md file into a validated post object.
 * Responsibilities: split the front matter (`key: value` lines between
 *   `---`), derive the slug (front matter `slug`, else the file name) and
 *   the series (front matter `series`, slugified), validate every field,
 *   render the body to HTML. `slugError` is the one slug rule, shared with
 *   `just new`; `newestFirst` is the index order. A post with `draft: true`
 *   is skipped (null) unless `drafts` is set, and is skipped before
 *   validating, so an unfinished draft never breaks the published site.
 * Rationale: failing the build with the file name beats publishing a page
 *   with a broken URL or a missing date. Unknown keys fail too: a typo in
 *   `draft` would otherwise publish the draft.
 */

import { basename } from "node:path";
import { render } from "./markdown.mjs";

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
// /blog/series/ holds the series pages; a post with this slug would share it.
const RESERVED_SLUG = "series";
const KEYS = ["title", "date", "slug", "description", "series", "draft"];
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

// "Taller de introducción" → "taller-de-introduccion".
const slugify = (s) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const parseSeries = (title) => (title ? { title, slug: slugify(title) } : null);

const parseDraft = (value = "false") => {
  if (value !== "true" && value !== "false") throw new Error("`draft` debe ser true o false");
  return value === "true";
};

const checkKeys = (meta) => {
  const unknown = Object.keys(meta).find((k) => !KEYS.includes(k));
  if (unknown) throw new Error(`clave desconocida \`${unknown}\` (se admiten: ${KEYS.join(", ")})`);
};

const RULES = [
  [(p) => p.title, "falta `title`"],
  [(p) => isRealDate(p.date ?? ""), "`date` debe ser una fecha real AAAA-MM-DD"],
  [(p) => !p.series || p.series.slug, "`series` necesita al menos una letra o un número"],
];

// Why a slug cannot name a post, or null when it can.
export const slugError = (slug) => {
  if (!SLUG.test(slug)) return "`slug` inválido (minúsculas, números y guiones)";
  return slug === RESERVED_SLUG ? `\`slug\` ${RESERVED_SLUG} está reservado para las páginas de series` : null;
};

// Index order: newest first; the slug breaks ties so the order never depends on how the file system lists posts.
export const newestFirst = (a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug);

const validate = (post) => {
  const errors = [slugError(post.slug), ...RULES.filter(([ok]) => !ok(post)).map(([, msg]) => msg)].filter(Boolean);
  if (errors.length) throw new Error(errors.join("; "));
};

export const parsePost = (file, src, { drafts = false } = {}) => {
  try {
    const { meta, body } = splitFrontMatter(src);
    const draft = parseDraft(meta.draft);
    if (draft && !drafts) return null;
    checkKeys(meta);
    const post = {
      slug: meta.slug ?? basename(file, ".md"),
      title: meta.title,
      date: meta.date,
      description: meta.description ?? "",
      series: parseSeries(meta.series),
      draft,
      markdown: body.trim(),
      html: render(body),
    };
    validate(post);
    return post;
  } catch (e) {
    throw new Error(`${file}: ${e.message}`);
  }
};

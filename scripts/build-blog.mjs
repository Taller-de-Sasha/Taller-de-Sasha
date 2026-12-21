/**
 * Purpose: build the blog from posts/*.md into blog/<slug>/index.html,
 *   blog/<slug>/index.md, blog/index.html, blog/feed.xml (RSS) and
 *   blog/llms.txt, plus blog/series/<slug>/index.html for each series.
 * Responsibilities: read the posts, fail on duplicate slugs, sort by date
 *   (newest first), write the pages. Drafts (`draft: true`) are skipped
 *   unless `--drafts` is passed; even then they get a page of their own and
 *   a tagged entry in the index, but never appear in the feed, llms.txt or
 *   a series. `ASSET_VERSION` (set by the deploy workflow) cache-busts the
 *   CSS/favicon URLs.
 * Rationale: one page per post, addressed by its slug, with no runtime JS.
 *   The output (blog/) is generated and git-ignored; posts/ is the source.
 *   Only `just serve` passes `--drafts`, so the deployed site cannot show one.
 */

import { copyFileSync, cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { rssFeed } from "./blog/feed.mjs";
import { llmsTxt, postMarkdown } from "./blog/llms.mjs";
import { indexPage, postPage, seriesPage } from "./blog/pages.mjs";
import { newestFirst, parsePost } from "./blog/post.mjs";
import { groupSeries } from "./blog/series.mjs";

const POSTS_DIR = "posts";
// Relativo al script y no al cwd: el build corre desde cualquier directorio.
const KATEX_DIST = fileURLToPath(new URL("../node_modules/katex/dist", import.meta.url));
const OUT_DIR = "blog";
const site = {
  url: `https://${readFileSync("CNAME", "utf8").trim()}`,
  version: process.env.ASSET_VERSION ?? "",
};

const args = process.argv.slice(2);
const unknownArg = args.find((a) => a !== "--drafts");
if (unknownArg) throw new Error(`argumento desconocido: ${unknownArg} (solo se admite --drafts)`);
const drafts = args.includes("--drafts");

const loadPosts = () =>
  readdirSync(POSTS_DIR)
    .filter((f) => f.endsWith(".md"))
    .map((f) => parsePost(f, readFileSync(join(POSTS_DIR, f), "utf8"), { drafts }))
    .filter(Boolean)
    .sort(newestFirst);

const assertUniqueSlugs = (posts) => {
  const slugs = posts.map((p) => p.slug);
  const dup = slugs.find((s, i) => slugs.indexOf(s) !== i);
  if (dup) throw new Error(`slug repetido: ${dup}`);
};

const write = (path, html) => {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, html);
};

// The Markdown copy is what llms.txt links to, so drafts have none.
const writePost = (post, series) => {
  write(join(OUT_DIR, post.slug, "index.html"), postPage(post, site, series));
  if (!post.draft) write(join(OUT_DIR, post.slug, "index.md"), postMarkdown(post));
};

const build = () => {
  const all = loadPosts();
  assertUniqueSlugs(all);
  const published = all.filter((p) => !p.draft);
  const series = groupSeries(published);
  rmSync(OUT_DIR, { recursive: true, force: true });
  write(join(OUT_DIR, "index.html"), indexPage(all, site));
  write(join(OUT_DIR, "feed.xml"), rssFeed(published, site));
  write(join(OUT_DIR, "llms.txt"), llmsTxt(published, site));
  for (const group of series.values()) write(join(OUT_DIR, "series", group.slug, "index.html"), seriesPage(group, site));
  for (const post of all) writePost(post, series.get(post.series?.slug));
  // KaTeX solo entra al sitio si algún post tiene fórmulas (CSS + fuentes).
  if (all.some((p) => p.html.includes('class="katex"'))) {
    copyFileSync(join(KATEX_DIST, "katex.min.css"), join(OUT_DIR, "katex.css"));
    cpSync(join(KATEX_DIST, "fonts"), join(OUT_DIR, "fonts"), { recursive: true });
    console.log(`  katex: css + fuentes → ${OUT_DIR}/`);
  }
  console.log(`blog: ${published.length} post(s), ${series.size} serie(s) → ${OUT_DIR}/`);
  for (const post of all.filter((p) => p.draft)) console.log(`  borrador: /blog/${post.slug}/`);
};

build();

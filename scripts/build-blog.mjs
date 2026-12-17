/**
 * Purpose: build the blog from posts/*.md into blog/<slug>/index.html,
 *   blog/<slug>/index.md, blog/index.html, blog/feed.xml (RSS) and
 *   blog/llms.txt.
 * Responsibilities: read the posts, fail on duplicate slugs, sort by date
 *   (newest first), write the pages. `ASSET_VERSION` (set by the deploy
 *   workflow) cache-busts the CSS/favicon URLs.
 * Rationale: one page per post, addressed by its slug, with no runtime JS.
 *   The output (blog/) is generated and git-ignored; posts/ is the source.
 */

import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { rssFeed } from "./blog/feed.mjs";
import { llmsTxt, postMarkdown } from "./blog/llms.mjs";
import { indexPage, postPage } from "./blog/pages.mjs";
import { parsePost } from "./blog/post.mjs";

const POSTS_DIR = "posts";
const OUT_DIR = "blog";
const site = {
  url: `https://${readFileSync("CNAME", "utf8").trim()}`,
  version: process.env.ASSET_VERSION ?? "",
};

const loadPosts = () =>
  readdirSync(POSTS_DIR)
    .filter((f) => f.endsWith(".md"))
    .map((f) => parsePost(f, readFileSync(join(POSTS_DIR, f), "utf8")))
    .sort((a, b) => b.date.localeCompare(a.date));

const assertUniqueSlugs = (posts) => {
  const slugs = posts.map((p) => p.slug);
  const dup = slugs.find((s, i) => slugs.indexOf(s) !== i);
  if (dup) throw new Error(`slug repetido: ${dup}`);
};

const write = (path, html) => {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, html);
};

const writePost = (post) => {
  write(join(OUT_DIR, post.slug, "index.html"), postPage(post, site));
  write(join(OUT_DIR, post.slug, "index.md"), postMarkdown(post));
};

const build = () => {
  const posts = loadPosts();
  assertUniqueSlugs(posts);
  rmSync(OUT_DIR, { recursive: true, force: true });
  write(join(OUT_DIR, "index.html"), indexPage(posts, site));
  write(join(OUT_DIR, "feed.xml"), rssFeed(posts, site));
  write(join(OUT_DIR, "llms.txt"), llmsTxt(posts, site));
  posts.forEach(writePost);
  console.log(`blog: ${posts.length} post(s) → ${OUT_DIR}/`);
};

build();

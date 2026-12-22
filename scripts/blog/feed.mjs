/**
 * Purpose: RSS 2.0 feed of the blog (blog/feed.xml).
 * Responsibilities: one <item> per post with title, absolute link/guid,
 *   RFC 822 pubDate and the front-matter description.
 * Rationale: a summary feed (title + description) needs no HTML
 *   re-escaping of post bodies. Same shape as microdancing's feed.
 */

import { escapeHtml as esc } from "./markdown.mjs";

const item = (post, site) => {
  const link = `${site.url}/blog/${post.slug}/`;
  return `    <item>
      <title>${esc(post.title)}</title>
      <link>${link}</link>
      <guid isPermaLink="true">${link}</guid>
      <pubDate>${new Date(`${post.date}T00:00:00Z`).toUTCString()}</pubDate>
      <description>${esc(post.description)}</description>
    </item>`;
};

export const rssFeed = (posts, site) => `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Blog — Taller de Sasha</title>
    <link>${site.url}/blog/</link>
    <description>Notas del Taller de oficio con HIA.</description>
    <language>es</language>
    <atom:link href="${site.url}/blog/feed.xml" rel="self" type="application/rss+xml" />
${posts.map((p) => item(p, site)).join("\n")}
  </channel>
</rss>
`;

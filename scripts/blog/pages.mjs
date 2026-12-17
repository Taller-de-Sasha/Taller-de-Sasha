/**
 * Purpose: HTML templates for the blog (post page and post index).
 * Responsibilities: shared layout (head, header, footer) plus the two page
 *   bodies. Pure functions: data in, HTML string out.
 * Rationale: asset and page URLs are absolute (`/styles.css`, `/blog/…`)
 *   because pages live at different depths; the site is served from the
 *   domain root. `site.version` mirrors the `?v=<sha>` cache-busting that
 *   the deploy workflow applies to index.html (Cloudflare caches CSS).
 */

import { escapeHtml as esc } from "./markdown.mjs";

const longDate = (iso) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("es-AR", { dateStyle: "long", timeZone: "UTC" });

const timeTag = (iso) => `<time datetime="${iso}">${longDate(iso)}</time>`;

const versioned = (path, site) => (site.version ? `${path}?v=${site.version}` : path);

const descriptionTags = (text) =>
  text
    ? `<meta name="description" content="${esc(text)}" />\n    <meta property="og:description" content="${esc(text)}" />`
    : "";

const head = (page, site) => `<head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="color-scheme" content="light dark" />
    <title>${esc(page.title)}</title>
    ${descriptionTags(page.description)}
    <link rel="canonical" href="${site.url}${page.path}" />
    <link rel="alternate" type="application/rss+xml" title="Blog — Taller de Sasha" href="/blog/feed.xml" />
    <link rel="icon" href="${versioned("/img/favicon.svg", site)}" type="image/svg+xml" sizes="any" />
    <meta property="og:type" content="${page.type}" />
    <meta property="og:title" content="${esc(page.title)}" />
    <link rel="preload" href="/fonts/ibm-plex-mono-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin />
    <link rel="preload" href="/fonts/ibm-plex-mono-latin-600-normal.woff2" as="font" type="font/woff2" crossorigin />
    <link rel="stylesheet" href="${versioned("/styles.css", site)}" />
  </head>`;

const HEADER = `<header class="site-header">
      <div class="wrap">
        <a class="brand" href="/"><span class="ilus ilus-logo" aria-hidden="true"></span>Taller de Sasha</a>
        <nav aria-label="Principal">
          <a href="/">Taller</a>
          <a href="/blog/">Blog</a>
          <a href="/blog/feed.xml">RSS</a>
        </nav>
      </div>
    </header>`;

const FOOTER = `<footer class="site-footer">
      <div class="wrap">
        <span>Taller de Sasha</span>
        <a href="/blog/">Blog</a>
      </div>
    </footer>`;

const layout = (page, main, site) => `<!doctype html>
<html lang="es">
  ${head(page, site)}
  <body>
    <a class="skip-link" href="#main">Ir al contenido principal</a>
    ${HEADER}

    ${main}

    ${FOOTER}
  </body>
</html>
`;

export const postPage = (post, site) =>
  layout(
    { title: `${post.title} — Taller de Sasha`, description: post.description, path: `/blog/${post.slug}/`, type: "article" },
    `<main id="main" class="wrap post">
      <p class="post-meta">${timeTag(post.date)}</p>
      <h1>${esc(post.title)}</h1>
      ${post.html}
      <p class="post-volver"><a href="/blog/">← Todos los posts</a></p>
    </main>`,
    site,
  );

const indexItem = (post) => `<li>
          <p class="post-meta">${timeTag(post.date)}</p>
          <h2><a href="/blog/${post.slug}/">${esc(post.title)}</a></h2>
          ${post.description ? `<p>${esc(post.description)}</p>` : ""}
        </li>`;

export const indexPage = (posts, site) =>
  layout(
    { title: "Blog — Taller de Sasha", description: "", path: "/blog/", type: "website" },
    `<main id="main" class="wrap post">
      <h1>Blog</h1>
      <ul class="posts">
        ${posts.map(indexItem).join("\n        ")}
      </ul>
    </main>`,
    site,
  );

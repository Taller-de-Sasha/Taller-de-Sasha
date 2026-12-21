/**
 * Purpose: HTML templates for the blog (post page, post index, series page).
 * Responsibilities: shared layout (head, header, footer) plus the page
 *   bodies, the series navigation and the draft banner. Pure functions:
 *   data in, HTML string out.
 * Rationale: asset and page URLs are absolute (`/styles.css`, `/blog/…`)
 *   because pages live at different depths; the site is served from the
 *   domain root. `site.version` mirrors the `?v=<sha>` cache-busting that
 *   the deploy workflow applies to index.html (Cloudflare caches CSS).
 */

import { escapeHtml as esc } from "./markdown.mjs";
import { neighbours } from "./series.mjs";

const seriesPath = (series) => `/blog/series/${series.slug}/`;
const seriesLink = (series) => `<a href="${seriesPath(series)}">${esc(series.title)}</a>`;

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
    ${page.noindex ? '<meta name="robots" content="noindex" />\n    ' : ""}${descriptionTags(page.description)}
    <link rel="canonical" href="${site.url}${page.path}" />
    <link rel="alternate" type="application/rss+xml" title="Blog — Taller de Sasha" href="/blog/feed.xml" />
    <link rel="icon" href="${versioned("/img/favicon.svg", site)}" type="image/svg+xml" sizes="any" />
    <meta property="og:type" content="${page.type}" />
    <meta property="og:title" content="${esc(page.title)}" />
    <link rel="preload" href="/fonts/ibm-plex-mono-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin />
    <link rel="preload" href="/fonts/ibm-plex-mono-latin-600-normal.woff2" as="font" type="font/woff2" crossorigin />
    <link rel="stylesheet" href="${versioned("/styles.css", site)}" />${page.katexCss ? `
    <link rel="stylesheet" href="${versioned("/katex.css", site)}" />` : ""}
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

const DRAFT_TAG = '<span class="etiqueta-borrador">Borrador</span>';

const DRAFT_BANNER =
  '<p class="post-borrador"><strong>Borrador.</strong> Solo se ve en la vista previa local: no está en el feed ni en el sitio publicado.</p>';

// `group` holds the published posts of the post's series (undefined when the
// post has no series, or when it is a draft and no sibling is published).
// A draft only shows its series name: it is not part of the reading order.
const seriesLine = (post, group) => {
  if (!post.series) return "";
  const name = group ? seriesLink(post.series) : esc(post.series.title);
  if (post.draft) return `<p class="post-meta">Serie: ${name}</p>`;
  const { position, total } = neighbours(group, post);
  return `<p class="post-meta">Serie: ${name} · parte ${position} de ${total}</p>`;
};

const seriesNav = (post, group) => {
  if (post.draft || !group) return "";
  const { prev, next } = neighbours(group, post);
  const link = (rel, target, text) => (target ? `<a rel="${rel}" href="/blog/${target.slug}/">${text}</a>` : "");
  const links = [
    link("prev", prev, `← ${esc(prev?.title ?? "")}`),
    link("next", next, `${esc(next?.title ?? "")} →`),
  ].join("");
  return links ? `<nav class="post-serie-nav" aria-label="Serie ${esc(post.series.title)}">${links}</nav>` : "";
};

// Suscripción al boletín: el mismo formulario sin JS que anotarme (POST a
// /api/suscribirme, campo trampa, taller@saxa.xyz como texto de reserva).
const BOLETIN = `
      <section class="boletin">
        <h2>Cada post, por correo</h2>
        <p>Te avisamos cuando hay uno nuevo.</p>
        <form action="/api/suscribirme" method="post">
          <label>Tu correo <input type="email" name="correo" autocomplete="email" required></label>
          <label>Tu nombre (opcional) <input type="text" name="nombre" autocomplete="name"></label>
          <input type="text" name="empresa" class="trampa" tabindex="-1" autocomplete="off">
          <button class="cta" type="submit">Suscribirme</button>
          <p class="mail-line">Al enviar queda registrada tu suscripción. ¿No funciona? Escribí a taller@saxa.xyz.</p>
        </form>
      </section>`;

export const postPage = (post, site, group) =>
  layout(
    {
      title: `${post.title} — Taller de Sasha`,
      description: post.description,
      path: `/blog/${post.slug}/`,
      type: "article",
      noindex: post.draft,
      katexCss: post.html.includes('class="katex"'),
    },
    `<main id="main" class="wrap post">
      <p class="post-meta">${timeTag(post.date)}</p>
      ${post.draft ? DRAFT_BANNER : ""}
      ${seriesLine(post, group)}
      <h1>${esc(post.title)}</h1>
      ${post.html}
      ${seriesNav(post, group)}
      ${BOLETIN}
      <p class="post-volver"><a href="/blog/">← Todos los posts</a></p>
    </main>`,
    site,
  );

// A draft's series may have no page (no published sibling), so it gets no link.
const indexItem = (post, { showSeries }) => `<li${post.draft ? ' class="es-borrador"' : ""}>
          <p class="post-meta">${timeTag(post.date)}${post.draft ? ` · ${DRAFT_TAG}` : ""}${showSeries && post.series && !post.draft ? ` · Serie ${seriesLink(post.series)}` : ""}</p>
          <h2><a href="/blog/${post.slug}/">${esc(post.title)}</a></h2>
          ${post.description ? `<p>${esc(post.description)}</p>` : ""}
        </li>`;

export const indexPage = (posts, site) =>
  layout(
    { title: "Blog — Taller de Sasha", description: "", path: "/blog/", type: "website", noindex: posts.some((p) => p.draft) },
    `<main id="main" class="wrap post">
      <h1>Blog</h1>
      <ul class="posts">
        ${posts.map((p) => indexItem(p, { showSeries: true })).join("\n        ")}
      </ul>
      ${BOLETIN}
    </main>`,
    site,
  );

export const seriesPage = (group, site) =>
  layout(
    { title: `${group.title} — Serie — Taller de Sasha`, description: "", path: seriesPath(group), type: "website" },
    `<main id="main" class="wrap post">
      <p class="post-meta">Serie · ${group.posts.length} ${group.posts.length === 1 ? "post" : "posts"}</p>
      <h1>${esc(group.title)}</h1>
      <ol class="posts">
        ${group.posts.map((p) => indexItem(p, { showSeries: false })).join("\n        ")}
      </ol>
      <p class="post-volver"><a href="/blog/">← Todos los posts</a></p>
    </main>`,
    site,
  );

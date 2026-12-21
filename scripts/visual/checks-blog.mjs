/**
 * Purpose: acceptance checks for the blog build (scripts/blog/*).
 * Responsibilities: scenarios blog-escape, blog-front-matter,
 *   blog-markdown-estricto, blog-notas, blog-matematicas, blog-llms,
 *   blog-feed, blog-series, blog-orden and blog-borradores. Each calls the
 *   pure functions with an inline fixture
 *   and returns a list of errors; blog-borradores runs the real build in a
 *   temporary directory, because "a draft never leaks" is a property of the
 *   whole output, not of one function.
 * Rationale: the build must fail loudly (naming the file) instead of
 *   publishing a broken page, and must never turn post text into live HTML.
 *   Plain function calls keep CI free of a browser, like the other checks.
 */

import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { rssFeed } from "../blog/feed.mjs";
import { llmsTxt } from "../blog/llms.mjs";
import { render } from "../blog/markdown.mjs";
import { indexPage, postPage, seriesPage } from "../blog/pages.mjs";
// (postPage e indexPage renderizan el formulario del boletín; ver boletinErrors)
import { newestFirst, parsePost, slugError } from "../blog/post.mjs";
import { groupSeries } from "../blog/series.mjs";
import { forbid, need } from "./util.mjs";

const BUILD = fileURLToPath(new URL("../build-blog.mjs", import.meta.url));

const SITE = { url: "https://example.test", version: "" };
const FENCE = "```";

const post = (front, body = "texto") => parsePost("t.md", `---\n${front}\n---\n${body}\n`);
const ok = (extra = "") => post(`title: Hola\ndate: 2026-03-01${extra}`);

const outcome = (fn) => {
  try {
    return { value: fn() };
  } catch (error) {
    return { error };
  }
};
const fails = (fn, rx, what) => {
  const { error } = outcome(fn);
  return need(error && rx.test(error.message), `${what}: debía fallar con ${rx} y dio '${error ? error.message : "sin error"}'`);
};

const textEscapeErrors = () => [
  ...forbid(/<script/i.test(render("<script>alert(1)</script>")), "un <script> en prosa sale como HTML vivo"),
  ...forbid(/<div/.test(render("<div>crudo</div>")), "el HTML crudo sale sin escapar"),
  ...forbid(/<script/i.test(render(`${FENCE}\n<script>x</script>\n${FENCE}`)), "un <script> dentro de un bloque de código sale vivo"),
  ...need(/<code>x&lt;y<\/code>/.test(render("`x<y`")), "el código en línea no se escapa"),
];

const attributeErrors = () => [
  ...need(render('[x](a"b)').includes('href="a&quot;b"'), "la URL de un enlace no escapa las comillas"),
  ...need(render('![x](a"b)').includes('src="a&quot;b"'), "la URL de una imagen no escapa las comillas"),
  ...need(render('![a"b](u)').includes('alt="a&quot;b"'), "el alt de una imagen no escapa las comillas"),
  ...forbid(/<[^>]*\sonerror=/.test(render('![x](a" onerror="y)')), "una imagen deja inyectar atributos (con espacio)"),
  ...forbid(/<[^>]*\sonerror=/.test(render('![x](a"%20onerror="y)')), "una imagen deja inyectar atributos"),
  ...need(render("[a](x*y*z)").includes('href="x*y*z"'), "el énfasis reescribe una URL con asteriscos"),
  ...forbid(/<em>/.test(render("[a](x*y*z)")), "una URL con asteriscos produce <em>"),
  ...need(render("[*a*](u)").includes('<a href="u"><em>a</em></a>'), "el énfasis dentro del texto de un enlace no funciona"),
  ...need(render("`[a](b)`").includes("<code>[a](b)</code>"), "un enlace dentro de código en línea se interpreta"),
];

const escapeErrors = () => [...textEscapeErrors(), ...attributeErrors()];

const frontMatterErrors = () => [
  ...fails(() => parsePost("t.md", "sin front matter\n"), /t\.md: .*front matter/, "sin front matter"),
  ...fails(() => post("title: Hola\ndate: 2026-02-30"), /fecha real/, "fecha imposible 2026-02-30"),
  ...fails(() => post("title: Hola\ndate: 2026-13-01"), /fecha real/, "mes 13"),
  ...fails(() => post("date: 2026-03-01"), /title/, "sin title"),
  ...fails(() => ok("\nslug: Mal Slug"), /slug/, "slug con mayúsculas y espacio"),
  ...fails(() => ok("\ndescription: >\n  largo"), /multilínea/, "description con valor multilínea"),
  ...fails(() => ok("\ndescription: |"), /multilínea/, "description con |"),
  ...fails(() => ok("\n  sangrada: sí"), /inválida/, "línea de front matter sangrada"),
  ...need(ok().slug === "t", "el slug no sale del nombre del archivo"),
  ...need(ok("\nslug: otro").slug === "otro", "`slug:` no pisa el nombre del archivo"),
  ...need(post("title: Hola\ndate: 2026-03-01\ndescription: ").description === "", "una descripción vacía debe aceptarse (es lo que crea `just new`)"),
  ...fails(() => ok("\ndrfat: true"), /desconocida/, "clave mal escrita (un typo de draft publicaría el borrador)"),
  ...fails(() => ok("\nslug: series"), /reservad/, "slug series (choca con /blog/series/)"),
  ...need(slugError("series")?.includes("reservado"), "`just new series` no rechaza el slug reservado: slugError('series') debe explicarlo"),
  ...need(slugError("Mal Slug")?.includes("inválido"), "slugError no rechaza un slug con mayúsculas y espacio"),
  ...need(slugError("mi-post") === null, "slugError rechaza un slug válido"),
];

const orderErrors = () => {
  const [a, b, c] = [["aa", "2026-03-01"], ["zz", "2026-03-01"], ["mm", "2026-03-02"]].map(([slug, date]) => ({ ...ok(), slug, date }));
  const order = (list) => [...list].sort(newestFirst).map((p) => p.slug).join();
  return [
    ...need(order([b, a, c]) === "mm,aa,zz", `el orden del índice debe ser más nueva primero y, con la misma fecha, por slug; dio ${order([b, a, c])}`),
    ...need(order([a, b, c]) === order([c, b, a]), "el orden del índice depende del orden en que el sistema de archivos lista los posts"),
  ];
};

const draftFront = (extra = "") => `title: Hola\ndate: 2026-03-01\ndraft: true${extra}`;
const withDrafts = { drafts: true };

const draftErrors = () => [
  ...need(post(draftFront()) === null, "un borrador no se omite del build normal"),
  ...need(post(draftFront(), "texto") === null && parsePost("t.md", "---\ndraft: true\n---\n") === null, "un borrador incompleto (sin title ni date) rompe el build normal"),
  ...need(parsePost("t.md", `---\n${draftFront()}\n---\ntexto\n`, withDrafts)?.draft === true, "con drafts:true el borrador no se construye"),
  ...need(ok().draft === false && post("title: Hola\ndate: 2026-03-01\ndraft: false").draft === false, "un post sin `draft` o con draft: false debe publicarse"),
  ...fails(() => post("title: Hola\ndate: 2026-03-01\ndraft: si"), /draft/, "draft con valor que no es true/false"),
  ...fails(() => parsePost("t.md", `---\n${draftFront().replace("title: Hola\n", "")}\n---\ntexto\n`, withDrafts), /title/, "un borrador incompleto debe fallar al previsualizarlo"),
];

const seriesFixture = (n, extra = "") => ({
  ...post(`title: Parte ${n}\ndate: 2026-03-0${n}\nseries: Taller de introducción${extra}`),
  slug: `parte-${n}`,
});

const seriesErrors = () => {
  const [p1, p2, p3] = [1, 2, 3].map((n) => seriesFixture(n));
  const group = groupSeries([p3, p1, p2]).get("taller-de-introduccion");
  const html2 = postPage(p2, SITE, group);
  const html1 = postPage(p1, SITE, group);
  const html3 = postPage(p3, SITE, group);
  const page = seriesPage(group, SITE);
  const order = (html) => ["parte-1", "parte-2", "parte-3"].map((s) => html.indexOf(`/blog/${s}/`));
  return [
    ...need(post("title: Hola\ndate: 2026-03-01\nseries: Taller de introducción").series?.slug === "taller-de-introduccion", "el slug de la serie no sale del título sin tildes"),
    ...need(post("title: Hola\ndate: 2026-03-01\nseries: ").series === null, "una serie vacía debe aceptarse como sin serie"),
    ...fails(() => post("title: Hola\ndate: 2026-03-01\nseries: !!!"), /series/, "serie sin letras ni números"),
    ...need(group.posts.map((p) => p.slug).join() === "parte-1,parte-2,parte-3", "la serie no se ordena por fecha, de la más vieja a la más nueva"),
    ...fails(() => groupSeries([p1, { ...p2, series: { title: "taller de introducción", slug: p2.series.slug } }]), /dos formas/, "dos títulos distintos para la misma serie"),
    ...need(html2.includes("parte 2 de 3"), "el post no dice su lugar en la serie"),
    ...need(/rel="prev" href="\/blog\/parte-1\/"/.test(html2) && /rel="next" href="\/blog\/parte-3\/"/.test(html2), "el post del medio no enlaza al anterior y al siguiente"),
    ...forbid(/rel="prev"/.test(html1), "la primera parte enlaza a un anterior"),
    ...forbid(/rel="next"/.test(html3), "la última parte enlaza a un siguiente"),
    ...need(html2.includes('href="/blog/series/taller-de-introduccion/"'), "el post no enlaza a la página de la serie"),
    ...need(page.includes("<h1>Taller de introducción</h1>") && order(page).every((i, k, a) => i > -1 && (k === 0 || i > a[k - 1])), "la página de la serie no lista las partes en orden"),
    ...need(indexPage([p3, p2, p1], SITE).includes('href="/blog/series/taller-de-introduccion/"'), "el índice no enlaza a la serie"),
    ...forbid(postPage(ok(), SITE).includes("rel=\"prev\"") || postPage(ok(), SITE).includes("Serie"), "un post sin serie muestra datos de serie"),
  ];
};

const PUBLISHED = (n) => `---\ntitle: Publicado ${n}\ndate: 2026-03-0${n}\nseries: Mi serie\n---\ntexto\n`;
const SECRET = "Secreto";
const files = {
  "uno.md": PUBLISHED(1),
  "dos.md": PUBLISHED(2),
  "secreto.md": `---\ntitle: ${SECRET}\ndate: 2026-03-03\nseries: Mi serie\ndraft: true\n---\ntexto\n`,
  "solo-borrador.md": `---\ntitle: Solo borrador\ndate: 2026-03-04\nseries: Serie fantasma\ndraft: true\n---\ntexto\n`,
};
// Unfinished: only the normal build may skip it; a preview must fail on it.
const UNFINISHED = { "a-medias.md": "---\ndraft: true\n---\n" };

// Runs the real build in a scratch directory and returns {path: contents}.
const buildSite = (args = [], extra = {}) => {
  const dir = mkdtempSync(join(tmpdir(), "blog-check-"));
  try {
    mkdirSync(join(dir, "posts"));
    writeFileSync(join(dir, "CNAME"), "example.test\n");
    const posts = args.includes("--drafts") ? { ...files, ...extra } : { ...files, ...UNFINISHED, ...extra };
    for (const [name, src] of Object.entries(posts)) writeFileSync(join(dir, "posts", name), src);
    try {
      execFileSync(process.execPath, [BUILD, ...args], { cwd: dir, stdio: "pipe" });
    } catch (error) {
      throw new Error(`el build ${args.join(" ")} falló: ${error.stderr}`);
    }
    const out = join(dir, "blog");
    return new Map(
      readdirSync(out, { recursive: true })
        .filter((f) => statSync(join(out, f)).isFile())
        .map((f) => [f, readFileSync(join(out, f), "utf8")]),
    );
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
};

// The <li> (from its attributes on) that links to /blog/<slug>/ in an index page.
const indexItem = (html, slug) => html.split("<li").find((chunk) => chunk.includes(`href="/blog/${slug}/"`)) ?? "";

const LISTINGS = ["feed.xml", "llms.txt", "series/mi-serie/index.html", "uno/index.html", "dos/index.html"];
const leaks = (site, label) =>
  LISTINGS.flatMap((f) => [
    ...need(site.has(f), `${label}: falta ${f}`),
    ...forbid(/secreto|solo-borrador|Solo borrador|fantasma/i.test(site.get(f) ?? ""), `${label}: ${f} menciona un borrador`),
  ]);

const draftBuildErrors = () => {
  const prod = buildSite();
  const preview = buildSite(["--drafts"]);
  const page = preview.get("secreto/index.html") ?? "";
  const index = preview.get("index.html") ?? "";
  return [
    ...leaks(prod, "build normal"),
    ...need(prod.has("index.html"), "build normal: falta index.html"),
    ...forbid(/secreto|solo-borrador|fantasma|Borrador/i.test(prod.get("index.html") ?? ""), "build normal: el índice menciona un borrador"),
    ...forbid([...prod.keys()].some((f) => /secreto|solo-borrador|fantasma|a-medias/.test(f)), "el build normal escribe una página de borrador"),
    ...leaks(preview, "build con --drafts"),
    ...["secreto", "solo-borrador"].flatMap((slug) => {
      const li = indexItem(index, slug);
      return need(li.startsWith(' class="es-borrador">') && li.includes("etiqueta-borrador"), `la vista previa no lista ${slug} en el índice con fondo y etiqueta de borrador`);
    }),
    ...forbid(["uno", "dos"].some((slug) => /es-borrador|etiqueta-borrador/.test(indexItem(index, slug))), "el índice de la vista previa marca un post publicado como borrador"),
    ...forbid(index.includes("/blog/series/serie-fantasma/"), "el índice de la vista previa enlaza la serie de un borrador, que no tiene página"),
    ...need(index.includes('name="robots" content="noindex"'), "el índice de la vista previa no lleva noindex"),
    ...need(page.includes('<meta name="robots" content="noindex" />'), "la vista previa de un borrador no lleva noindex"),
    ...need(page.includes("Borrador"), "la vista previa de un borrador no avisa que es un borrador"),
    ...forbid(preview.has("secreto/index.md"), "un borrador tiene copia index.md (la lista llms.txt)"),
    ...forbid(preview.has("series/serie-fantasma/index.html") || (preview.get("solo-borrador/index.html") ?? "").includes("/blog/series/"), "una serie solo de borradores tiene página o enlace"),
    ...forbid((preview.get("uno/index.html") ?? "").includes("parte 1 de 3"), "la serie cuenta los borradores"),
    ...need((preview.get("uno/index.html") ?? "").includes("parte 1 de 2"), "la serie publicada no cuenta solo los publicados"),
  ];
};

// A draft that reuses a published slug would overwrite its page in a preview.
const COLLISION = { "copia.md": "---\ntitle: Copia\ndate: 2026-03-05\nslug: uno\ndraft: true\n---\ntexto\n" };
const collisionErrors = () => [
  ...fails(() => buildSite(["--drafts"], COLLISION), /slug repetido: uno/, "un borrador con el slug de un post publicado"),
  ...need(buildSite([], COLLISION).has("uno/index.html"), "el build normal no publica el post cuando un borrador repite su slug"),
];

const strictMarkdownErrors = () => [
  ...fails(() => post("title: Hola\ndate: 2026-03-01", "# Otro h1"), /t\.md: .*usá ##/, "# en el cuerpo"),
  ...fails(() => post("title: Hola\ndate: 2026-03-01", `${FENCE}\nsin cerrar\n\ntexto`), /sin cerrar/, "bloque de código sin cerrar"),
  ...need(/<h2>Sección<\/h2>/.test(render("## Sección")), "## no da <h2>"),
  ...forbid(/<h1/.test(render("## Sección\n\ntexto")), "el cuerpo produce un <h1>"),
  ...need(render(`${FENCE}\na\n# b\n${FENCE}`).includes("<pre><code>a\n# b</code></pre>"), "un # dentro de un bloque de código cerrado no se respeta"),
];

const notasErrors = () => {
  const dos = render("Texto con nota[^1] y otra[^dos].\n\n[^dos]: La segunda.\n\n[^1]: La *primera* con [enlace](https://example.test).");
  const conCodigo = render("Código `[^x]` y una ref[^x].\n\n[^x]: Nota real.");
  const enFence = render(`${FENCE}\n[^x]: nota\n${FENCE}`);
  const repetida = render("Uno[^a] y otra vez[^a].\n\n[^a]: Nota única.");
  const entreProsa = render("primera línea\n[^nota]: texto\nsegunda línea[^nota]");
  return [
    ...need(/<sup class="fn-ref" id="fnref-1"><a href="#fn-1">1<\/a><\/sup>/.test(dos), "la referencia es un ancla nativa al pie (sin JS)"),
    ...need(dos.includes('<section class="footnotes" role="doc-endnotes">'), "las notas van a una sección al pie del post"),
    ...need(/<li id="fn-1" role="doc-footnote">La <em>primera<\/em>/.test(dos), "la nota se numera por orden de aparición (no el de las definiciones) y se renderiza como el cuerpo"),
    ...need(/<a class="fn-back" href="#fnref-1" aria-label="[^"]+">↩<\/a>/.test(dos), "cada nota enlaza de vuelta al texto (sin JS)"),
    ...need(conCodigo.includes("<code>[^x]</code>") && (conCodigo.match(/<sup class="fn-ref"/g) || []).length === 1, "una nota dentro de código en línea queda como texto; solo la ref viva se convierte"),
    ...need(enFence.includes("<pre><code>[^x]: nota</code></pre>") && !enFence.includes("<section"), "una definición dentro de un bloque de código no se interpreta"),
    ...need((repetida.match(/id="fnref-1"/g) || []).length === 1, "una nota citada dos veces produce un solo id"),
    ...need((repetida.match(/<sup class="fn-ref">/g) || []).length === 1, "la segunda referencia de la misma nota repite el número sin id propio"),
    ...need((repetida.match(/href="#fn-1"/g) || []).length === 2 && (repetida.match(/href="#fnref-1"/g) || []).length === 1, "las dos referencias apuntan a la nota y el vínculo de vuelta, a la primera referencia"),
    ...need(entreProsa.includes("<p>primera línea</p>") && entreProsa.includes("<p>segunda línea"), "una definición entre dos líneas de prosa corta el párrafo en vez de pegarlas"),
    ...fails(() => render("> [^a]: hola\n\n[^a]: real"), /dentro de una cita/, "definición dentro de una cita"),
    ...fails(() => render("Texto[^falta]\n"), /no está definida/, "referencia sin definición"),
    ...fails(() => render("Texto[^a]\n\n[^a]: nota\n\n[^b]: sobrante"), /nadie las referencia/, "definición que nadie referencia"),
    ...fails(() => render("Texto[^a]\n\n[^a]: una\n\n[^a]: dos"), /duplicada/, "definición duplicada"),
  ];
};

const matematicasErrors = () => {
  const inline = render("Euler escribió $e^{i\\pi} + 1 = 0$ y siguió.");
  const display = render("$$\\sum_{i=1}^{n} i$$");
  const precios = render("Salía $5 y pasó a $7.");
  const precio = render("costaba $5.");
  const enCodigo = render("escribí `$x$` en el post");
  const escapado = render("el plan costaba \\$5");
  const precioYMath = render("Salía $5 y $x$ hoy");
  const conMath = parsePost("t.md", "---\ntitle: F\ndate: 2026-03-01\n---\nCelda $x^2$\n");
  const buildConMath = () => buildSite([], { "math.md": "---\ntitle: F\ndate: 2026-03-05\n---\n$$x^2$$\n" });
  return [
    ...need(inline.includes('<span class="katex">') && !inline.includes("$"), "la fórmula $…$ se arma a KaTeX y el $ no queda en la página"),
    ...need(display.includes("katex-display"), "$$…$$ sale como fórmula en bloque"),
    ...need(!precios.includes("katex") && precios.includes("$5") && precios.includes("$7"), "los precios con $ no se confunden con fórmulas"),
    ...need(!precio.includes("katex") && precio.includes("$5"), "un $ solo queda como texto"),
    ...need(enCodigo.includes("<code>$x$</code>") && !enCodigo.includes("katex"), "una fórmula dentro de código en línea queda como texto"),
    ...need(escapado.includes("$5") && !escapado.includes("\\"), "\\$ da un $ literal"),
    ...need(precioYMath.includes("$5 y") && (precioYMath.match(/class="katex"/g) || []).length === 1 && !precioYMath.includes("x$"), "un precio seguido de una fórmula no se pega: el $ de cierre no acepta espacio antes"),
    ...fails(() => render("$\\esto{no}$"), /KaTeX parse error/, "latex inválido"),
    ...need(postPage(conMath, SITE).includes("/katex.css"), "el post con fórmulas enlaza katex.css"),
    ...forbid(postPage(ok(), SITE).includes("katex.css"), "un post sin fórmulas no carga katex.css"),
    ...need(buildConMath().has("katex.css"), "el build copia katex.css cuando hay fórmulas"),
    ...need(buildConMath().has("fonts/KaTeX_Main-Regular.woff2"), "el build copia las fuentes de KaTeX"),
    ...forbid([...buildSite().entries()].some(([f]) => /katex/i.test(f)), "sin fórmulas el build no copia nada de KaTeX"),
  ];
};

const llmsErrors = () => {
  const titled = { ...ok(), title: "Con ] corchete [x]" };
  const txt = llmsTxt([titled], SITE);
  return [
    ...need(txt.includes("[Con \\] corchete \\[x\\]](https://example.test/blog/t/index.md)"), "el título no escapa [ ] en el enlace de llms.txt"),
    ...need(txt.startsWith("# Blog"), "llms.txt no empieza con el H1"),
  ];
};

const feedErrors = () => {
  const item = { ...ok("\ndescription: a & b"), title: "Uno & dos" };
  const xml = rssFeed([item], SITE);
  return [
    ...need(xml.includes("<link>https://example.test/blog/t/</link>"), "el item no tiene el link absoluto"),
    ...need(xml.includes('<guid isPermaLink="true">https://example.test/blog/t/</guid>'), "el item no tiene guid permanente"),
    ...need(xml.includes("<pubDate>Sun, 01 Mar 2026 00:00:00 GMT</pubDate>"), "pubDate no está en RFC 822"),
    ...need(xml.includes("<title>Uno &amp; dos</title>"), "el título del feed no escapa &"),
    ...need(xml.includes("<description>a &amp; b</description>"), "la descripción del feed no escapa &"),
  ];
};

const boletinErrors = () => {
  // Sin group: el post del fixture no tiene serie, así seriesNav queda vacío.
  const postPublico = postPage(ok(), SITE);
  const indice = indexPage([ok()], SITE);
  return [postPublico, indice].flatMap((html) => [
    ...need(html.includes('action="/api/suscribirme"'), "el blog no ofrece el formulario del boletín (POST a /api/suscribirme)"),
    ...need(/<input type="email" name="correo" autocomplete="email" required>/.test(html), "el boletín no pide el correo"),
    ...need(html.includes('name="empresa" class="trampa"'), "el boletín no lleva el campo trampa contra robots"),
    ...need(html.includes("taller@saxa.xyz"), "el boletín no muestra el correo como texto de reserva"),
  ]).concat([
    ...forbid(/<script/i.test(postPublico), "el formulario del boletín agrega JS al blog"),
  ]);
};

export const blogChecks = {
  "blog-escape": escapeErrors,
  "blog-boletin": boletinErrors,
  "blog-front-matter": frontMatterErrors,
  "blog-markdown-estricto": strictMarkdownErrors,
  "blog-notas": notasErrors,
  "blog-matematicas": matematicasErrors,
  "blog-llms": llmsErrors,
  "blog-feed": feedErrors,
  "blog-borradores": () => [...draftErrors(), ...draftBuildErrors(), ...collisionErrors()],
  "blog-orden": orderErrors,
  "blog-series": seriesErrors,
};

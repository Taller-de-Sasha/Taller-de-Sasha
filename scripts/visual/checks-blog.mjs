/**
 * Purpose: acceptance checks for the blog build (scripts/blog/*).
 * Responsibilities: scenarios blog-escape, blog-front-matter,
 *   blog-markdown-estricto, blog-llms, blog-feed. Each calls the pure
 *   functions with an inline fixture and returns a list of errors.
 * Rationale: the build must fail loudly (naming the file) instead of
 *   publishing a broken page, and must never turn post text into live HTML.
 *   Plain function calls keep CI free of a browser, like the other checks.
 */

import { rssFeed } from "../blog/feed.mjs";
import { llmsTxt } from "../blog/llms.mjs";
import { render } from "../blog/markdown.mjs";
import { parsePost } from "../blog/post.mjs";
import { forbid, need } from "./util.mjs";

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
];

const strictMarkdownErrors = () => [
  ...fails(() => post("title: Hola\ndate: 2026-03-01", "# Otro h1"), /t\.md: .*usá ##/, "# en el cuerpo"),
  ...fails(() => post("title: Hola\ndate: 2026-03-01", `${FENCE}\nsin cerrar\n\ntexto`), /sin cerrar/, "bloque de código sin cerrar"),
  ...need(/<h2>Sección<\/h2>/.test(render("## Sección")), "## no da <h2>"),
  ...forbid(/<h1/.test(render("## Sección\n\ntexto")), "el cuerpo produce un <h1>"),
  ...need(render(`${FENCE}\na\n# b\n${FENCE}`).includes("<pre><code>a\n# b</code></pre>"), "un # dentro de un bloque de código cerrado no se respeta"),
];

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

export const blogChecks = {
  "blog-escape": escapeErrors,
  "blog-front-matter": frontMatterErrors,
  "blog-markdown-estricto": strictMarkdownErrors,
  "blog-llms": llmsErrors,
  "blog-feed": feedErrors,
};

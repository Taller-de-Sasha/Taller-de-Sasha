/**
 * Purpose: content and structure checks — hero, sections, metaphors, quote,
 *   mail links, anchors, mobile-safe quote.
 * Responsibilities: scenarios hero, estructura, ceramica, metodo,
 *   widget-texto, cita, correo, movil, anclas.
 * Rationale: facts about index.html / styles.css / data.ts expressed as
 *   small composable error lists (see util.mjs need/forbid).
 */

import { css, dataTs, html, section } from "./ctx.mjs";
import { CERAMICA, count, first, forbid, matches, need, norm, read } from "./util.mjs";

const FRASE = "Regla y Escuadra, no Serrucho y Martillo";
const WANT_IDS = ["metodo", "encuentro", "sobre-mi", "grupos", "preguntas", "contacto"];
const TOOLS = ["regla", "escuadra", "lápiz"];

const ctaErrors = (hero) => {
  const n = count(hero, /class="cta"/g);
  return forbid(n !== 1, `hay ${n} botones .cta primarios (debe ser 1)`);
};
const heroErrors = (hero) => [
  ...need(norm(hero).includes(FRASE), "falta la frase central"),
  ...["madera", "melamina"].flatMap((w) => need(norm(hero).toLowerCase().includes(w), `falta '${w}'`)),
  ...forbid(/cer[aá]mica|taza/i.test(norm(hero)), "el hero menciona cerámica/taza"),
  ...ctaErrors(hero),
];
const heroBlock = () => first(html, /<section[^>]*class="hero[\s\S]*?<\/section>/);

const sectionIds = () =>
  [...first(html, /<main[\s\S]*?<\/main>/).matchAll(/<section[^>]*\bid="([^"]+)"/g)].map((m) => m[1]);
const PRESENT = [
  [() => /id="dialogo"/.test(html), "falta #dialogo"],
  [() => /<noscript>/.test(html), "falta <noscript>"],
  [() => /<script type="module" src="\.\/dist\/main\.js">/.test(html), "falta el <script> del widget"],
  [() => /id="precio"/.test(section("grupos")), "#precio no está dentro de #grupos"],
];
const navErrors = () =>
  ["metodo", "encuentro", "grupos", "preguntas", "contacto"].flatMap((id) =>
    need(first(html, /<nav[\s\S]*?<\/nav>/).includes(`#${id}`), `el nav no enlaza #${id}`));

const cards = () => matches(section("metodo"), /<article class="card"[\s\S]*?<\/article>/g);
const heads = () => cards().map((c) => norm(first(c, /<h3[\s\S]*?<\/h3>/)).toLowerCase());

const citaBlock = () => first(html, /<blockquote[\s\S]*?<\/blockquote>\s*<section[^>]*id="contacto"/);
const YT = /<a [^>]*href="https:\/\/www\.youtube\.com\/watch\?v=DC-OdcjzED0"/;
const citaErrors = (b) => [
  ...need(norm(b).includes(norm(read("scripts/cita-oyola.txt"))), "el texto de la cita no es íntegro"),
  ...need(YT.test(b), "falta el enlace de atribución"),
  ...need(/Oyola/.test(b), "falta la atribución a Leo Oyola"),
];

const mailtos = () => matches(section("grupos"), /href="mailto:taller@saxa\.xyz\?subject=[^"]+"/g);
const quoteCss = () => matches(css, /blockquote[^{]*\{[^}]*\}/g).join(" ");

export const contentChecks = {
  hero: () => (heroBlock() ? heroErrors(heroBlock()) : ["no hay hero"]),
  estructura: () => [
    ...forbid(sectionIds().join(",") !== WANT_IDS.join(","), `ids [${sectionIds()}] != [${WANT_IDS}]`),
    ...PRESENT.flatMap(([ok, msg]) => need(ok(), msg)),
    ...navErrors(),
  ],
  ceramica: () => [
    ...forbid(CERAMICA.test(norm(html.replace(section("grupos"), ""))), "cerámica/taza fuera de #grupos"),
    ...need(CERAMICA.test(norm(section("grupos"))), "#grupos no usa la imagen de la cerámica"),
  ],
  metodo: () => [
    ...forbid(cards().length !== 3, `#metodo tiene ${cards().length} tarjetas (deben ser 3)`),
    ...TOOLS.flatMap((w) => need(heads().some((h) => h.includes(w)), `falta tarjeta '${w}'`)),
  ],
  "widget-texto": () => [
    ...TOOLS.flatMap((w) => need(dataTs.toLowerCase().includes(w), `data.ts no menciona '${w}'`)),
    ...forbid(CERAMICA.test(dataTs), "data.ts menciona cerámica/taza"),
  ],
  cita: () => (citaBlock() ? citaErrors(citaBlock()) : ["no hay <blockquote> inmediatamente antes de #contacto"]),
  correo: () => [
    ...forbid(/hola@tallerdesasha\.com/.test(html), "queda hola@tallerdesasha.com"),
    ...need(norm(html).includes("taller@saxa.xyz"), "taller@saxa.xyz no aparece como texto"),
    ...forbid(mailtos().length < 3, `#grupos tiene ${mailtos().length} mailto con asunto (deben ser >= 3)`),
    ...mailtos().flatMap((l) => forbid(/ |á|é|í|ó|ú|ñ/.test(l), `mailto sin codificar: ${l.slice(0, 60)}`)),
    ...need(/href="mailto:taller@saxa\.xyz[^"]*"/.test(section("contacto")), "#contacto sin mailto a taller@saxa.xyz"),
  ],
  movil: () => [
    ...need(/overflow-wrap:\s*(anywhere|break-word)/.test(quoteCss()), "blockquote sin overflow-wrap"),
    ...need(/max-width:/.test(quoteCss()), "blockquote sin max-width"),
  ],
  anclas: () => [
    ...need(/scroll-margin-top:/.test(css), "sin scroll-margin-top"),
    ...need(/prefers-reduced-motion:\s*no-preference[\s\S]*?scroll-behavior:\s*smooth/.test(css),
      "scroll-behavior: smooth no está acotado a prefers-reduced-motion: no-preference"),
  ],
};

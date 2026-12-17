/**
 * Purpose: content and structure checks — hero, sections, metaphors,
 *   mail links, anchors.
 * Responsibilities: scenarios hero, estructura, ceramica, metodo,
 *   correo, anclas.
 * Rationale: facts about index.html / styles.css expressed as
 *   small composable error lists (see util.mjs need/forbid).
 */

import { css, html, section } from "./ctx.mjs";
import { CERAMICA, count, first, forbid, matches, need, norm } from "./util.mjs";

const TITULO = "Taller de oficio con IA";
const FRASE = "Cambió el material. El oficio sigue.";
const PROBLEMA = "rehacer lo que hizo mal";
const WANT_IDS = ["metodo", "encuentro", "sobre-mi", "grupos", "programan", "preguntas", "contacto", "empresas"];
const TOOLS = ["regla", "escuadra", "lápiz"];
const EJEMPLOS = ["planilla", "prompt", "script"];
const NO_PROGRAMAR = /no hace falta (saber )?programar/i;
const CREDENCIAL = ["Universidad de Buenos Aires", "10 años", "sistemas financieros y científicos de I+D"];

const ctaErrors = (hero) => {
  const n = count(hero, /class="cta"/g);
  return forbid(n !== 1, `hay ${n} botones .cta primarios (debe ser 1)`);
};
const heroErrors = (hero) => [
  ...need(norm(hero).includes(TITULO), "falta el título"),
  ...need(norm(hero).includes(FRASE), "falta la frase central"),
  ...need(norm(hero).includes(PROBLEMA), "el hero no nombra el problema del visitante"),
  ...EJEMPLOS.flatMap((w) => need(norm(hero).toLowerCase().includes(w), `el hero no ejemplifica con '${w}'`)),
  ...need(
    NO_PROGRAMAR.test(norm(first(hero, /<p class="sello-hero"[\s\S]*?<\/p>/))),
    "el sello del hero no dice que no hace falta programar",
  ),
  ...CREDENCIAL.flatMap((w) => need(norm(first(hero, /<p class="coordina"[\s\S]*?<\/p>/)).includes(w), `la credencial del hero no dice '${w}'`)),
  ...forbid(/cer[aá]mica|taza/i.test(norm(hero)), "el hero menciona cerámica/taza"),
  ...["#grupos", "#programan"].flatMap((a) =>
    need(first(hero, /<p class="audiencia"[\s\S]*?<\/p>/).includes(`href="${a}"`), `el selector de audiencia del hero no enlaza ${a}`)),
  ...ctaErrors(hero),
];
const heroBlock = () => first(html, /<section[^>]*class="hero[\s\S]*?<\/section>/);

const sectionIds = () =>
  [...first(html, /<main[\s\S]*?<\/main>/).matchAll(/<section[^>]*\bid="([^"]+)"/g)].map((m) => m[1]);
const PRESENT = [
  [() => /id="precio"/.test(section("grupos")), "#precio no está dentro de #grupos"],
  [() => /id="clinica"/.test(section("grupos")), "#clinica no está dentro de #grupos"],
  [() => /id="programan"/.test(html), "falta la sección #programan"],
  [() => !/<script/i.test(html), "la página carga JavaScript (<script>)"],
];
const navErrors = () =>
  ["metodo", "encuentro", "grupos", "programan", "preguntas", "contacto"].flatMap((id) =>
    need(first(html, /<nav[\s\S]*?<\/nav>/).includes(`#${id}`), `el nav no enlaza #${id}`));

const cards = () => matches(section("metodo"), /<article class="card"[\s\S]*?<\/article>/g);
const heads = () => cards().map((c) => norm(first(c, /<h3[\s\S]*?<\/h3>/)).toLowerCase());

const faqItems = () => matches(section("preguntas"), /<details[\s\S]*?<\/details>/g);
const openItems = () => count(section("preguntas"), /<details[^>]*\sopen/g);

const mailtos = () =>
  matches(section("grupos") + section("programan"), /href="mailto:taller@saxa\.xyz\?subject=[^"]+"/g);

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
  correo: () => [
    ...forbid(/hola@tallerdesasha\.com/.test(html), "queda hola@tallerdesasha.com"),
    ...need(norm(html).includes("taller@saxa.xyz"), "taller@saxa.xyz no aparece como texto"),
    ...forbid(mailtos().length < 3, `#grupos y #programan tienen ${mailtos().length} mailto con asunto (deben ser >= 3)`),
    ...mailtos().flatMap((l) => forbid(/ |á|é|í|ó|ú|ñ/.test(l), `mailto sin codificar: ${l.slice(0, 60)}`)),
    ...need(/href="mailto:taller@saxa\.xyz[^"]*"/.test(section("contacto")), "#contacto sin mailto a taller@saxa.xyz"),
  ],
  "faq-desplegable": () => [
    ...forbid(/<dl/.test(section("preguntas")), "el FAQ sigue siendo una lista <dl> plana"),
    ...forbid(faqItems().length < 8, `el FAQ tiene ${faqItems().length} <details> (deben ser >= 8)`),
    ...forbid(openItems() !== 1, `hay ${openItems()} preguntas abiertas (debe ser 1)`),
    ...need(/^<details[^>]*\sopen[\s\S]*?saber programar/.test(faqItems()[0] ?? ""), "la primera pregunta abierta no es '¿Tengo que saber programar?'"),
  ],
  sellos: () =>
    forbid(count(html, /<span class="sello"[^>]*>\d{2} \/ 08<\/span>/g) !== 8, "los sellos de sección no son 'NN / 08'"),
  anclas: () => [
    ...need(/scroll-margin-top:/.test(css), "sin scroll-margin-top"),
    ...need(/prefers-reduced-motion:\s*no-preference[\s\S]*?scroll-behavior:\s*smooth/.test(css),
      "scroll-behavior: smooth no está acotado a prefers-reduced-motion: no-preference"),
  ],
};

/**
 * Purpose: content and structure checks — hero, sections, metaphors,
 *   mail links, anchors.
 * Responsibilities: scenarios hero, hero-movil, estructura, menu, saltar,
 *   planes, sin-ceramica, metodo, correo, anclas.
 * Rationale: facts about index.html / styles.css expressed as
 *   small composable error lists (see util.mjs need/forbid).
 */

import { css, html, section } from "./ctx.mjs";
import { CERAMICA, count, first, forbid, matches, need, norm } from "./util.mjs";

const TITULO = "Taller de oficio con HIA";
const FRASE = "Cambió el material. El oficio sigue.";
const PROBLEMA = "rehacer lo que salió mal";
const WANT_IDS = ["metodo", "encuentro", "sobre-mi", "grupos", "preguntas", "contacto", "empresas"];
const WANT_NAV = ["#grupos", "#preguntas", "#contacto"];
const TOOLS = ["regla", "escuadra", "lápiz"];
const EJEMPLOS = ["planilla", "prompt", "script"];
const NO_PROGRAMAR = /no hace falta (saber )?programar/i;
const PLANES = ["1 mes", "$200.000", "Plan de 3 meses", "12 encuentros", "$500.000", "$100.000", "14 semanas"];
const HERO_CTA = /<a class="cta" href="#contacto"/;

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
  ...forbid(/cer[aá]mica|taza/i.test(norm(hero)), "el hero menciona cerámica/taza"),
  ...need(HERO_CTA.test(hero), "el botón del hero no lleva a #contacto"),
  ...forbid(count(hero, /<a /g) !== 1, `el hero ofrece ${count(hero, /<a /g)} enlaces (debe ser solo el botón)`),
  ...forbid(/Universidad de Buenos Aires|consultor[ií]a|urgencia/.test(norm(hero)), "el hero repite la bio o la aclaración de consultoría"),
  ...ctaErrors(hero),
];
const heroBlock = () => first(html, /<section[^>]*class="hero[\s\S]*?<\/section>/);
const HERO_PALABRAS = 115;
const heroWords = () =>
  heroBlock().replace(/<!--[\s\S]*?-->/g, "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").split(/\s+/).filter(Boolean).length;

const formularios = () =>
  matches(section("contacto"), /<div id="anotarme-[^"]+" class="formulario"[^>]*popover[^>]*>[\s\S]*?<\/form>\s*<\/div>/g);
const sinDiferencias = (f) =>
  f.replace(/\s+/g, " ").replace(/(anotarme|titulo)-[\w-]+/g, "ID").replace(/action="[^"]*"/, "")
    .replace(/<h3[^>]*>.*?<\/h3>/, "").replace(/<input type="hidden"[^>]*>/, "");
const formularioErrors = (f) => [
  ...need(/role="dialog" aria-labelledby="titulo-[\w-]+"/.test(f), "un formulario no es un diálogo con nombre (role + aria-labelledby)"),
  ...need(f.replace(/action="[^"]*"/, "").includes("taller@saxa.xyz"), "un formulario no muestra la dirección para quien no puede abrir el correo"),
  ...need(/<input type="radio"[^>]*autofocus/.test(f), "al abrir un formulario, el foco no va al primer radio"),
  ...need(/<input type="email" name="correo" autocomplete="email" required>/.test(f), "un formulario no pide el correo de quien se anota"),
  ...need(/<input type="text" name="empresa" class="trampa"/.test(f), "un formulario no lleva el campo trampa contra robots"),
];
const formulariosErrors = () => [
  ...forbid(formularios().length !== 2, "#contacto no tiene los dos formularios (popover)"),
  ...forbid(new Set(formularios().map(sinDiferencias)).size > 1, "los dos formularios difieren en algo más que plan, título y asunto"),
  ...formularios().flatMap(formularioErrors),
];

const sectionIds = () =>
  [...first(html, /<main[\s\S]*?<\/main>/).matchAll(/<section[^>]*\bid="([^"]+)"/g)].map((m) => m[1]);
const PRESENT = [
  [() => /<div class="clinica">\s*<h3 id="clinica">/.test(section("grupos")), "la Clínica de Obra no está en #grupos (#clinica)"],
  [() => !/clinica|Clínica/.test(section("preguntas")), "la Clínica de Obra está en el FAQ: se describe en #grupos y se pide en #contacto"],
  [() => /<article class="slot slot-wide">\s*<h3>Clínica de Obra · 1:1<\/h3>\s*<p class="plan-precio">\$65\.000<\/p>[\s\S]*?<a class="cta" href="mailto:taller@saxa\.xyz/.test(section("contacto")), "#contacto no tiene la tarjeta de la Clínica de Obra ($65.000, con enlace de correo)"],
  [() => !/\$\d/.test(section("grupos")), "#grupos muestra precios: viven solo en #contacto"],
  [() => !/mailto:|<form|<button/.test(section("grupos")), "#grupos tiene acciones: solo informa, se actúa en #contacto"],
  [() => !/id="precio"/.test(html), "queda una sección o ancla #precio aparte"],
  [() => !/id="programan"/.test(html), "queda la sección aparte #programan"],
  [() => count(section("grupos"), /<article class="slot[ "]/g) === 3, "#grupos no tiene las tres tarjetas juntas"],
  [() => norm(section("grupos")).includes("Para quienes programan todos los días"), "#grupos no etiqueta el grupo de quienes programan"],
  [() => !/<script/i.test(html), "la página carga JavaScript (<script>)"],
];
const navHrefs = () => matches(first(html, /<nav[\s\S]*?<\/nav>/), /href="([^"]+)"/g);
const navErrors = () => [
  ...forbid(navHrefs().join(",") !== WANT_NAV.map((a) => `href="${a}"`).join(","), `el nav enlaza [${navHrefs()}] y debe enlazar ${WANT_NAV}`),
  ...need(/Grupos\s+Preguntas\s+Precio y anotarme/.test(norm(first(html, /<nav[\s\S]*?<\/nav>/))), "el nav no dice 'Grupos, Preguntas, Precio y anotarme' en ese orden"),
];

const cards = () => matches(section("metodo"), /<article class="card"[\s\S]*?<\/article>/g);
const heads = () => cards().map((c) => norm(first(c, /<h3[\s\S]*?<\/h3>/)).toLowerCase());

const faqItems = () => matches(section("preguntas"), /<details[\s\S]*?<\/details>/g);
const openItems = () => count(section("preguntas"), /<details[^>]*\sopen/g);

export const contentChecks = {
  hero: () => (heroBlock() ? heroErrors(heroBlock()) : ["no hay hero"]),
  estructura: () => [
    ...forbid(sectionIds().join(",") !== WANT_IDS.join(","), `ids [${sectionIds()}] != [${WANT_IDS}]`),
    ...PRESENT.flatMap(([ok, msg]) => need(ok(), msg)),
  ],
  menu: () => navErrors(),
  "hero-movil": () => forbid(heroWords() > HERO_PALABRAS, `el hero tiene ${heroWords()} palabras (máx. ${HERO_PALABRAS}): el botón no entra en la primera pantalla de 360×740`),
  saltar: () => [
    ...need(/<body>\s*<a class="saltar" href="#contenido">Saltar al contenido<\/a>\s*<header/.test(html), "el primer elemento del <body> no es el enlace 'Saltar al contenido'"),
    ...need(/<main id="contenido">/.test(html), "<main> no tiene id=\"contenido\""),
    ...need(/\.saltar:focus\s*\{/.test(css), "el enlace de salto no se muestra al recibir el foco"),
  ],
  planes: () => [
    ...forbid(count(section("contacto"), /<article class="slot"/g) !== 2, "#contacto no tiene dos tarjetas de plan"),
    ...forbid(count(section("contacto"), /<button class="cta" type="button" popovertarget="/g) !== 2, "cada tarjeta de plan debe tener su botón que abre el formulario"),
    ...formulariosErrors(),
    ...forbid(count(section("contacto"), /<input type="hidden" name="plan"/g) !== 2, "cada formulario debe llevar su plan"),
    ...forbid(count(section("contacto"), /<input type="radio" name="grupo"/g) !== 6, "cada formulario debe ofrecer los tres grupos"),
    ...forbid(count(section("contacto"), /<form[^>]*action="\/api\/anotarme"/g) !== 2, "cada formulario debe enviar por POST a /api/anotarme"),
    ...PLANES.flatMap((p) => need(norm(section("contacto")).includes(p), `#contacto no muestra '${p}'`)),
  ],
  "sin-ceramica": () => forbid(CERAMICA.test(norm(html)), "la página menciona cerámica/taza: queda una sola metáfora, la carpintería"),
  metodo: () => [
    ...forbid(cards().length !== 3, `#metodo tiene ${cards().length} tarjetas (deben ser 3)`),
    ...TOOLS.flatMap((w) => need(heads().some((h) => h.includes(w)), `falta tarjeta '${w}'`)),
  ],
  correo: () => [
    ...forbid(/hola@tallerdesasha\.com/.test(html), "queda hola@tallerdesasha.com"),
    ...need(norm(html).includes("taller@saxa.xyz"), "taller@saxa.xyz no aparece como texto"),
    ...need(norm(section("contacto")).includes("taller@saxa.xyz"), "#contacto no muestra el correo como texto"),
    ...need(/<form[^>]*action="\/api\/anotarme" method="post">/.test(section("contacto")), "#contacto sin formulario que envíe por POST a /api/anotarme"),
    ...forbid(/mailto:/.test(section("grupos")), "#grupos tiene enlaces mailto: solo se anota desde #contacto"),
  ],
  "faq-desplegable": () => [
    ...forbid(/<dl/.test(section("preguntas")), "el FAQ sigue siendo una lista <dl> plana"),
    ...forbid(faqItems().length < 8, `el FAQ tiene ${faqItems().length} <details> (deben ser >= 8)`),
    ...forbid(openItems() !== 1, `hay ${openItems()} preguntas abiertas (debe ser 1)`),
    ...need(/^<details[^>]*\sopen[\s\S]*?saber programar/.test(faqItems()[0] ?? ""), "la primera pregunta abierta no es '¿Tengo que saber programar?'"),
  ],
  anclas: () => [
    ...need(/scroll-margin-top:/.test(css), "sin scroll-margin-top"),
    ...need(/prefers-reduced-motion:\s*no-preference[\s\S]*?scroll-behavior:\s*smooth/.test(css),
      "scroll-behavior: smooth no está acotado a prefers-reduced-motion: no-preference"),
  ],
};

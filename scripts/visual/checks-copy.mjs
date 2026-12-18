/**
 * Purpose: copy and <head> checks — what a visitor must read without
 *   scrolling, one name per action, no duplicated rules, a date that cannot
 *   go stale unnoticed.
 * Responsibilities: scenarios hero-datos, anotarme, pie, precio, faq,
 *   enlaces, filtro, charla, encuentro, head, vencimiento.
 * Rationale: the copy is the product of a static site; these facts keep it
 *   simple (price and dates in few places) and fail loudly when it expires.
 */

import { html, section } from "./ctx.mjs";
import { count, first, forbid, group, need, norm } from "./util.mjs";

const HERO_FACTS = [
  "Lun 19 hs",
  "Mié 10 hs",
  "Mié 19 hs (para quienes programan)",
  "11 de enero",
  "$200.000",
  "Inscripción hasta el 6 de enero",
  "taller@saxa.xyz",
];
const OG = ["og:title", "og:description", "og:type"];
const MAX_DESCRIPTION = 155;

const heroText = () => norm(first(html, /<section[^>]*class="hero[\s\S]*?<\/section>/));
const head = () => first(html, /<head>[\s\S]*?<\/head>/);
const footer = () => first(html, /<footer[\s\S]*?<\/footer>/);
const meta = (name) =>
  group(head(), new RegExp(`<meta\\s+(?:name|property)="${name}"\\s+content="([^"]*)"`));
const CHARLA = /mailto:taller@saxa\.xyz\?subject=Quiero%20una%20charla%20de%2015%20min/;
const senaDate = () => group(html, /<time datetime="(\d{4}-\d{2}-\d{2})"/);
const expired = () => new Date() > new Date(`${senaDate()}T23:59:59-03:00`);

export const copyChecks = {
  "hero-datos": () => HERO_FACTS.flatMap((f) => need(heroText().includes(f), `el hero no muestra '${f}'`)),
  anotarme: () =>
    need(/Anotarme/.test(norm(first(section("contacto"), /<h2[\s\S]*?<\/h2>/))), "el h2 de #contacto no dice 'Anotarme'"),
  pie: () => [
    ...need(/mailto:taller@saxa\.xyz/.test(footer()), "el pie no tiene el correo"),
    ...forbid(/href="#empresas"/.test(footer()), "el pie repite el enlace a #empresas"),
    ...forbid(/HTML y CSS/.test(footer()), "el pie dice 'HTML y CSS'"),
  ],
  precio: () => [
    ...need(senaDate() !== "", "la fecha límite para anotarse no está en <time datetime>"),
    ...need(/<ul class="condiciones"/.test(section("precio")), "las condiciones de pago no son una lista en #precio"),
  ],
  faq: () => [
    ...need(/href="#precio"/.test(section("preguntas")), "el FAQ no remite a #precio"),
    ...forbid(count(norm(html), /no llega a 3 personas/g) !== 1, "la regla de las 3 personas no está exactamente una vez"),
  ],
  enlaces: () => [
    ...forbid(
      count(section("grupos"), /class="sr-only"/g) < 3,
      "los enlaces por grupo no dicen a qué grupo anotan",
    ),
    ...need(norm(section("grupos")).includes("taller@saxa.xyz"), "#grupos no muestra el correo como texto"),
    ...need(norm(section("grupos")).includes("UTC-3"), "#grupos no aclara UTC-3"),
  ],
  filtro: () => [
    ...need(/consultor[ií]a/.test(norm(section("empresas"))) && /urgencia/.test(norm(section("empresas"))), "#empresas no dice que es aparte del taller ni que no resuelve urgencias"),
    ...need(/href="#empresas"/.test(section("preguntas")), "el FAQ no enlaza #empresas"),
    ...need(norm(section("preguntas")).includes("¿Cómo sé si es para mí?"), "el FAQ no tiene '¿Cómo sé si es para mí?'"),
    ...forbid(norm(section("preguntas")).includes("¿Para quién no es?"), "el FAQ repite '¿Para quién no es?' (va dentro de '¿Cómo sé si es para mí?')"),
  ],
  charla: () =>
    ["contacto", "preguntas"].flatMap((id) => need(CHARLA.test(section(id)), `#${id} no ofrece la charla de 15 min`)),
  encuentro: () => [
    ...need(norm(section("encuentro")).includes("un prompt"), "#encuentro no ejemplifica qué es una obra"),
    ...need(norm(section("encuentro")).includes("optativa"), "la consigna no es optativa"),
    ...need(norm(section("metodo")).includes("si medís mal"), "el epígrafe de la melamina no explica por qué medir"),
  ],
  head: () => [
    ...need(/<link rel="canonical" href="https:\/\/taller\.saxa\.xyz\/"/.test(head()), "falta canonical"),
    ...OG.flatMap((n) => need(meta(n) !== "", `falta ${n}`)),
    ...forbid(meta("description").length > MAX_DESCRIPTION, `la description supera ${MAX_DESCRIPTION} caracteres`),
    ...need(/<link rel="icon"/.test(head()), "falta <link rel=icon> (evita el 404 de favicon.ico)"),
  ],
  vencimiento: () => forbid(expired(), `la fecha límite para anotarse venció el ${senaDate()}: refrescar fechas y precio en #precio y #contacto (ticket 4jl)`),
};

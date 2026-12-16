#!/usr/bin/env node
// Purpose: executable acceptance checks for the "identidad-visual-taller"
//   OpenSpec change (specs identidad-visual and voz-y-metaforas).
// Responsibilities: read index.html, styles.css, img/*.svg, fonts/,
//   src/dialogo/*.ts, the Pages workflow and the vendored color ramp
//   (scripts/ramp.json), and report which scenarios pass or fail.
//   `--only a,b` runs a subset (scenario ids below); exit code != 0 if any
//   selected check fails.
// Rationale: the site is static HTML/CSS, so plain string/regex checks are
//   enough and keep CI free of a browser. Visual-only scenarios (widget
//   click-through, 360px layout) stay manual (see tasks.md 5.2).

import { existsSync, readFileSync, readdirSync } from "node:fs";

const read = (p) => (existsSync(p) ? readFileSync(p, "utf8") : "");
const html = read("index.html");
const css = read("styles.css");
const wf = read(".github/workflows/deploy-pages.yml");
const dataTs = read("src/dialogo/data.ts");
const viewTs = read("src/dialogo/view.ts");
const ramp = JSON.parse(read("scripts/ramp.json"));
const svgFiles = existsSync("img")
  ? readdirSync("img").filter((f) => f.endsWith(".svg"))
  : [];

const norm = (s) =>
  s
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
const section = (id) => {
  const m = html.match(new RegExp(`<section[^>]*id="${id}"[\\s\\S]*?</section>`));
  return m ? m[0] : "";
};

// --- color helpers -------------------------------------------------------
const lum = (hex) => {
  const h = hex.replace("#", "");
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  const f = (c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};
const contrast = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};
const expand = (h) =>
  h.length === 4 ? "#" + [...h.slice(1)].map((c) => c + c).join("") : h;
const hexes = (text) => [...text.matchAll(/#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b/g)].map((m) => expand(m[0]));
const isGray = (h) => h.slice(1, 3).toLowerCase() === h.slice(3, 5).toLowerCase() && h.slice(3, 5).toLowerCase() === h.slice(5, 7).toLowerCase();

// Variable blocks in styles.css: light = :root, dark = inside the media query.
const darkBlock = (css.match(/@media\s*\(prefers-color-scheme:\s*dark\)\s*\{[\s\S]*?\}\s*\}/) || [""])[0];
const lightBlock = (css.replace(darkBlock, "").match(/:root\s*\{[\s\S]*?\}/) || [""])[0];
const cssVar = (block, name) => {
  const m = block.match(new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{3,6})`));
  return m ? expand(m[1]).toUpperCase() : null;
};

const levels = ["ink", "strong", "fg", "muted", "faint"];
const MIN = { ink: 10, strong: 10, fg: 7, muted: 4.5, faint: 3 };

// --- checks: id -> () => string[] (empty = pass) --------------------------
const checks = {
  paleta() {
    const errs = [];
    const all = [...hexes(css), ...svgFiles.flatMap((f) => hexes(read(`img/${f}`)))];
    for (const h of all) if (!isGray(h)) errs.push(`color no acromático ${h}`);
    for (const bad of ["#c2541e", "#f9f8f5"])
      if ((css + html).toLowerCase().includes(bad)) errs.push(`aparece ${bad}`);
    for (const m of css.matchAll(/rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/g))
      if (!(m[1] === m[2] && m[2] === m[3])) errs.push(`rgb() no acromático ${m[0]}`);
    for (const m of viewTs.matchAll(/:\s*Color\s*=\s*\[([^\]]+)\]/g)) {
      const [r, g, b] = m[1].split(",").map((s) => s.trim());
      if (!(r === g && g === b)) errs.push(`widget view.ts color no gris [${m[1]}]`);
    }
    return errs;
  },
  "modo-claro"() {
    const errs = [];
    const want = ramp.variants.light;
    if (cssVar(lightBlock, "bg") !== want.bg.hex.toUpperCase()) errs.push(`--bg claro != ${want.bg.hex}`);
    if (cssVar(lightBlock, "ink") !== want.ink.hex.toUpperCase()) errs.push(`--ink claro != ${want.ink.hex}`);
    return errs;
  },
  "modo-oscuro"() {
    const errs = [];
    const want = ramp.variants.dark;
    if (!darkBlock) return ["falta @media (prefers-color-scheme: dark)"];
    if (cssVar(darkBlock, "bg") !== want.bg.hex.toUpperCase()) errs.push(`--bg oscuro != ${want.bg.hex}`);
    if (cssVar(darkBlock, "ink") !== want.ink.hex.toUpperCase()) errs.push(`--ink oscuro != ${want.ink.hex}`);
    return errs;
  },
  contraste() {
    const errs = [];
    for (const [mode, block] of [["claro", lightBlock], ["oscuro", darkBlock]]) {
      const v = ramp.variants[mode === "claro" ? "light" : "dark"];
      const bg = cssVar(block, "bg");
      if (!bg) { errs.push(`sin --bg en modo ${mode}`); continue; }
      for (const l of levels) {
        const c = cssVar(block, l);
        if (!c) { errs.push(`sin --${l} en modo ${mode}`); continue; }
        if (c !== v[l].hex.toUpperCase()) errs.push(`--${l} ${mode} ${c} != ramp ${v[l].hex}`);
        const r = contrast(c, bg);
        if (r < MIN[l]) errs.push(`--${l} ${mode}: contraste ${r.toFixed(2)} < ${MIN[l]}`);
      }
    }
    if (/color:\s*var\(--faint\)/.test(css.replace(/\/\*[\s\S]*?\*\//g, "")) && /body[^{]*\{[^}]*color:\s*var\(--faint\)/.test(css))
      errs.push("el texto de lectura usa --faint");
    return errs;
  },
  fuentes() {
    const errs = [];
    const faces = css.match(/@font-face\s*\{[\s\S]*?\}/g) || [];
    if (faces.length === 0) errs.push("sin @font-face");
    for (const f of faces) {
      const u = f.match(/url\(["']?([^)"']+)["']?\)/);
      if (!u) errs.push("@font-face sin url");
      else if (/^https?:/.test(u[1])) errs.push(`fuente externa ${u[1]}`);
      else if (!existsSync(u[1].replace(/^\.\//, ""))) errs.push(`no existe ${u[1]}`);
      if (!/font-display:\s*swap/.test(f)) errs.push("@font-face sin font-display: swap");
    }
    if (!existsSync("fonts/LICENSE-OFL.txt")) errs.push("falta fonts/LICENSE-OFL.txt");
    return errs;
  },
  raster() {
    const errs = [];
    for (const [n, t] of [["index.html", html], ["styles.css", css]])
      if (/\.(jpe?g|png|webp|gif)\b/i.test(t)) errs.push(`${n} referencia una imagen raster`);
    return errs;
  },
  svg() {
    const errs = [];
    const need = ["regla", "veta", "melamina", "escuadra", "serrucho", "lapiz"];
    for (const n of need) if (!svgFiles.includes(`${n}.svg`)) errs.push(`falta img/${n}.svg`);
    for (const f of svgFiles) {
      const t = read(`img/${f}`);
      if (!/aria-hidden="true"/.test(t)) errs.push(`${f} sin aria-hidden`);
      for (const m of t.matchAll(/\b(?:fill|stroke)="([^"]+)"/g))
        if (!/^(none|currentColor|var\(--[a-z-]+\))$/.test(m[1])) errs.push(`${f} color fijo ${m[1]}`);
    }
    return errs;
  },
  workflow() {
    const stage = (wf.match(/Stage site[\s\S]*?(?=\n\s*- (?:uses|name|id))/) || [""])[0];
    return ["fonts", "img"].filter((d) => !new RegExp(`cp\\s+-r\\s+${d}\\b`).test(stage)).map((d) => `Stage site no copia ${d}`);
  },
  hero() {
    const m = html.match(/<section[^>]*class="hero[\s\S]*?<\/section>/);
    if (!m) return ["no hay hero"];
    const t = norm(m[0]);
    const errs = [];
    if (!t.includes("Regla y Escuadra, no Serrucho y Martillo")) errs.push("falta la frase central");
    for (const w of ["madera", "melamina"]) if (!t.toLowerCase().includes(w)) errs.push(`falta '${w}'`);
    if (/cer[aá]mica|taza/i.test(t)) errs.push("el hero menciona cerámica/taza");
    const ctas = (m[0].match(/class="cta"/g) || []).length;
    if (ctas !== 1) errs.push(`hay ${ctas} botones .cta primarios (debe ser 1)`);
    return errs;
  },
  estructura() {
    const errs = [];
    const main = (html.match(/<main[\s\S]*?<\/main>/) || [""])[0];
    const ids = [...main.matchAll(/<section[^>]*\bid="([^"]+)"/g)].map((m) => m[1]);
    const want = ["metodo", "encuentro", "sobre-mi", "grupos", "preguntas", "contacto"];
    if (ids.join(",") !== want.join(",")) errs.push(`ids [${ids}] != [${want}]`);
    if (!/id="precio"/.test(section("grupos"))) errs.push("#precio no está dentro de #grupos");
    if (!/id="dialogo"/.test(html)) errs.push("falta #dialogo");
    if (!/<noscript>/.test(html)) errs.push("falta <noscript>");
    if (!/<script type="module" src="\.\/dist\/main\.js">/.test(html)) errs.push("falta el <script> del widget");
    const nav = (html.match(/<nav[\s\S]*?<\/nav>/) || [""])[0];
    for (const id of ["metodo", "encuentro", "grupos", "preguntas", "contacto"])
      if (!nav.includes(`#${id}`)) errs.push(`el nav no enlaza #${id}`);
    return errs;
  },
  ceramica() {
    const errs = [];
    const rest = html.replace(section("grupos"), "");
    if (/cer[aá]mica|\btazas?\b/i.test(norm(rest))) errs.push("cerámica/taza fuera de #grupos");
    if (!/cer[aá]mica|\btazas?\b/i.test(norm(section("grupos")))) errs.push("#grupos no usa la imagen de la cerámica");
    return errs;
  },
  metodo() {
    const s = section("metodo");
    const cards = s.match(/<article class="card"[\s\S]*?<\/article>/g) || [];
    const errs = [];
    if (cards.length !== 3) errs.push(`#metodo tiene ${cards.length} tarjetas (deben ser 3)`);
    const heads = cards.map((c) => norm((c.match(/<h3[\s\S]*?<\/h3>/) || [""])[0]).toLowerCase());
    for (const w of ["regla", "escuadra", "lápiz"]) if (!heads.some((h) => h.includes(w))) errs.push(`falta tarjeta '${w}'`);
    return errs;
  },
  "widget-texto"() {
    const errs = [];
    for (const w of ["regla", "escuadra", "lápiz"]) if (!dataTs.toLowerCase().includes(w)) errs.push(`data.ts no menciona '${w}'`);
    if (/cer[aá]mica|\btazas?\b/i.test(dataTs)) errs.push("data.ts menciona cerámica/taza");
    return errs;
  },
  cita() {
    const m = html.match(/<blockquote[\s\S]*?<\/blockquote>\s*<section[^>]*id="contacto"/);
    if (!m) return ["no hay <blockquote> inmediatamente antes de #contacto"];
    const errs = [];
    const quote = norm(read("scripts/cita-oyola.txt"));
    if (!norm(m[0]).includes(quote)) errs.push("el texto de la cita no es íntegro");
    if (!/<a [^>]*href="https:\/\/www\.youtube\.com\/watch\?v=DC-OdcjzED0"/.test(m[0])) errs.push("falta el enlace de atribución");
    if (!/Oyola/.test(m[0])) errs.push("falta la atribución a Leo Oyola");
    return errs;
  },
  correo() {
    const errs = [];
    if (/hola@tallerdesasha\.com/.test(html)) errs.push("queda hola@tallerdesasha.com");
    const text = norm(html);
    if (!text.includes("taller@saxa.xyz")) errs.push("taller@saxa.xyz no aparece como texto");
    const links = section("grupos").match(/href="mailto:taller@saxa\.xyz\?subject=[^"]+"/g) || [];
    if (links.length < 3) errs.push(`#grupos tiene ${links.length} mailto con asunto (deben ser >= 3)`);
    for (const l of links) if (/ |á|é|í|ó|ú|ñ/.test(l)) errs.push(`mailto sin codificar: ${l.slice(0, 60)}`);
    if (!/href="mailto:taller@saxa\.xyz[^"]*"/.test(section("contacto"))) errs.push("#contacto sin mailto a taller@saxa.xyz");
    return errs;
  },
  movil() {
    const errs = [];
    const bq = (css.match(/blockquote[^{]*\{[^}]*\}/g) || []).join(" ");
    if (!/overflow-wrap:\s*(anywhere|break-word)/.test(bq)) errs.push("blockquote sin overflow-wrap");
    if (!/max-width:/.test(bq)) errs.push("blockquote sin max-width");
    return errs;
  },
  anclas() {
    const errs = [];
    if (!/scroll-margin-top:/.test(css)) errs.push("sin scroll-margin-top");
    if (!/prefers-reduced-motion:\s*no-preference[\s\S]*?scroll-behavior:\s*smooth/.test(css)) errs.push("scroll-behavior: smooth no está acotado a prefers-reduced-motion: no-preference");
    return errs;
  },
};

// --- runner --------------------------------------------------------------
const onlyArg = process.argv.indexOf("--only");
const only = onlyArg > -1 ? process.argv[onlyArg + 1].split(",") : Object.keys(checks);
let failed = 0;
for (const id of only) {
  if (!checks[id]) { console.error(`desconocido: ${id}`); failed++; continue; }
  const errs = checks[id]();
  if (errs.length) { failed++; console.log(`✗ ${id}`); for (const e of errs) console.log(`    - ${e}`); }
  else console.log(`✓ ${id}`);
}
console.log(failed ? `\n${failed} escenario(s) fallan` : "\ntodo en verde");
process.exit(failed ? 1 : 0);

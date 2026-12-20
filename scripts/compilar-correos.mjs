/**
 * Purpose: Compiles the MJML confirmation templates into one ES module the
 *   worker imports.
 * Responsibilities: run `mjml2html` over worker/plantillas/*.mjml, fail on
 *   any MJML error, and emit worker/src/correos.mjs exporting the compiled
 *   HTML as JSON-stringified constants (placeholders {{...}} intact).
 * Rationale: the Worker runtime must stay dependency-free; MJML runs only at
 *   build time. `npm run correos` regenerates the module after template
 *   edits; never edit worker/src/correos.mjs by hand.
 */

import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, basename } from "node:path";
import mjml2html from "mjml";

const origen = join(import.meta.dirname, "../worker/plantillas");
const destino = join(import.meta.dirname, "../worker/src/correos.mjs");

const archivos = readdirSync(origen).filter((a) => a.endsWith(".mjml"));
if (archivos.length === 0) throw new Error("no hay plantillas .mjml en worker/plantillas");

// mjml 5 compila async: la constante es una promesa.
const constantes = await Promise.all(
  archivos.map(async (archivo) => {
    const { html, errors } = await mjml2html(readFileSync(join(origen, archivo), "utf8"), {
      validationLevel: "strict",
    });
    if (errors?.length) {
      throw new Error(`mjml ${archivo}: ${errors.map((e) => e.formattedMessage).join(" | ")}`);
    }
    const nombre = basename(archivo, ".mjml").replace(/-/g, "_").toUpperCase();
    return `export const ${nombre}_HTML = ${JSON.stringify(html)};`;
  }),
);

writeFileSync(
  destino,
  `/**
 * Purpose: Compiled HTML of the confirmation emails (MJML source in
 *   worker/plantillas/*.mjml).
 * Responsibilities: export one constant per template with its {{placeholders}}
 *   intact, for interpolation in worker/src/index.js.
 * Rationale: GENERATED file — regenerate with \`npm run correos\`; never edit
 *   by hand.
 */

${constantes.join("\n\n")}
`,
  "utf8",
);
console.log(`correos.mjs generado: ${archivos.join(", ")}`);

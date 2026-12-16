#!/usr/bin/env node
// Purpose: build the site's one piece of client JS (the interactive
//   "diálogo socrático" widget powered by tambor) into dist/main.js.
// Responsibilities: bundle src/main.ts with esbuild (ESM, minified,
//   no external deps left unresolved) so index.html can load a single
//   <script type="module"> with no npm install step at serve time.
// Rationale: the rest of the site is static HTML/CSS (prose does not
//   fit tambor's canvas-style label model); only the small bounded
//   widget goes through tambor, so the bundle stays tiny.

import { build } from "esbuild";
import { mkdirSync, rmSync } from "node:fs";

const OUTDIR = "dist";

rmSync(OUTDIR, { recursive: true, force: true });
mkdirSync(OUTDIR, { recursive: true });

await build({
  entryPoints: [{ in: "src/main.ts", out: "main" }],
  outdir: OUTDIR,
  bundle: true,
  minify: true,
  format: "esm",
  target: "es2020",
  sourcemap: true,
  logLevel: "info",
});

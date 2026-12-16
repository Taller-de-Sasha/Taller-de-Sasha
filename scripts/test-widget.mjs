/**
 * Purpose: runtime test of the widget's state logic (keyboard stepping).
 * Responsibilities: bundle src/dialogo/app.ts with esbuild, create the app
 *   with a fake measure, step it past both ends and assert the beat index
 *   stays within 0..last and moves one beat at a time.
 * Rationale: the click/keyboard path needs no browser — tambor apps are pure
 *   state + view, so dispatching the same effect the keys use is faithful.
 */

import { build } from "esbuild";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import assert from "node:assert/strict";

const out = join(mkdtempSync(join(tmpdir(), "widget-")), "app.mjs");
await build({ entryPoints: ["src/dialogo/app.ts"], bundle: true, format: "esm", platform: "node", outfile: out, logLevel: "silent" });
const { createDialogoApp, stepBeat } = await import(out);
const { DIALOGO } = await import(await bundleData());

async function bundleData() {
  const file = join(mkdtempSync(join(tmpdir(), "widget-")), "data.mjs");
  await build({ entryPoints: ["src/dialogo/data.ts"], bundle: true, format: "esm", platform: "node", outfile: file, logLevel: "silent" });
  return file;
}

const app = createDialogoApp((s) => [s.length * 7, 16]);
const index = () => app.getState().index;
const last = DIALOGO.length - 1;

stepBeat(app, -1);
assert.equal(index(), 0, "no baja de 0");
stepBeat(app, 1);
assert.equal(index(), 1, "avanza de a uno");
for (let i = 0; i < DIALOGO.length + 2; i++) stepBeat(app, 1);
assert.equal(index(), last, "no pasa del último");
console.log(`widget ok: ${DIALOGO.length} beats, índice acotado a 0..${last}`);

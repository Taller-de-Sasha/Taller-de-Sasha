/**
 * Purpose: tiny helpers shared by the visual acceptance checks.
 * Responsibilities: file reading, text normalisation, regexp helpers and the
 *   need/forbid combinators that turn a boolean into a list of errors.
 * Rationale: every helper is a one-liner so each check stays under the
 *   pretender limits (cyclomatic <= 3, cognitive <= 5).
 */

import { existsSync, readFileSync } from "node:fs";

export const read = (p) => (existsSync(p) ? readFileSync(p, "utf8") : "");
export const need = (ok, msg) => (ok ? [] : [msg]);
export const forbid = (bad, msg) => (bad ? [msg] : []);
export const matches = (text, rx) => text.match(rx) || [];
export const first = (text, rx) => matches(text, rx)[0] || "";
export const group = (text, rx) => matches(text, rx)[1] || "";
export const count = (text, rx) => matches(text, rx).length;
export const norm = (s) =>
  s
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
export const CERAMICA = /cer[aá]mica|\btazas?\b/i;

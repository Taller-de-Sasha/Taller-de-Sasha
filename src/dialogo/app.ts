/**
 * Purpose: wire the dialogo widget's state + view into a tambor App.
 * Responsibilities: createDialogoApp(measure) — makeApp with a plain
 *   { index: 0 } state and dialogoView bound to the given measure;
 *   stepBeat(app, delta) — move the beat index (clamped), used by the keyboard.
 * Rationale: tambor's built-in ["update", path, fn] effect (used by
 *   view.ts's nav buttons) is handled by defaultHandler, so no custom
 *   effect registration is needed here.
 */

import { makeApp, type App } from "@charly-vibes/tambor/core";
import { INDEX_PATH, clampIndex, dialogoView, type DialogoState } from "./view.ts";
import type { MeasureFn } from "@charly-vibes/tambor/core";

export function createDialogoApp(measure: MeasureFn): App {
  const state: DialogoState = { index: 0 };
  return makeApp({
    view: (s) => dialogoView(s as DialogoState, measure),
    state,
  });
}

export function stepBeat(app: App, delta: number): void {
  app.dispatch([["update", INDEX_PATH, (n: unknown) => clampIndex((n as number) + delta)]]);
}

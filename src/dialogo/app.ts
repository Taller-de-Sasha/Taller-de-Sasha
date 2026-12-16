/**
 * Purpose: wire the dialogo widget's state + view into a tambor App.
 * Responsibilities: createDialogoApp(measure) — makeApp with a plain
 *   { index: 0 } state and dialogoView bound to the given measure.
 * Rationale: tambor's built-in ["update", path, fn] effect (used by
 *   view.ts's nav buttons) is handled by defaultHandler, so no custom
 *   effect registration is needed here.
 */

import { makeApp, type App } from "@charly-vibes/tambor/core";
import { dialogoView, type DialogoState } from "./view.ts";
import type { MeasureFn } from "@charly-vibes/tambor/core";

export function createDialogoApp(measure: MeasureFn): App {
  const state: DialogoState = { index: 0 };
  return makeApp({
    view: (s) => dialogoView(s as DialogoState, measure),
    state,
  });
}

/**
 * Purpose: the site's only client JS — mount the "diálogo socrático"
 *   widget into #dialogo. Everything else on the page is static HTML.
 * Responsibilities: build a real canvas-backed measure for the page's
 *   body font before constructing any view (measure.ts), create the
 *   app (app.ts), mount it via tambor's DOM SPA entry
 *   (@charly-vibes/tambor/spa) and wire ← → keys to previous/next beat.
 *   Falls back to a plain message if the container is missing (should
 *   not happen on this page) or if mounting throws (keeps the rest of
 *   the static page usable).
 * Rationale: the widget is the only interactive part of an otherwise
 *   static page, so its keyboard access lives next to its mounting.
 */

import { mountDemo, type SpaHandle } from "@charly-vibes/tambor/spa";
import type { HostDoc, HostElement } from "@charly-vibes/tambor/dom";
import { createDialogoApp, stepBeat } from "./dialogo/app.ts";
import { makeMeasure } from "./dialogo/measure.ts";

const KEY_DELTA: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1 };

const measureFor = (el: Element) => {
  const family = getComputedStyle(el).fontFamily || "sans-serif";
  return makeMeasure(`16px ${family}`, 16);
};

function wireKeys(el: HTMLElement, handle: SpaHandle): void {
  el.tabIndex = 0;
  el.setAttribute("role", "group");
  el.setAttribute("aria-label", "Diálogo: usá las flechas ← → para avanzar o volver");
  el.addEventListener("keydown", (e) => {
    const delta = KEY_DELTA[e.key];
    if (!delta) return;
    e.preventDefault();
    stepBeat(handle.app, delta);
    handle.flush();
  });
}

// WHY: mountDemo reaches the document through tambor's structural HostDoc/HostElement seam, which real DOM types do not satisfy, so casts go through `unknown`.
function mountWidget(el: HTMLElement): void {
  const container = el as unknown as HostElement;
  try {
    const measure = measureFor(el);
    const handle = mountDemo(document as unknown as HostDoc, container, () => createDialogoApp(measure));
    wireKeys(el, handle);
  } catch (err) {
    container.textContent =
      "No se pudo cargar el widget interactivo (podés seguir leyendo la página).";
    console.error("[dialogo] mount failed", err);
  }
}

function boot(): void {
  const el = document.getElementById("dialogo");
  if (el) mountWidget(el);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}

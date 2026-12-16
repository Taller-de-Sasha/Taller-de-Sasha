// Purpose: the site's only client JS — mount the "diálogo socrático"
//   widget into #dialogo. Everything else on the page is static HTML.
// Responsibilities: build a real canvas-backed measure for the page's
//   body font before constructing any view (measure.ts), create the
//   app (app.ts) and mount it via tambor's DOM SPA entry
//   (@charly-vibes/tambor/spa). Falls back to a plain message if the
//   container is missing (should not happen on this page) or if
//   mounting throws (keeps the rest of the static page usable).

import { mountDemo } from "@charly-vibes/tambor/spa";
import type { HostDoc, HostElement } from "@charly-vibes/tambor/dom";
import { createDialogoApp } from "./dialogo/app.ts";
import { makeMeasure } from "./dialogo/measure.ts";

// mountDemo reaches the document through tambor's structural HostDoc /
// HostElement seam (no lib.dom in the package's core); a real browser
// Document and Element satisfy that shape at runtime, but their DOM
// lib types are not structurally assignable to it (extra/incompatible
// members), so the cast goes through `unknown` — the same pattern
// tambor's own browser entry (src/spa/main.ts) uses.
const measureFor = (el: Element) => {
  const family = getComputedStyle(el).fontFamily || "sans-serif";
  return makeMeasure(`16px ${family}`, 16);
};

function mountWidget(container: HostElement, measure: ReturnType<typeof makeMeasure>): void {
  try {
    mountDemo(document as unknown as HostDoc, container, () => createDialogoApp(measure));
  } catch (err) {
    container.textContent =
      "No se pudo cargar el widget interactivo (podés seguir leyendo la página).";
    console.error("[dialogo] mount failed", err);
  }
}

function boot(): void {
  const el = document.getElementById("dialogo");
  if (!el) return;
  mountWidget(el as unknown as HostElement, measureFor(el));
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}

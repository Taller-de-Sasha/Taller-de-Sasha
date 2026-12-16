/**
 * Purpose: a real, pixel-accurate text measure for tambor labels in
 *   this widget.
 * Responsibilities: makeMeasure(font) — returns a MeasureFn backed by
 *   a canvas 2D context's measureText, so label() nodes report their
 *   ACTUAL rendered width/height instead of tambor's structural
 *   default (one unit per character, meant for headless/jsdom tests).
 * Rationale: @charly-vibes/tambor@0.2.0 does not export
 *   configureLabelMeasure from any public subpath (./core, ./spa,
 *   ./dom) — only label()'s own optional `measure` argument is
 *   reachable from outside the package, and only label() honors it in
 *   layout math (button() nodes always recompute bounds with the
 *   ambient default, which is why this widget never uses button() —
 *   see view.ts). Passing this measure explicitly to every label()
 *   call sidesteps the gap entirely.
 */

import type { MeasureFn, Vec2 } from "@charly-vibes/tambor/core";

const LINE_HEIGHT_FACTOR = 1.3;

export function makeMeasure(font: string, fontSizePx: number): MeasureFn {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  const lineHeight = Math.round(fontSizePx * LINE_HEIGHT_FACTOR);
  if (!ctx) {
  // WHY: headless/no-canvas fallback keeps layout sane (approximate monospace-ish width) rather than collapsing to zero.
    return (text: string): Vec2 => [
      text.length * fontSizePx * 0.55,
      lineHeight,
    ];
  }
  ctx.font = font;
  return (text: string): Vec2 => [ctx.measureText(text).width, lineHeight];
}

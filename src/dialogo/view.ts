// Purpose: the pure view for the "diálogo socrático" widget — one
//   beat (question + answer) plus prev/next controls, built from
//   tambor's corpus nodes.
// Responsibilities: dialogoView(state, measure) → Elem. Every label
//   carries the explicit canvas measure (see measure.ts) so layout is
//   pixel-accurate. Controls are hand-built from rectangle + label +
//   on("mouse-down", ...) — NOT tambor's button() node, whose bounds()
//   always re-measures with the package's internal (inaccessible from
//   outside this package) ambient default, which would misplace
//   every sibling that follows a button in a layout.
// Rationale: tambor's own specs (view-model, view-layout) define
//   verticalLayout/horizontalLayout as pure stacking with a gap; this
//   file only composes those primitives — no new layout rules.

import {
  bounds,
  horizontalLayout,
  label,
  on,
  rectangle,
  translate,
  verticalLayout,
  withColor,
  type Color,
  type Elem,
  type MeasureFn,
} from "@charly-vibes/tambor/core";
import { DIALOGO } from "./data.ts";

export interface DialogoState {
  readonly index: number;
}

// The state path this widget edits — a single top-level "index" key.
export const INDEX_PATH = [["keypath", "index"]] as const;

const CARD_WIDTH = 520;
const PAD = 24;
const LINE_GAP = 6;
const BLOCK_GAP = 20;

const INK: Color = [0.11, 0.1, 0.09];
const MUTED: Color = [0.4, 0.38, 0.36];
const ACCENT: Color = [0.76, 0.33, 0.18];
const BORDER: Color = [0.86, 0.83, 0.78];
const BTN_BG: Color = [0.96, 0.94, 0.9];
const BTN_BG_DISABLED: Color = [0.98, 0.97, 0.95];

function textBlock(lines: readonly string[], measure: MeasureFn): Elem {
  return verticalLayout(
    lines.map((line) => label(line, measure)),
    LINE_GAP,
  );
}

// A clickable (or disabled) pill: rectangle sized from the REAL
// measure of its own text, plus a label translated inside the
// padding. Disabled renders the same shape with no "mouse-down"
// wrapper and a muted ink, so the layout never shifts between states.
function navButton(
  text: string,
  onClick: (() => readonly unknown[]) | null,
  measure: MeasureFn,
): Elem {
  const [tw, th] = measure(text);
  const w = tw + 24;
  const h = th + 16;
  const enabled = onClick !== null;
  const shape: Elem = [
    withColor(enabled ? BTN_BG : BTN_BG_DISABLED, rectangle(w, h)),
    translate(
      12,
      8,
      withColor(enabled ? INK : MUTED, label(text, measure)),
    ),
  ];
  return enabled ? on("mouse-down", onClick, shape) : shape;
}

export function dialogoView(state: DialogoState, measure: MeasureFn): Elem {
  const i = Math.min(Math.max(state.index, 0), DIALOGO.length - 1);
  const beat = DIALOGO[i]!;
  const atStart = i === 0;
  const atEnd = i === DIALOGO.length - 1;

  const questionRow = horizontalLayout(
    [withColor(ACCENT, label("P.", measure)), textBlock(beat.q, measure)],
    10,
  );
  const answerRow = horizontalLayout(
    [withColor(MUTED, label("R.", measure)), withColor(INK, textBlock(beat.a, measure))],
    10,
  );

  const prev = navButton(
    "← Anterior",
    atStart ? null : () => [["update", INDEX_PATH, (n: unknown) => (n as number) - 1]],
    measure,
  );
  const counter = label(`${i + 1} / ${DIALOGO.length}`, measure);
  const next = navButton(
    "Siguiente →",
    atEnd ? null : () => [["update", INDEX_PATH, (n: unknown) => (n as number) + 1]],
    measure,
  );
  const controls = horizontalLayout([prev, withColor(MUTED, counter), next], 16);

  const rows = [questionRow, answerRow, controls].filter(
    (e): e is readonly Elem[] => e !== null,
  );
  const body = verticalLayout(rows, BLOCK_GAP);
  const cardHeight = (body ? bodyHeight(body) : 0) + PAD * 2;

  return [
    withColor([1, 1, 1], rectangle(CARD_WIDTH, cardHeight)),
    withColor(BORDER, rectangle(CARD_WIDTH, 1)),
    translate(PAD, PAD, body ?? []),
  ];
}

// verticalLayout wraps every row after the first in a TranslateNode;
// the total drawn height is the last row's y offset plus its own
// bounds height (bounds() already walks with-color/translate
// wrappers for us).
function bodyHeight(rows: readonly Elem[]): number {
  let maxY = 0;
  for (const row of rows) {
    const r = row as { type?: string; y?: number; drawable?: Elem } | null;
    if (r && r.type === "translate") {
      maxY = Math.max(maxY, (r.y ?? 0) + bounds(r.drawable as Elem)[1]);
    } else {
      maxY = Math.max(maxY, bounds(row)[1]);
    }
  }
  return maxY;
}

/**
 * Purpose: the pure view for the "diálogo socrático" widget — one
 *   beat (question + answer) plus prev/next controls, built from
 *   tambor's corpus nodes.
 * Responsibilities: dialogoView(state, measure) → Elem. Every label
 *   carries the explicit canvas measure (see measure.ts) so layout is
 *   pixel-accurate. Controls are hand-built from rectangle + label +
 *   on("mouse-down", ...) — NOT tambor's button() node, whose bounds()
 *   always re-measures with the package's internal (inaccessible from
 *   outside this package) ambient default, which would misplace
 *   every sibling that follows a button in a layout.
 * Rationale: tambor's own specs (view-model, view-layout) define
 *   verticalLayout/horizontalLayout as pure stacking with a gap; this
 *   file only composes those primitives — no new layout rules.
 */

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
import { DIALOGO, type Beat } from "./data.ts";

export interface DialogoState {
  readonly index: number;
}

export const INDEX_PATH = [["keypath", "index"]] as const;

const CARD_WIDTH = 520;
const PAD = 24;
const LINE_GAP = 6;
const BLOCK_GAP = 20;

const INK: Color = [0.03, 0.03, 0.03];
const MUTED: Color = [0.44, 0.44, 0.44];
const ACCENT: Color = [0.18, 0.18, 0.18];
const BORDER: Color = [0.18, 0.18, 0.18];
const BTN_BG: Color = [0.92, 0.92, 0.92];
const BTN_BG_DISABLED: Color = [0.96, 0.96, 0.96];
const PAPER: Color = [0.96, 0.96, 0.96];

function textBlock(lines: readonly string[], measure: MeasureFn): Elem {
  return verticalLayout(
    lines.map((line) => label(line, measure)),
    LINE_GAP,
  );
}

const BTN_ENABLED = { bg: BTN_BG, ink: INK };
const BTN_DISABLED = { bg: BTN_BG_DISABLED, ink: MUTED };

// WHY: a disabled pill keeps the same shape, just without the "mouse-down" wrapper and with a muted ink, so layout never shifts between states.
function navButton(
  text: string,
  onClick: (() => readonly unknown[]) | null,
  measure: MeasureFn,
): Elem {
  const [tw, th] = measure(text);
  const pal = onClick ? BTN_ENABLED : BTN_DISABLED;
  const shape: Elem = [
    withColor(pal.bg, rectangle(tw + 24, th + 16)),
    translate(12, 8, withColor(pal.ink, label(text, measure))),
  ];
  return onClick ? on("mouse-down", onClick, shape) : shape;
}

export const clampIndex = (i: number): number => Math.min(Math.max(i, 0), DIALOGO.length - 1);

const stepEffect = (delta: number) => () => [
  ["update", INDEX_PATH, (n: unknown) => (n as number) + delta],
];

function beatRows(beat: Beat, measure: MeasureFn): Elem[] {
  const question = horizontalLayout(
    [withColor(ACCENT, label("P.", measure)), withColor(INK, textBlock(beat.q, measure))],
    10,
  );
  const answer = horizontalLayout(
    [withColor(MUTED, label("R.", measure)), withColor(INK, textBlock(beat.a, measure))],
    10,
  );
  return [question, answer];
}

function controlsRow(i: number, measure: MeasureFn): Elem {
  const last = DIALOGO.length - 1;
  const prev = navButton("← Anterior", i === 0 ? null : stepEffect(-1), measure);
  const counter = withColor(MUTED, label(`${i + 1} / ${DIALOGO.length}`, measure));
  const next = navButton("Siguiente →", i === last ? null : stepEffect(1), measure);
  return horizontalLayout([prev, counter, next], 16);
}

function card(body: readonly Elem[] | null): Elem {
  const height = (body ? bodyHeight(body) : 0) + PAD * 2;
  return [
    withColor(PAPER, rectangle(CARD_WIDTH, height)),
    withColor(BORDER, rectangle(CARD_WIDTH, 1)),
    translate(PAD, PAD, body ?? []),
  ];
}

export function dialogoView(state: DialogoState, measure: MeasureFn): Elem {
  const i = clampIndex(state.index);
  const rows = [...beatRows(DIALOGO[i]!, measure), controlsRow(i, measure)];
  return card(verticalLayout(rows, BLOCK_GAP));
}

// WHY: verticalLayout wraps every row after the first in a TranslateNode, so the drawn height is the last row's y offset plus its own bounds height.
type Row = { type?: string; y?: number; drawable?: Elem } | null;

const isTranslate = (r: Row): boolean => r?.type === "translate";
const translatedBottom = (r: Row): number => (r?.y ?? 0) + bounds(r?.drawable as Elem)[1];
const rowBottom = (row: Elem): number =>
  isTranslate(row as Row) ? translatedBottom(row as Row) : bounds(row)[1];

function bodyHeight(rows: readonly Elem[]): number {
  return Math.max(0, ...rows.map(rowBottom));
}

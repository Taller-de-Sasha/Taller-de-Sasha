/**
 * Purpose: content for the "diálogo socrático" widget — a condensed,
 *   hand-wrapped version of the real conversation that shaped the
 *   taller (see Taller de software Socrático.pdf), told as question →
 *   answer beats.
 * Responsibilities: export DIALOGO, a fixed array of beats, each with
 *   its lines PRE-WRAPPED by hand (short lines, no runtime text
 *   reflow — tambor's label() measures whatever string it is given,
 *   it does not wrap paragraphs for you).
 * Rationale: wrapping by hand keeps every line short enough to read
 *   as a single label at the widget's fixed width, and keeps the
 *   widget's layout math (verticalLayout) simple and predictable.
 */

export interface Beat {
  readonly q: readonly string[];
  readonly a: readonly string[];
}

export const DIALOGO: readonly Beat[] = [
  {
    q: ["¿Qué tiene en las manos alguien", "que sale del último encuentro?"],
    a: [
      "Una herramienta que usa todos los",
      "días. No lo que aprendió — lo que",
      "existe en el mundo y antes no.",
    ],
  },
  {
    q: [
      "¿Qué hace el taller que no podría",
      "hacer alguien solo frente a una IA?",
    ],
    a: [
      "Un método: descomponer una idea,",
      "verificar que el resultado es el",
      "que querías, tener una guía.",
    ],
  },
  {
    q: ["¿En qué se apoya ese método,", "sin usar la jerga técnica?"],
    a: [
      "La regla: qué medís — los datos",
      "y lo que esperás ver.",
      "La escuadra: qué tiene que cerrar —",
      "lo fijo y lo que se deja a la IA.",
      "El lápiz: qué anotás — decisiones",
      "y errores, para no repetirlos.",
    ],
  },
  {
    q: ["¿Qué pasa si alguien no tiene", "esta guía?"],
    a: [
      "Gasta de más. Construye cosas",
      "que fallan o no hacen lo que",
      "quería. El fallo le cuesta más",
      "que el beneficio.",
    ],
  },
  {
    q: ["Entonces, ¿qué es esto", "en una frase?"],
    a: [
      "Un taller de artesanía de",
      "software: un espacio fijo, cada",
      "semana, para crear con la IA",
      "como herramienta — sin la",
      "presión de una entrega.",
    ],
  },
];

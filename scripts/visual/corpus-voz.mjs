/**
 * Purpose: sentences that pin down what the sin-personificar check must and
 *   must not flag.
 * Responsibilities: MUST_FLAG lists phrasings that treat the AI as a person;
 *   MUST_PASS lists look-alikes that are fine (tool verbs, products without
 *   a human verb, human roles unrelated to the AI). Data only.
 * Rationale: a phrase list can only catch the common slips, so the slips it
 *   must catch are written down. Every false negative found in review (the
 *   verb after a clitic, a product name as subject, the subject after the
 *   verb, plurals, past tense) and every false positive (a travel agent) is a
 *   line here, so widening or narrowing the rules cannot silently undo them.
 */

export const MUST_FLAG = [
  "La IA te sugiere una fórmula.",
  "La IA me ayudó a ordenar la planilla.",
  "La IA decidió el formato.",
  "La IA nunca te miente.",
  "La IA se cansa de repetir lo mismo.",
  "Las herramientas de IA entienden el contexto.",
  "El modelo entendió la consigna.",
  "Claude te dice que sí.",
  "ChatGPT piensa que no.",
  "Gemini respondió bien.",
  "Probé ChatGPT. Él me respondió enseguida.",
  "Aprendés a chequear lo que te devuelve la IA.",
  "Me respondió ChatGPT.",
  "Preguntale a la IA qué opina.",
  "Se le puede preguntar a la IA.",
  "Entrenamos a la IA para que aprenda.",
  "Con la IA tenés un tutor que explica.",
  "Usás una IA como asistente.",
  "El agente de IA hace el trabajo.",
  "La IA alucinó un dato.",
  "Las HIA también nos ayudan a resolver casos concretos.",
  "Una HIA te sugiere una fórmula.",
  "Aprendés a chequear lo que te devuelven las HIA.",
  "Preguntale a la HIA qué opina.",
  "Usás una HIA como asistente.",
];

export const MUST_PASS = [
  "La herramienta de IA genera un resultado.",
  "Describís lo que necesitás y la herramienta lo genera.",
  "Revisás lo que obtenés de la IA.",
  "Usás ChatGPT para armar un borrador.",
  "Claude es un producto de Anthropic.",
  "El agente de viajes confirmó el vuelo.",
  "El asistente asistió a la clase.",
  "El modelo de datos tiene tres tablas.",
  "Ella llegó tarde a la reunión.",
  "Preguntale al contador cómo lo usa.",
  "Le pedís el total al contador.",
  "La IA genera un resultado y lo revisás vos.",
  "Con las HIA podemos resolver casos concretos.",
  "Las HIA no conservan lo que hiciste ayer.",
];

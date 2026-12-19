/**
 * Purpose: acceptance check for the site's voice about AI: a tool people use,
 *   never a person.
 * Responsibilities: scenario sin-personificar scans the public copy
 *   (index.html, llms.txt, the WhatsApp message, every post including
 *   drafts) for human-role labels, thinking/feeling/communicating verbs with
 *   the AI as subject, and personal pronouns or "le pedís" addressed to it.
 * Rationale: Bender & Inie, "How to talk about AI without adding to the
 *   anthropomorphization": agency belongs to the people who use the system.
 *   A phrase list cannot prove a text is free of the habit, but it catches
 *   the common slips; the spec voz-y-metaforas states the whole rule.
 */

import { readdirSync } from "node:fs";
import { html } from "./ctx.mjs";
import { norm, read } from "./util.mjs";

const SUBJECT = "(?:la|una|esta|esa|toda) (?:herramienta de )?(?:IA|inteligencia artificial)|el modelo|el chat";
const ACTS = [
  "piensa", "pensó", "entiende", "comprende", "sabe", "cree", "siente", "quiere", "decide", "razona", "opina",
  "dice", "responde", "contesta", "pregunta", "conversa", "charla", "se acuerda", "recuerda", "olvida",
  "aprende", "alucina", "ayuda", "asiste", "acompaña", "propone", "sugiere", "devuelve", "prefiere",
  "se equivoca", "se confunde", "miente", "escribe", "redacta", "inventa",
];
const ACTING = new RegExp(`\\b(?:${SUBJECT})\\s+(?:(?:no|siempre|nunca|también)\\s+)?(?:${ACTS.join("|")})\\b`, "i");
const LABEL = /\b(alucin\w*|agent[ei]s?|agénticos?|asistentes?|copilotos?|chatbots?|co-?creador\w*)\b/i;
const ADDRESSED = /\ble (?:pedís|pedir|pedí|preguntás|preguntar|explicás|explicar|decís|decir|hablás|hablar|agradecés)\b/i;
const PRONOUN = /\b(?:ella|él)\b/i;
const MENTIONS_AI = /\bIA\b|inteligencia artificial/i;

const FILES = () => [
  "index.html",
  "llms.txt",
  "flyer/mensaje-whatsapp.txt",
  ...readdirSync("posts").filter((f) => f.endsWith(".md")).map((f) => `posts/${f}`),
];
const FENCE = /```[\s\S]*?```|`[^`]*`|\]\([^)]*\)/g;
const text = (file) => (file === "index.html" ? norm(html) : read(file).replace(FENCE, " "));
const sentences = (s) => s.split(/(?<=[.!?:])\s+/).map((x) => x.replace(/\s+/g, " ").trim());

// A pronoun refers to the AI when this sentence or the one before names it.
const addressed = (s, before) => MENTIONS_AI.test(`${before} ${s}`) && (PRONOUN.test(s) || ADDRESSED.test(s));
const REASONS = [
  [(s) => LABEL.test(s), "rol o metáfora humana (agente, asistente, copiloto, alucinación…)"],
  [(s) => ACTING.test(s), "la IA como sujeto de un verbo humano (piensa, entiende, escribe, ayuda…)"],
  [addressed, "pronombre personal o 'le pedís' dirigido a la IA"],
];
const reasonFor = (s, before) => (REASONS.find(([bad]) => bad(s, before)) ?? [])[1];
const slips = (file) => {
  const all = sentences(text(file));
  return all.flatMap((s, i) => {
    const why = reasonFor(s, all[i - 1] ?? "");
    return why ? [`${file}: "${s}" → ${why}`] : [];
  });
};

export const vozChecks = {
  "sin-personificar": () => FILES().flatMap(slips),
};

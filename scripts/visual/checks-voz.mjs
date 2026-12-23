/**
 * Purpose: acceptance check for the site's voice about AI: a tool people use,
 *   never a person.
 * Responsibilities: scenario sin-personificar first checks the sentences in
 *   corpus-voz.mjs (what must and must not be flagged), then scans the public
 *   copy (index.html, llms.txt, the WhatsApp message, every post including
 *   drafts) for human-role labels near a mention of the AI, thinking, feeling
 *   or communicating verbs with the AI or a product (ChatGPT, Claude…) as
 *   subject before or after the verb, people spoken to or taught ("preguntale
 *   a la IA"), and personal pronouns or "le pedís" addressed to it.
 * Rationale: Bender & Inie, "How to talk about AI without adding to the
 *   anthropomorphization": agency belongs to the people who use the system.
 *   A phrase list cannot prove a text is free of the habit, so it covers the
 *   common slips and the corpus pins them; the spec voz-y-metaforas states
 *   the whole rule.
 */

import { readdirSync } from "node:fs";
import { html } from "./ctx.mjs";
import { MUST_FLAG, MUST_PASS } from "./corpus-voz.mjs";
import { norm, read } from "./util.mjs";

// The AI as the text names it: the category, a model, or a product.
const SUBJECT = [
  "(?:la|una|esta|esa|toda|cada) (?:herramienta de )?(?:IA|inteligencia artificial)",
  "las herramientas de (?:IA|inteligencia artificial)",
  "(?:la|una|esta|esa|toda|cada|(?:todas )?las|unas|estas|esas) HIAs?",
  "(?:el|los) modelos?|el chat",
  "ChatGPT|GPT|Claude|Gemini|Copilot",
].join("|");
const ACTS = [
  "piensa", "pensó", "piensan", "entiende", "entendió", "entienden", "comprende", "comprendió", "comprenden",
  "sabe", "supo", "saben", "cree", "creyó", "creen", "siente", "sintió", "sienten", "quiere", "quiso", "quieren",
  "decide", "decidió", "deciden", "razona", "razonó", "razonan", "opina", "opinó", "opinan",
  "dice", "dijo", "dicen", "responde", "respondió", "responden", "contesta", "contestó", "contestan",
  "pregunta", "preguntó", "preguntan", "conversa", "conversó", "charla", "charló",
  "se acuerda", "se acordó", "recuerda", "recordó", "olvida", "olvidó", "aprende", "aprendió", "aprenden",
  "alucina", "alucinó", "alucinan", "ayuda", "ayudó", "ayudan", "asiste", "asistió", "acompaña", "acompañó",
  "propone", "propuso", "proponen", "sugiere", "sugirió", "sugieren", "devuelve", "devolvió", "devuelven",
  "prefiere", "prefirió", "se equivoca", "se equivocó", "se confunde", "se confundió",
  "miente", "mintió", "mienten", "escribe", "escribió", "escriben", "redacta", "redactó", "inventa", "inventó",
  "se cansa", "se cansó", "se enoja", "se frustra", "duda",
];
// \b only knows ASCII letters, so it misses a word that ends in ó or é.
const START = "(?<![\\p{L}])";
const END = "(?![\\p{L}])";
const CLITIC = "(?:(?:te|me|nos|se|le|les|lo|la)\\s+)?";
// "la IA te sugiere", "la IA nunca te miente".
const ACTING = new RegExp(`${START}(?:${SUBJECT})\\s+(?:(?:no|siempre|nunca|también|ya)\\s+)?${CLITIC}(?:${ACTS.join("|")})${END}`, "iu");
// "lo que te devuelve la IA", "me respondió ChatGPT": the subject comes after the verb.
const ACTING_AFTER = new RegExp(`${START}(?:te|me|nos|le|les|se)\\s+(?:${ACTS.join("|")})\\s+(?:${SUBJECT})${END}`, "iu");
const LABEL = /\b(alucin\w*|agent[ei]s?|agénticos?|asistentes?|copilotos?|chatbots?|co-?creador\w*|tutor(?:es)?)\b/i;
const ADDRESSED = /\ble (?:pedís|pedir|pedí|preguntás|preguntar|explicás|explicar|decís|decir|hablás|hablar|agradecés)\b/i;
// "preguntale a la IA", "entrenamos a la IA": a person is the one spoken to or taught.
const TREATED = new RegExp(`${START}(?:pregunt|ped|dec|habl|explic|entren|enseñ|convenc)\\p{L}*\\s+a\\s+(?:${SUBJECT})${END}`, "iu");
const PRONOUN = /(?<![\p{L}])(?:ella|él)(?![\p{L}])/iu;
const MENTIONS_AI = /\bH?IAs?\b|inteligencia artificial|ChatGPT|Claude|Gemini|Copilot/i;

const FILES = () => [
  "index.html",
  "llms.txt",
  "flyer/mensaje-whatsapp.txt",
  "flyer/mensaje-linkedin.txt",
  ...readdirSync("posts").filter((f) => f.endsWith(".md")).map((f) => `posts/${f}`),
];
const FENCE = /```[\s\S]*?```|`[^`]*`|\]\([^)]*\)/g;
const text = (file) => (file === "index.html" ? norm(html) : read(file).replace(FENCE, " "));
const sentences = (s) => s.split(/(?<=[.!?:])\s+/).map((x) => x.replace(/\s+/g, " ").trim());

// A pronoun or a role refers to the AI when this sentence or the one before names it.
const aboutAI = (s, before) => MENTIONS_AI.test(`${before} ${s}`);
const addressed = (s, before) => aboutAI(s, before) && (PRONOUN.test(s) || ADDRESSED.test(s));
const labelled = (s, before) => LABEL.test(s) && aboutAI(s, before);
const REASONS = [
  [labelled, "rol o metáfora humana (agente, asistente, copiloto, tutor, alucinación…)"],
  [(s) => ACTING.test(s) || ACTING_AFTER.test(s), "la IA como sujeto de un verbo humano (piensa, entiende, escribe, ayuda…)"],
  [addressed, "pronombre personal o 'le pedís' dirigido a la IA"],
  [(s) => TREATED.test(s), "la IA tratada como alguien a quien se le pregunta, se le enseña o se convence"],
];
const reasonFor = (s, before) => (REASONS.find(([bad]) => bad(s, before)) ?? [])[1];
const slipsIn = (source, label) => {
  const all = sentences(source);
  return all.flatMap((s, i) => {
    const why = reasonFor(s, all[i - 1] ?? "");
    return why ? [`${label}: "${s}" → ${why}`] : [];
  });
};
const slips = (file) => slipsIn(text(file), file);

// The phrasings in corpus-voz.mjs must keep their verdict, whatever the rules become.
const corpusErrors = () => [
  ...MUST_FLAG.filter((s) => !slipsIn(s, "corpus").length).map((s) => `corpus: debía marcarse y pasa: "${s}"`),
  ...MUST_PASS.flatMap((s) => slipsIn(s, "corpus: no debía marcarse")),
];

export const vozChecks = {
  "sin-personificar": () => [...corpusErrors(), ...FILES().flatMap(slips)],
};

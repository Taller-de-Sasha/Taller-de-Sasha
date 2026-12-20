/**
 * Purpose: Stateless Cloudflare Worker that records signups and newsletter
 *   subscriptions for the taller.
 * Responsibilities: serve the no-JS form POSTs (/api/anotarme, /api/suscribirme)
 *   through one shared handler driven by a registry of form kinds; validate
 *   (catalog, email format, field sizes, honeypot, origin, per-IP rate limit,
 *   per-row re-submission cap); keep one row per (correo, plan) / (correo) via
 *   an idempotent upsert that counts attempts; notify taller@saxa.xyz
 *   (best-effort, first time only); answer with the workshop's own
 *   confirmation/error pages so the site stays HTML+CSS with no JavaScript.
 * Rationale: the mailto: flow only produced a record when the visitor's mail
 *   client actually sent the message; this keeps the same zero-JS form
 *   mechanics while records move to the workshop's side. The handler is pure
 *   (env injected with the DB and NOTIFICACIONES bindings) and form kinds are
 *   data, so adding another subscription is one registry entry; the vitest
 *   suite runs against stubs, with no Miniflare and no network.
 */

export const PLANES = ["1 mes", "Plan de 3 meses (12 encuentros)"];
export const GRUPOS = [
  "Lunes 19 hs",
  "Miércoles 10 hs",
  "Miércoles 19 hs (para quienes programan)",
];
const HOSTS_PROPIOS = new Set(["taller.saxa.xyz", "saxa.xyz", "localhost:8765"]);
const CORREO_TALLER = "taller@saxa.xyz";
const LIMITE_POR_IP = 5;
const LIMITE_INTENTOS = 10;
const LIMITES = { nombre: 100, armar: 300, correo: 254 };
const CORREO_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

import { rfc2047 } from "./smtp.mjs";
import { ANOTARME_HTML, BOLETIN_HTML } from "./correos.mjs";

/**
 * Reemplaza {{clave}} en el HTML compilado de las plantillas MJML con
 * valores YA escapados (los que vienen del formulario pasan por esc()).
 */
function interpolar(plantilla, valores) {
  return plantilla.replace(/\{\{(\w+)\}\}/g, (_, clave) => valores[clave] ?? "");
}

const FECHA = "datetime('now')";
const LIMITES_SQL = "datetime('now', '-10 minutes')";

/**
 * Form kinds the worker serves. Each entry is self-contained: table, unique
 * key, field extraction, validation, upsert, notification and success page.
 * Adding a new subscription kind (another taller product, another list) is a
 * new entry here plus a route — no new handler.
 */
const FORMAS = {
  "/api/anotarme": {
    tabla: "anotaciones",
    tituloExito: "Quedó registrada tu solicitud",
    campos(datos) {
      return {
        plan: texto(datos.get("plan")),
        grupo: texto(datos.get("grupo")),
        nombre: texto(datos.get("nombre")),
        correo: texto(datos.get("correo")).toLowerCase(),
        armar: texto(datos.get("armar")),
        trampa: texto(datos.get("empresa")),
      };
    },
    validar(campos) {
      if (!PLANES.includes(campos.plan)) return "Elegí uno de los planes de la página.";
      if (!GRUPOS.includes(campos.grupo)) return "Elegí uno de los grupos de la página.";
      if (campos.nombre === "" || campos.nombre.length > LIMITES.nombre) {
        return "Falta tu nombre (o es demasiado largo).";
      }
      if (!CORREO_VALIDO.test(campos.correo) || campos.correo.length > LIMITES.correo) {
        return "Revisá tu correo: tiene que ser una dirección donde llegar el aviso.";
      }
      if (campos.armar.length > LIMITES.armar) {
        return "Lo que querés armar es demasiado largo; dejalo en una frase.";
      }
      return null;
    },
    buscar: {
      sql: "SELECT intentos FROM anotaciones WHERE correo = ? AND plan = ?",
      valores: (c) => [c.correo, c.plan],
    },
    insertar: {
      // Único por (correo, plan): reenviar actualiza la fila y suma intentos;
      // grupo, nombre y armar quedan con lo último enviado (created_at no cambia).
      sql:
        "INSERT INTO anotaciones (plan, grupo, nombre, correo, armar, ip, user_agent) " +
        "VALUES (?, ?, ?, ?, ?, ?, ?) " +
        "ON CONFLICT (correo, plan) DO UPDATE SET " +
        "intentos = intentos + 1, grupo = excluded.grupo, nombre = excluded.nombre, " +
        "armar = excluded.armar, ip = excluded.ip, user_agent = excluded.user_agent, " +
        `updated_at = ${FECHA}`,
      valores: (c, ip, agente) => [
        c.plan,
        c.grupo,
        c.nombre,
        c.correo,
        c.armar === "" ? null : c.armar,
        ip,
        agente,
      ],
    },
    aviso(campos) {
      const lineas = [
        "Nueva anotación desde taller.saxa.xyz:",
        "",
        `Plan: ${campos.plan}`,
        `Grupo: ${campos.grupo}`,
        `Nombre: ${campos.nombre}`,
        `Correo: ${campos.correo}`,
        campos.armar === "" ? null : `Quiere armar o resolver: ${campos.armar}`,
        "",
        `Fecha UTC: ${new Date().toISOString()}`,
      ].filter((linea) => linea !== null);
      return {
        asunto: `Nueva anotación: ${campos.plan} · ${campos.grupo}`,
        cuerpo: lineas.join("\n"),
      };
    },
    // Confirmación al que se anota: SMTP de OCI (credenciales de nivel
    // usuario; la API con clave quedó bloqueada por IAM del tenancy).
    // HTML responsive precompilado desde worker/plantillas/anotarme.mjml.
    confirmacion(campos) {
      return {
        para: campos.correo,
        asunto: `Recibimos tu anotación: ${campos.plan} · ${campos.grupo}`,
        texto:
          `Hola ${campos.nombre}:\r\n\r\n` +
          `Quedó registrada tu anotación desde taller.saxa.xyz.\r\n\r\n` +
          `Plan: ${campos.plan}\r\n` +
          `Grupo: ${campos.grupo}\r\n\r\n` +
          `Cuando el grupo llega a 3 personas te escribimos a este correo\r\n` +
          `para confirmarte el lugar. Si no llega en un par de días, escribí\r\n` +
          `a ${CORREO_TALLER}.\r\n\r\n` +
          `Taller de Sasha`,
        html: interpolar(ANOTARME_HTML, {
          saludo: campos.nombre === "" ? "Hola:" : `Hola ${esc(campos.nombre)}:`,
          plan: esc(campos.plan),
          grupo: esc(campos.grupo),
          taller: CORREO_TALLER,
        }),
      };
    },
    exito(campos, deNuevo) {
      if (deNuevo) {
        return `<p>Tu anotación ya estaba registrada: te escribo a ese correo ` +
          `cuando el grupo llegue a 3 personas. Si querés cambiar algo, escribime ` +
          `a <a href="mailto:${CORREO_TALLER}">${CORREO_TALLER}</a>.</p>`;
      }
      return (
        `<p>Quedó registrada tu solicitud para el taller.</p>` +
        `<dl>` +
        `<dt>Plan</dt><dd>${esc(campos.plan)}</dd>` +
        `<dt>Grupo</dt><dd>${esc(campos.grupo)}</dd>` +
        `<dt>Tu correo</dt><dd>${esc(campos.correo)}</dd>` +
        `</dl>` +
        `<p>Cuando el grupo llega a 3 personas te escribo a ese correo para ` +
        `confirmarte el lugar. Si no llega en un par de días, escribime a ` +
        `<a href="mailto:${CORREO_TALLER}">${CORREO_TALLER}</a>.</p>`
      );
    },
  },

  "/api/suscribirme": {
    tabla: "suscripciones_boletin",
    tituloExito: "Quedaste suscripta al boletín",
    campos(datos) {
      return {
        nombre: texto(datos.get("nombre")),
        correo: texto(datos.get("correo")).toLowerCase(),
        trampa: texto(datos.get("empresa")),
      };
    },
    validar(campos) {
      if (campos.nombre.length > LIMITES.nombre) {
        return "Tu nombre es demasiado largo.";
      }
      if (!CORREO_VALIDO.test(campos.correo) || campos.correo.length > LIMITES.correo) {
        return "Revisá tu correo: tiene que ser una dirección donde llegar el aviso.";
      }
      return null;
    },
    buscar: {
      sql: "SELECT intentos FROM suscripciones_boletin WHERE correo = ?",
      valores: (c) => [c.correo],
    },
    insertar: {
      // Único por (correo): reenviar actualiza la fila y suma intentos.
      sql:
        "INSERT INTO suscripciones_boletin (correo, nombre, ip, user_agent) " +
        "VALUES (?, ?, ?, ?) " +
        "ON CONFLICT (correo) DO UPDATE SET " +
        "intentos = intentos + 1, nombre = excluded.nombre, ip = excluded.ip, " +
        `user_agent = excluded.user_agent, updated_at = ${FECHA}`,
      valores: (c, ip, agente) => [
        c.correo,
        c.nombre === "" ? null : c.nombre,
        ip,
        agente,
      ],
    },
    // Confirmación al que se suscribe (SMTP de OCI, best-effort). HTML
    // responsive precompilado desde worker/plantillas/boletin.mjml.
    confirmacion(campos) {
      return {
        para: campos.correo,
        asunto: "Recibimos tu suscripción al boletín",
        texto:
          (campos.nombre === "" ? "Hola:" : `Hola ${campos.nombre}:`) +
          `\r\n\r\n` +
          `Quedaste suscripta al boletín del taller con el correo\r\n` +
          `${campos.correo}. Te avisamos cuando hay un post nuevo.\r\n\r\n` +
          `Si esto no lo hiciste vos, escribí a ${CORREO_TALLER} y te damos\r\n` +
          `de baja.\r\n\r\n` +
          `Taller de Sasha`,
        html: interpolar(BOLETIN_HTML, {
          saludo: campos.nombre === "" ? "Hola:" : `Hola ${esc(campos.nombre)}:`,
          correo: esc(campos.correo),
          taller: CORREO_TALLER,
        }),
      };
    },
    aviso(campos) {
      const lineas = [
        "Nueva suscripción al boletín desde taller.saxa.xyz:",
        "",
        `Correo: ${campos.correo}`,
        campos.nombre === "" ? null : `Nombre: ${campos.nombre}`,
        "",
        `Fecha UTC: ${new Date().toISOString()}`,
      ].filter((linea) => linea !== null);
      return {
        asunto: "Nueva suscripción al boletín",
        cuerpo: lineas.join("\n"),
      };
    },
    exito(campos, deNuevo) {
      if (deNuevo) {
        return `<p>Tu suscripción ya estaba registrada: te avisamos por correo ` +
          `cuando hay un post nuevo. Si querés cambiar el correo, escribime a ` +
          `<a href="mailto:${CORREO_TALLER}">${CORREO_TALLER}</a>.</p>`;
      }
      return (
        `<p>Quedaste suscripta al boletín del taller con el correo ` +
        `<strong>${esc(campos.correo)}</strong>.</p>` +
        `<p>Te avisamos por correo cuando hay un post nuevo. Si no llega en un ` +
        `par de días, escribime a ` +
        `<a href="mailto:${CORREO_TALLER}">${CORREO_TALLER}</a>.</p>`
      );
    },
  },
};

export default {
  fetch(request, env) {
    return manejarFormulario(request, env);
  },
};

/**
 * Dispatches by route and runs the shared flow for one form kind.
 * @param {Request} request
 * @param {{ DB: D1Database, NOTIFICACIONES: { send(m): Promise<unknown> } }} env
 * @returns {Promise<Response>} HTML page, never a redirect (zero JS on the site).
 */
export async function manejarFormulario(request, env) {
  const forma = FORMAS[new URL(request.url).pathname];
  if (!forma) {
    if (new URL(request.url).pathname.startsWith("/api/")) {
      return paginaError(
        404,
        "Esta dirección no existe. El formulario está en taller.saxa.xyz.",
      );
    }
    return fetch(request);
  }
  return procesar(request, env, forma);
}

async function procesar(request, env, forma) {
  if (request.method !== "POST") {
    return paginaError(
      405,
      "Este formulario se completa desde taller.saxa.xyz.",
    );
  }

  const host = hostOrigen(request);
  if (host !== null && !HOSTS_PROPIOS.has(host)) {
    return paginaError(403, "El formulario se completa desde la página del taller.");
  }

  let campos;
  try {
    const datos = await request.formData();
    campos = forma.campos(datos);
  } catch {
    return paginaError(400, "El formulario llegó incompleto. Volvé a enviarlo desde la página.");
  }

  // Honeypot: un robot llena el campo oculto; le mostramos éxito y no
  // registramos nada.
  if (campos.trampa !== "") {
    return pagina(forma.tituloExito, forma.exito(campos, false));
  }

  const motivo = forma.validar(campos);
  if (motivo !== null) return paginaError(400, motivo);

  const ip = request.headers.get("cf-connecting-ip") ?? "desconocida";
  const agente = (request.headers.get("user-agent") ?? "").slice(0, 200);

  let primeraVez = true;
  try {
    const conteo = await env.DB.prepare(
      `SELECT COUNT(*) AS n FROM ${forma.tabla} WHERE ip = ? AND created_at > ${LIMITES_SQL}`,
    )
      .bind(ip)
      .first();
    if ((conteo?.n ?? 0) >= LIMITE_POR_IP) {
      return paginaError(
        429,
        "Llegaron muchas anotaciones desde tu conexión en poco tiempo. " +
          "Probá de nuevo en un rato o escribime a " + CORREO_TALLER + ".",
      );
    }

    const existente = await env.DB.prepare(forma.buscar.sql)
      .bind(...forma.buscar.valores(campos))
      .first();
    if ((existente?.intentos ?? 0) >= LIMITE_INTENTOS) {
      return paginaError(
        429,
        "Ya registramos tu anotación varias veces. Escribime a " +
          CORREO_TALLER +
          " para cambiar algo.",
      );
    }

    await env.DB.prepare(forma.insertar.sql)
      .bind(...forma.insertar.valores(campos, ip, agente))
      .run();

    primeraVez = existente === null;
    // El aviso interno y la confirmación al visitante salen solo la primera
    // vez: un reenvío no agrega otro correo.
    if (primeraVez) {
      try {
        await env.NOTIFICACIONES.send(armarAviso(forma.aviso(campos)));
      } catch (error) {
        // El aviso es best-effort: la fila ya quedó registrada.
        console.error("anotaciones: aviso:", error);
      }
      if (env.SMTP) {
        try {
          await env.SMTP.enviar(forma.confirmacion(campos));
        } catch (error) {
          // La confirmación es best-effort: el registro ya quedó.
          console.error("anotaciones: confirmación:", error);
        }
      }
    }
  } catch (error) {
    console.error("anotaciones: registro:", error);
    return paginaError(
      500,
      "Ahora mismo no puedo registrar la anotación. Escribime a " +
        CORREO_TALLER +
        " con el plan y el grupo.",
    );
  }

  return pagina(forma.tituloExito, forma.exito(campos, !primeraVez));
}

/** Host of Origin/Referer, or null when neither header is present. */
function hostOrigen(request) {
  const cruda = request.headers.get("origin") ?? request.headers.get("referer");
  if (cruda === null) return null;
  try {
    return new URL(cruda).host;
  } catch {
    return "ajeno";
  }
}

function texto(valor) {
  return typeof valor === "string" ? valor.trim() : "";
}

/**
 * Builds the notification email for the taller's inbox: MIME raw with the
 * subject as RFC 2047 encoded-words (groups carry accents; each encoded word
 * stays within the 75-character line limit).
 */
function armarAviso({ asunto, cuerpo }) {
  const crudo = [
    `From: Taller de Sasha <${CORREO_TALLER}>`,
    `To: ${CORREO_TALLER}`,
    `Subject: ${rfc2047(asunto)}`,
    "MIME-Version: 1.0",
    "Content-Type: text/plain; charset=utf-8",
    "Content-Transfer-Encoding: 8bit",
    "",
    cuerpo,
    "",
  ].join("\r\n");

  // EmailMessage existe solo en el runtime de Workers; los tests usan stubs y
  // reciben el descriptor.
  if (typeof EmailMessage === "undefined") {
    return { from: CORREO_TALLER, to: CORREO_TALLER, subject: asunto, raw: crudo };
  }
  const mensaje = new EmailMessage(CORREO_TALLER, CORREO_TALLER);
  mensaje.setRaw(crudo);
  return mensaje;
}

function paginaError(estado, motivo) {
  const contenido =
    `<p>${esc(motivo)}</p>` +
    `<p>Si sigue sin funcionar, escribime a ` +
    `<a href="mailto:${CORREO_TALLER}">${CORREO_TALLER}</a> con el plan y el ` +
    `grupo.</p>`;
  return pagina("No se pudo registrar", contenido, estado);
}

function pagina(titulo, contenido, estado = 200) {
  return new Response(
    `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>${esc(titulo)} · Taller de Sasha</title>
<style>
:root { color-scheme: light dark; }
body {
  font-family: Georgia, "Times New Roman", serif;
  background: #f5f5f5; color: #111;
  margin: 0; display: grid; place-items: center; min-height: 100svh;
}
@media (prefers-color-scheme: dark) {
  body { background: #070707; color: #eee; }
}
main { max-width: 32rem; padding: 2rem 1.25rem; }
h1 { font-family: ui-monospace, monospace; font-size: 1.25rem; letter-spacing: .02em; }
a { color: inherit; }
dl { border: 1px solid currentColor; padding: 1rem; margin: 1.25rem 0; }
dt { font-family: ui-monospace, monospace; font-size: .75rem; text-transform: uppercase; letter-spacing: .08em; }
dd { margin: 0 0 .75rem; }
dd:last-child { margin-bottom: 0; }
</style>
</head>
<body>
<main>
<h1>${esc(titulo)}</h1>
${contenido}
<p><a href="/">← Volver al taller</a></p>
</main>
</body>
</html>`,
    {
      status: estado,
      headers: {
        "content-type": "text/html; charset=utf-8",
        "cache-control": "no-store",
      },
    },
  );
}

function esc(textoPlano) {
  return textoPlano.replace(/[&<>"']/g, (caracter) => {
    switch (caracter) {
      case "&": return "&amp;";
      case "<": return "&lt;";
      case ">": return "&gt;";
      case '"': return "&quot;";
      default: return "&#39;";
    }
  });
}

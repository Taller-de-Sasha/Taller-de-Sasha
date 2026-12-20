/**
 * Purpose: Stateless Cloudflare Worker that records workshop signups.
 * Responsibilities: receive the no-JS form POST at /api/anotarme, validate it
 *   (plan/grupo catalog, email format, field sizes, honeypot, origin, IP rate
 *   limit), insert the row into D1 (`anotaciones`), send the best-effort
 *   notification email to taller@saxa.xyz, and answer with the workshop's own
 *   confirmation/error pages so the site stays HTML+CSS with no JavaScript.
 * Rationale: the mailto: flow only produced a record when the visitor's mail
 *   client actually sent the message; this keeps the same zero-JS form
 *   mechanics while the record moves to the workshop's side. The handler is
 *   pure (env injected with the DB and NOTIFICACIONES bindings) so the vitest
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
const LIMITES = { nombre: 100, armar: 300, correo: 254 };
const CORREO_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Registers one signup attempt and answers with the workshop's page.
 * @param {Request} request
 * @param {{ DB: D1Database, NOTIFICACIONES: { send(m): Promise<unknown> } }} env
 * @returns {Promise<Response>} HTML page, never a redirect (zero JS on the site).
 */
export async function handleAnotarme(request, env) {
  if (request.method !== "POST") {
    return paginaError(
      405,
      "Este formulario se completa desde taller.saxa.xyz#contacto.",
    );
  }

  const host = hostOrigen(request);
  if (host !== null && !HOSTS_PROPIOS.has(host)) {
    return paginaError(403, "El formulario se completa desde la página del taller.");
  }

  let campos;
  try {
    const datos = await request.formData();
    campos = {
      plan: texto(datos.get("plan")),
      grupo: texto(datos.get("grupo")),
      nombre: texto(datos.get("nombre")),
      correo: texto(datos.get("correo")).toLowerCase(),
      armar: texto(datos.get("armar")),
      trampa: texto(datos.get("empresa")),
    };
  } catch {
    return paginaError(400, "El formulario llegó incompleto. Volvé a enviarlo desde la página.");
  }

  // Honeypot: un robot llena el campo oculto; le mostramos éxito y no
  // registramos nada.
  if (campos.trampa !== "") {
    return paginaExito(campos);
  }

  const motivo = validar(campos);
  if (motivo !== null) return paginaError(400, motivo);

  const ip = request.headers.get("cf-connecting-ip") ?? "desconocida";
  const agente = (request.headers.get("user-agent") ?? "").slice(0, 200);

  try {
    const conteo = await env.DB.prepare(
      "SELECT COUNT(*) AS n FROM anotaciones WHERE ip = ? " +
        "AND created_at > datetime('now', '-10 minutes')",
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

    await env.DB.prepare(
      "INSERT INTO anotaciones (plan, grupo, nombre, correo, armar, ip, user_agent) " +
        "VALUES (?, ?, ?, ?, ?, ?, ?)",
    )
      .bind(
        campos.plan,
        campos.grupo,
        campos.nombre,
        campos.correo,
        campos.armar === "" ? null : campos.armar,
        ip,
        agente,
      )
      .run();
  } catch (error) {
    console.error("anotaciones: registro:", error);
    return paginaError(
      500,
      "Ahora mismo no puedo registrar la anotación. Escribime a " +
        CORREO_TALLER +
        " con el plan y el grupo.",
    );
  }

  try {
    await env.NOTIFICACIONES.send(armarAviso(campos));
  } catch (error) {
    // El aviso es best-effort: la fila ya quedó registrada.
    console.error("anotaciones: aviso:", error);
  }

  return paginaExito(campos);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/anotarme") return handleAnotarme(request, env);
    if (url.pathname.startsWith("/api/")) {
      return paginaError(
        404,
        "Esta dirección no existe. El formulario de anotación está en taller.saxa.xyz#contacto.",
      );
    }
    return fetch(request);
  },
};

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

/** Rejection reason, or null when the fields are valid. */
function validar(campos) {
  if (!PLANES.includes(campos.plan)) return "Elegí uno de los planes de la página.";
  if (!GRUPOS.includes(campos.grupo)) return "Elegí uno de los grupos de la página.";
  if (campos.nombre === "" || campos.nombre.length > LIMITES.nombre) {
    return "Falta tu nombre (o es demasiado largo).";
  }
  if (
    !CORREO_VALIDO.test(campos.correo) ||
    campos.correo.length > LIMITES.correo
  ) {
    return "Revisá tu correo: tiene que ser una dirección donde llegar el aviso.";
  }
  if (campos.armar.length > LIMITES.armar) {
    return "Lo que querés armar es demasiado largo; dejalo en una frase.";
  }
  return null;
}

/** Builds the notification email for the taller's inbox. */
function armarAviso(campos) {
  const asunto = `Nueva anotación: ${campos.plan} · ${campos.grupo}`;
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
  const crudo = [
    `From: Taller de Sasha <${CORREO_TALLER}>`,
    `To: ${CORREO_TALLER}`,
    `Subject: ${rfc2047(asunto)}`,
    "MIME-Version: 1.0",
    "Content-Type: text/plain; charset=utf-8",
    "Content-Transfer-Encoding: 8bit",
    "",
    lineas.join("\n"),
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

/** Subject as an RFC 2047 UTF-8 encoded-word (groups carry accents). */
function rfc2047(textoPlano) {
  const bytes = new TextEncoder().encode(textoPlano);
  let binario = "";
  for (const byte of bytes) binario += String.fromCharCode(byte);
  return `=?UTF-8?B?${btoa(binario)}?=`;
}

function paginaExito(campos) {
  const contenido =
    `<p>Quedó registrada tu solicitud para el taller.</p>` +
    `<dl>` +
    `<dt>Plan</dt><dd>${esc(campos.plan)}</dd>` +
    `<dt>Grupo</dt><dd>${esc(campos.grupo)}</dd>` +
    `<dt>Tu correo</dt><dd>${esc(campos.correo)}</dd>` +
    `</dl>` +
    `<p>Cuando el grupo llega a 3 personas te escribo a ese correo para ` +
    `confirmarte el lugar. Si no llega en un par de días, escribime a ` +
    `<a href="mailto:${CORREO_TALLER}">${CORREO_TALLER}</a>.</p>`;
  return pagina(200, "Quedó registrada tu solicitud", contenido);
}

function paginaError(estado, motivo) {
  const contenido =
    `<p>${esc(motivo)}</p>` +
    `<p>Si sigue sin funcionar, escribime a ` +
    `<a href="mailto:${CORREO_TALLER}">${CORREO_TALLER}</a> con el plan y el ` +
    `grupo.</p>`;
  return pagina(estado, "No se pudo registrar tu anotación", contenido);
}

function pagina(estado, titulo, contenido) {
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

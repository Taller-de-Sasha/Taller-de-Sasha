/**
 * Purpose: Resend HTTP email client for the taller's signup worker.
 * Responsibilities: `resendEnviar` posts one message to Resend's API with
 *   Bearer auth — from, to, subject, text and optional html and List-*
 *   headers (mapped into the API's `headers` object); failures map to
 *   {ok:false, detalle} instead of throwing, so the signup flow can treat
 *   email as best-effort; `crearResend` adapts it to the worker env shape.
 * Rationale: OCI Email Delivery accepts mail submitted from Cloudflare
 *   egress (SMTP 250) but never delivers it, while the same message sent
 *   from a residential IP arrives (A/B verificado 2026-12-20); Resend's
 *   HTTP API has no origin dependency and is Workers-native. Same `enviar`
 *   contract as the SMTP client, so the worker swaps transports by env.
 */

const API = "https://api.resend.com/emails";

/**
 * Sends one email through Resend's HTTP API.
 * @param {{ de: string, para: string, asunto: string, texto: string, html?: string, lista?: string }} mensaje
 * @param {typeof fetch} traer
 * @param {string} clave
 * @returns {Promise<{ ok: boolean, detalle: string }>}
 */
export async function resendEnviar(mensaje, traer, clave) {
  const cuerpo = {
    from: `Taller de Sasha <${mensaje.de}>`,
    to: [mensaje.para],
    subject: mensaje.asunto,
    text: mensaje.texto,
  };
  if (mensaje.html !== undefined) cuerpo.html = mensaje.html;
  if (mensaje.lista) {
    cuerpo.headers = {
      "List-Id": mensaje.lista,
      "List-Unsubscribe": "<mailto:taller@saxa.xyz?subject=baja>",
    };
  }
  try {
    const respuesta = await traer(API, {
      method: "POST",
      headers: {
        authorization: `Bearer ${clave}`,
        "content-type": "application/json",
      },
      body: JSON.stringify(cuerpo),
    });
    const detalle = await respuesta.text();
    return respuesta.ok
      ? { ok: true, detalle }
      : { ok: false, detalle: `${respuesta.status} ${detalle}` };
  } catch (error) {
    return { ok: false, detalle: String(error?.message ?? error) };
  }
}

/**
 * Adapter for the worker env: `CORREO.enviar({para, asunto, texto, html,
 * lista})` sends from taller@saxa.xyz through Resend.
 * @param {string} clave
 */
export function crearResend(clave) {
  return {
    async enviar(mensaje) {
      const r = await resendEnviar(mensaje, fetch, clave);
      if (!r.ok) throw new Error(`resend: ${r.detalle}`);
    },
  };
}

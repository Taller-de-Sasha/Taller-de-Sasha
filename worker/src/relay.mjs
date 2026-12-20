/**
 * Purpose: HTTP client for the taller's mail relay (oracle-stream VM behind
 *   a Cloudflare tunnel, relay.saxa.xyz).
 * Responsibilities: `relayEnviar` POSTs one message {para, asunto, texto,
 *   html?, lista?} with Bearer auth to the relay endpoint, which submits it
 *   via OCI SMTP from inside Oracle's network; failures map to
 *   {ok:false, detalle} instead of throwing so the signup flow treats email
 *   as best-effort; `crearRelay` adapts it to the worker env shape.
 * Rationale: OCI Email Delivery accepts mail submitted from Cloudflare
 *   egress (SMTP 250) but silently drops it in delivery, while the same
 *   message from the VM's Oracle-network IP delivers (A/B por minuto,
 *   verificado 2026-12-20). The relay shares the `enviar` contract with the
 *   previous SMTP client, so the handler only knows `CORREO.enviar`.
 */

/**
 * Sends one email through the relay.
 * @param {{ para: string, asunto: string, texto: string, html?: string, lista?: string }} mensaje
 * @param {typeof fetch} traer
 * @param {string} url
 * @param {string} secreto
 * @returns {Promise<{ ok: boolean, detalle: string }>}
 */
export async function relayEnviar(mensaje, traer, url, secreto) {
  try {
    const respuesta = await traer(url, {
      method: "POST",
      headers: {
        authorization: `Bearer ${secreto}`,
        "content-type": "application/json",
      },
      body: JSON.stringify(mensaje),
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
 * Adapter for the worker env: `CORREO.enviar(mensaje)` relays through the
 * VM. @param {string} url @param {string} secreto
 */
export function crearRelay(url, secreto) {
  return {
    async enviar(mensaje) {
      const r = await relayEnviar(mensaje, fetch, url, secreto);
      if (!r.ok) throw new Error(`relay: ${r.detalle}`);
    },
  };
}

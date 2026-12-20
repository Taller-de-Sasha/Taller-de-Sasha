/**
 * Purpose: Minimal client for OCI Email Delivery's REST API, with no
 *   dependencies, for the taller's signup worker.
 * Responsibilities: build OCI "signature version=1" Authorization headers
 *   (RSA-SHA256 over date, (request-target), host and, for bodies,
 *   content-type, content-length and x-content-sha256) and send email through
 *   the /20210231/actions/sendEmail action; export a thin `ociEnviar` so the
 *   worker and the local probes share one implementation.
 * Rationale: the taller already has an OCI account with Email Delivery (the
 *   zone SPF includes rp.oracleemaildelivery.com) and ~/.oci holds the API
 *   key, so visitor confirmations reuse it instead of adding a new vendor.
 *   WebCrypto is available both in Node 22 and in the Workers runtime, so the
 *   same pure functions run in tests, probes and production.
 */

const REGION_HOST = "emaildelivery.us-ashburn-1.oci.oraclecloud.com";

/**
 * Imports a PKCS#8 PEM as an RSA signing key.
 * @param {string} pem
 */
async function importarPem(pem) {
  const der = Buffer.from(
    pem.replace(/-----(BEGIN|END) PRIVATE KEY-----/g, "").replace(/\s+/g, ""),
    "base64",
  );
  return crypto.subtle.importKey(
    "pkcs8",
    der,
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["sign"],
  );
}

/**
 * Builds the Authorization header for one OCI request.
 * @param {{ metodo: string, ruta: string, host?: string, cuerpo?: string, keyId: string, pem: string }} p
 * @returns {Promise<{ authorization: string, date: string, sha256?: string }>}
 */
export async function ociAuthorization(p) {
  const host = p.host ?? REGION_HOST;
  const fecha = new Date().toUTCString();
  const partes = [`date: ${fecha}`, `(request-target): ${p.metodo.toLowerCase()} ${p.ruta}`, `host: ${host}`];
  const cabeceras = ["date", "(request-target)", "host"];
  let sha256;
  if (p.cuerpo !== undefined) {
    const bytes = new TextEncoder().encode(p.cuerpo);
    const digest = await bytesDigest(bytes);
    sha256 = btoa(String.fromCharCode(...digest));
    partes.push(`content-type: application/json`, `content-length: ${bytes.length}`, `x-content-sha256: ${sha256}`);
    cabeceras.push("content-type", "content-length", "x-content-sha256");
  }
  const clave = await importarPem(p.pem);
  const firmaBytes = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", clave, new TextEncoder().encode(partes.join("\n")));
  const firma = btoa(String.fromCharCode(...new Uint8Array(firmaBytes)));
  const authorization =
    `Signature version="1",keyId="${p.keyId}",algorithm="rsa-sha256",` +
    `headers="${cabeceras.join(" ")}",signature="${firma}"`;
  return sha256 === undefined ? { authorization, date: fecha } : { authorization, date: fecha, sha256 };
}

async function bytesDigest(bytes) {
  return new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
}

/**
 * Sends one email through OCI Email Delivery.
 * @param {{ de: string, nombreDe?: string, para: string, asunto: string, texto: string, keyId: string, pem: string, compartimento: string }} p
 * @returns {Promise<{ ok: boolean, estado: number, detalle: string }>}
 */
export async function ociEnviar(p) {
  const ruta = "/20210231/actions/sendEmail";
  const cuerpo = JSON.stringify({
    compartmentId: p.compartimento,
    sender: { email: p.de, name: p.nombreDe ?? "Taller de Sasha" },
    recipients: { to: [{ email: p.para }] },
    subject: p.asunto,
    messageParameters: { text: { body: p.texto } },
  });
  const { authorization, date, sha256 } = await ociAuthorization({
    metodo: "POST",
    ruta,
    cuerpo,
    keyId: p.keyId,
    pem: p.pem,
  });
  const respuesta = await fetch(`https://${REGION_HOST}${ruta}`, {
    method: "POST",
    headers: {
      authorization,
      date,
      "content-type": "application/json",
      "content-length": String(new TextEncoder().encode(cuerpo).length),
      ...(sha256 ? { "x-content-sha256": sha256 } : {}),
    },
    body: cuerpo,
  });
  const detalle = await respuesta.text();
  return { ok: respuesta.ok, estado: respuesta.status, detalle };
}

/**
 * Lists the approved senders of the compartment (probe to validate creds).
 * @param {{ keyId: string, pem: string, compartimento: string }} p
 */
export async function ociRemitentes(p) {
  const ruta = `/20210231/senders?compartmentId=${encodeURIComponent(p.compartimento)}`;
  const { authorization, date } = await ociAuthorization({ metodo: "GET", ruta, keyId: p.keyId, pem: p.pem });
  const respuesta = await fetch(`https://${REGION_HOST}${ruta}`, {
    headers: { authorization, date },
  });
  const cuerpo = await respuesta.json();
  return {
    ok: respuesta.ok,
    estado: respuesta.status,
    remitentes: (cuerpo?.data ?? []).map((s) => ({ email: s.address, estado: s.status })),
    detalle: cuerpo,
  };
}

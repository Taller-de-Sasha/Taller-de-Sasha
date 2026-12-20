/**
 * Purpose: OCI Email Delivery SMTP client for the taller's signup worker,
 *   using the credentials of the 2026-12-11 session (user-level SMTP
 *   credentials, not API keys — the tenancy's IAM policies don't cover
 *   email-family for the API path).
 * Responsibilities: RFC 2047 subject encoding (≤75-char encoded words), and
 *   `smtpEnviar`, a full SMTP dialogue over a Web-streams socket (TLS on
 *   465: EHLO, AUTH PLAIN, MAIL, RCPT, DATA with dot-stuffing, QUIT), with
 *   optional HTML (`mensaje.html` → multipart/alternative, HTML in base64);
 *   plus
 *   `crearSmtp`, the lazy Cloudflare adapter that imports
 *   `cloudflare:sockets` only when a send actually happens so vitest never
 *   resolves it.
 * Rationale: the Workers runtime has no plain SMTP; direct-TLS sockets give
 *   the same path Postfix used in production before, with one implementation
 *   tested against a fake Web-streams socket in vitest.
 */

/** Host and port of OCI Email Delivery's TLS submission endpoint. */
const OCI_SMTP = { host: "smtp.email.us-ashburn-1.oci.oraclecloud.com", puerto: 465 };

/**
 * Encodes a subject as RFC 2047 encoded-words; ASCII text stays plain.
 * Each encoded word stays within the 75-character line limit (48 base64
 * chars per chunk leaves room for the =?UTF-8?B??= wrapper).
 */
export function rfc2047(textoPlano) {
  if (/^[\x20-\x7e]*$/.test(textoPlano)) return textoPlano;
  const bytes = new TextEncoder().encode(textoPlano);
  let binario = "";
  for (const byte of bytes) binario += String.fromCharCode(byte);
  const trozos = btoa(binario).match(/.{1,48}/g) ?? [];
  return trozos.map((trozo) => `=?UTF-8?B?${trozo}?=`).join("\r\n ");
}

/**
 * Body of the DATA payload: text/plain, or multipart/alternative with HTML.
 * `mensaje.lista` (id de lista) agrega List-Id y List-Unsubscribe: Gmail las
 * premia en los correos que un servicio manda a sus suscriptores.
 */
function armarCuerpo(mensaje) {
  const cabeceras =
    `From: Taller de Sasha <${mensaje.de}>\r\n` +
    `To: ${mensaje.para}\r\n` +
    `Subject: ${rfc2047(mensaje.asunto)}\r\n` +
    `Date: ${new Date().toUTCString()}\r\n` +
    `Message-ID: <${crypto.randomUUID().replaceAll("-", "")}@saxa.xyz>\r\n` +
    (mensaje.lista
      ? `List-Id: ${mensaje.lista}\r\n` +
        `List-Unsubscribe: <mailto:taller@saxa.xyz?subject=baja>\r\n`
      : "") +
    `MIME-Version: 1.0\r\n`;
  if (mensaje.html === undefined) {
    return (
      cabeceras +
      `Content-Type: text/plain; charset=utf-8\r\n` +
      `Content-Transfer-Encoding: 8bit\r\n` +
      `\r\n` +
      mensaje.texto +
      `\r\n`
    );
  }
  const limite = "=_" + crypto.randomUUID().replaceAll("-", "");
  const htmlBase64 = btoa(String.fromCharCode(...new TextEncoder().encode(mensaje.html)))
    .match(/.{1,76}/g)
    .join("\r\n");
  return (
    cabeceras +
    `Content-Type: multipart/alternative; boundary="${limite}"\r\n` +
    `\r\n` +
    `--${limite}\r\n` +
    `Content-Type: text/plain; charset=utf-8\r\n` +
    `Content-Transfer-Encoding: 8bit\r\n` +
    `\r\n` +
    mensaje.texto +
    `\r\n` +
    `--${limite}\r\n` +
    `Content-Type: text/html; charset=utf-8\r\n` +
    `Content-Transfer-Encoding: base64\r\n` +
    `\r\n` +
    htmlBase64 +
    `\r\n` +
    `--${limite}--\r\n`
  );
}

/**
 * Runs one SMTP send over `abrir()` (returns {readable, writable, close}).
 * @param {{ de: string, para: string, asunto: string, texto: string, html?: string, lista?: string }} mensaje
 * @param {() => Promise<{readable: ReadableStream, writable: WritableStream, close(): void}>} abrir
 * @param {{ host?: string, puerto?: number, usuario: string, clave: string }} conexion
 * @returns {Promise<{ ok: boolean, detalle: string }>}
 */
export async function smtpEnviar(mensaje, abrir, conexion) {
  const socket = await abrir();
  const lector = socket.readable.getReader();
  const escritor = socket.writable.getWriter();
  const decodificador = new TextDecoder();
  let sobra = "";
  let ultima = "";
  const escribir = async (linea) => escritor.write(new TextEncoder().encode(linea));
  const leerHasta = async (codigo) => {
    // lee líneas hasta una cuyo código final sea `codigo` (los "250-..." son
    // continuación del mismo reply).
    for (;;) {
      let fin;
      while ((fin = sobra.indexOf("\r\n")) === -1) {
        const { done, value } = await lector.read();
        if (done) return false;
        sobra += decodificador.decode(value, { stream: true });
      }
      const linea = sobra.slice(0, fin);
      sobra = sobra.slice(fin + 2);
      if (linea.startsWith(codigo + "-")) continue;
      if (linea.startsWith(codigo + " ") || linea === codigo) {
        ultima = linea;
        return true;
      }
      ultima = linea;
      return false;
    }
  };
  try {
    if (!(await leerHasta("220"))) return { ok: false, detalle: ultima };
    await escribir(`EHLO taller.saxa.xyz\r\n`);
    if (!(await leerHasta("250"))) return { ok: false, detalle: ultima };
    const inicial = `\0${conexion.usuario}\0${conexion.clave}`;
    let cruda = "";
    for (const byte of new TextEncoder().encode(inicial)) cruda += String.fromCharCode(byte);
    await escribir(`AUTH PLAIN ${btoa(cruda)}\r\n`);
    if (!(await leerHasta("235"))) return { ok: false, detalle: ultima };
    await escribir(`MAIL FROM:<${mensaje.de}>\r\n`);
    if (!(await leerHasta("250"))) return { ok: false, detalle: ultima };
    await escribir(`RCPT TO:<${mensaje.para}>\r\n`);
    if (!(await leerHasta("250"))) return { ok: false, detalle: ultima };
    await escribir(`DATA\r\n`);
    if (!(await leerHasta("354"))) return { ok: false, detalle: ultima };
    // Dot-stuffing: en DATA, una línea que empieza con "." se dobla.
    const cuerpo = armarCuerpo(mensaje).replace(/(^|\r\n)\./g, "$1..") + "\r\n.\r\n";
    await escribir(cuerpo);
    if (!(await leerHasta("250"))) return { ok: false, detalle: ultima };
    await escribir(`QUIT\r\n`);
    await leerHasta("221");
    return { ok: true, detalle: ultima };
  } finally {
    try {
      await escritor.close();
    } catch {}
    try {
      socket.close();
    } catch {}
  }
}

/**
 * Adapter for the worker env: `SMTP.enviar({para, asunto, texto})` sends from
 * the taller's approved sender through OCI's TLS endpoint. `cloudflare:sockets`
 * is imported lazily so bundlers/tests without the Workers runtime never
 * resolve it. Returns null-shaped failures — callers treat it as best-effort.
 * @param {{ usuario: string, clave: string }} credenciales
 */
export function crearSmtp(credenciales) {
  return {
    async enviar({ para, asunto, texto }) {
      const { connect } = await import("cloudflare:sockets");
      const socket = connect(
        { hostname: OCI_SMTP.host, port: OCI_SMTP.puerto },
        { secureTransport: "on", allowHalfOpen: false },
      );
      const r = await smtpEnviar({ de: "taller@saxa.xyz", para, asunto, texto }, () => socket, {
        ...OCI_SMTP,
        ...credenciales,
      });
      if (!r.ok) throw new Error(`smtp: ${r.detalle}`);
    },
  };
}

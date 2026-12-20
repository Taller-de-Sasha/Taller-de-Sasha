/**
 * Purpose: Contract tests for the OCI SMTP client (worker/src/smtp.mjs) and
 *   the visitor-confirmation behavior of the signup worker.
 * Responsibilities: pin the SMTP dialogue (TLS port 465, EHLO, AUTH PLAIN,
 *   MAIL/RCPT/DATA, RFC 2047 subject, QUIT) against a fake Web-streams socket,
 *   and pin that `/api/anotarme` and `/api/suscribirme` send one confirmation
 *   to the visitor only on the first insert, best-effort (a send failure
 *   still answers success). No real sockets, no network.
 * Rationale: the delivery path proven locally on 2026-12-20 (SMTP credentials
 *   from the 2026-12-11 session; API-key IAM is NOT usable for this tenancy)
 *   must keep working: the dialogue tests fail if any command or expected
 *   reply code drifts, and the handler tests fail if confirmations duplicate
 *   or leak a failure to the visitor.
 */

import { describe, expect, it } from "vitest";
import { smtpEnviar, rfc2047 } from "../worker/src/smtp.mjs";
import { manejarFormulario } from "../worker/src/index.js";
import { ANOTARME_HTML, BOLETIN_HTML } from "../worker/src/correos.mjs";

/** Collects what the client writes; replays scripted replies per command. */
class SocketFalso {
  escritos: string[] = [];
  private cola = "";
  private respuestas: string[] = [];
  /** One line per expected server reply, in dialogue order. */
  guion(lineas: string[]) {
    this.respuestas = lineas;
  }
  async abrir() {
    return {
      readable: new ReadableStream<Uint8Array>({
        start: (controlador) => {
          for (const linea of this.respuestas) {
            controlador.enqueue(new TextEncoder().encode(linea + "\r\n"));
          }
          controlador.close();
        },
      }),
      writable: new WritableStream<Uint8Array>({
        write: (trozo) => {
          this.escritos.push(new TextDecoder().decode(trozo));
        },
      }),
      close: () => {},
    };
  }
  contenido() {
    return this.escritos.join("");
  }
}

const CONEXION = { host: "smtp.test", puerto: 465, usuario: "u@t.id.com", clave: "p" };
const MENSAJE = {
  de: "taller@saxa.xyz",
  para: "ada@example.com",
  asunto: "Recibimos tu anotación",
  texto: "Gracias por anotarte.",
};

describe("rfc2047", () => {
  it("troza el asunto en encoded words de ≤75 caracteres", () => {
    const asunto = "Recibimos tu anotación: Plan de 3 meses (12 encuentros) · Miércoles 19 hs";
    const palabras = rfc2047(asunto).match(/=\?UTF-8\?B\?[^?]+\?=/g) ?? [];
    expect(palabras.length).toBeGreaterThan(1);
    for (const palabra of palabras) expect(palabra.length).toBeLessThanOrEqual(75);
    expect(rfc2047("sin acentos")).toBe("sin acentos");
  });
});

describe("smtpEnviar", () => {
  it(" EHLO → AUTH PLAIN → MAIL → RCPT → DATA con asunto codificado → QUIT", async () => {
    const socket = new SocketFalso();
    socket.guion(["220 smtp.test listo", "250-hola", "250 AUTH PLAIN", "235 autenticado", "250 ok", "250 ok", "354 mandá el cuerpo", "250 aceptado", "221 chau"]);
    const r = await smtpEnviar(MENSAJE, socket.abrir.bind(socket), CONEXION);
    expect(r.ok).toBe(true);
    const escrito = socket.contenido();
    expect(escrito).toContain("EHLO taller.saxa.xyz\r\n");
    expect(escrito).toMatch(/^AUTH PLAIN [A-Za-z0-9+/=]+\r\n/m);
    // AUTH PLAIN codifica \0usuario\0clave
    const credencial = escrito.match(/^AUTH PLAIN ([A-Za-z0-9+/=]+)\r\n/m)![1];
    expect(atob(credencial)).toBe("\0" + CONEXION.usuario + "\0" + CONEXION.clave);
    expect(escrito).toContain("MAIL FROM:<taller@saxa.xyz>\r\n");
    expect(escrito).toContain("RCPT TO:<ada@example.com>\r\n");
    expect(escrito).toContain("DATA\r\n");
    expect(escrito).toContain("From: Taller de Sasha <taller@saxa.xyz>\r\n");
    expect(escrito).toContain("To: ada@example.com\r\n");
    expect(escrito).toMatch(/^Message-ID: <[0-9a-f]{32}@saxa\.xyz>\r\n/m);
    expect(escrito).toContain("Subject: =?UTF-8?B?");
    expect(escrito).toContain("Gracias por anotarte.");
    expect(escrito).toContain("\r\n.\r\n");
    expect(escrito).toContain("QUIT\r\n");
  });

  it("asunto sin acentos va como texto plano (sin encoded words)", async () => {
    const socket = new SocketFalso();
    socket.guion(["220 ok", "250 ok", "235 ok", "250 ok", "250 ok", "354 ok", "250 ok", "221 ok"]);
    await smtpEnviar({ ...MENSAJE, asunto: "Recibimos tu suscripcion" }, socket.abrir.bind(socket), CONEXION);
    expect(socket.contenido()).toContain("Subject: Recibimos tu suscripcion\r\n");
  });

  it("con html va multipart/alternative con la parte HTML en base64", async () => {
    const socket = new SocketFalso();
    socket.guion(["220 ok", "250 ok", "235 ok", "250 ok", "250 ok", "354 ok", "250 ok", "221 ok"]);
    const r = await smtpEnviar(
      { ...MENSAJE, html: "<html><body><p>hola</p></body></html>", lista: "Boletín <boletin.taller.saxa.xyz>" },
      socket.abrir.bind(socket),
      CONEXION,
    );
    expect(r.ok).toBe(true);
    const escrito = socket.contenido();
    expect(escrito).toContain('Content-Type: multipart/alternative; boundary="=_');
    expect(escrito).toContain("List-Id: Boletín <boletin.taller.saxa.xyz>\r\n");
    expect(escrito).toContain("List-Unsubscribe: <mailto:taller@saxa.xyz?subject=baja>\r\n");
    expect(escrito).toContain("Content-Type: text/plain; charset=utf-8");
    expect(escrito).toContain("Content-Type: text/html; charset=utf-8");
    expect(escrito).toContain("Content-Transfer-Encoding: base64");
    const htmlCodificado = escrito.match(/Content-Transfer-Encoding: base64\r\n\r\n([A-Za-z0-9+/=\r\n]+)\r\n--=/)![1];
    expect(Buffer.from(htmlCodificado.replace(/\r\n/g, ""), "base64").toString()).toContain("<p>hola</p>");
    expect(escrito).toContain("\r\n.\r\n");
  });

  it("una respuesta inesperada corta el diálogo y reporta el error", async () => {
    const socket = new SocketFalso();
    socket.guion(["220 ok", "550 relay denegado"]);
    const r = await smtpEnviar(MENSAJE, socket.abrir.bind(socket), CONEXION);
    expect(r.ok).toBe(false);
    expect(r.detalle).toContain("550");
  });
});

describe("plantillas MJML compiladas", () => {
  it("los placeholders sobreviven la compilación", () => {
    expect(ANOTARME_HTML).toContain("{{plan}}");
    expect(ANOTARME_HTML).toContain("{{grupo}}");
    expect(BOLETIN_HTML).toContain("{{correo}}");
  });
});

describe("confirmación al visitante", () => {
  const post = (ruta: string, campos: Record<string, string>) =>
    new Request(`https://taller.saxa.xyz${ruta}`, {
      method: "POST",
      body: new URLSearchParams({ empresa: "", ...campos }).toString(),
      headers: { "content-type": "application/x-www-form-urlencoded" },
    });

  /** Igual que D1Stub: anotaciones indexa por (correo, plan); boletín por correo. */
  class D1Confirm {
    filas = new Map<string, { intentos: number }>();
    prepare(sql: string) {
      const db = this;
      return {
        bind(...args: unknown[]) {
          const tabla = /(?:INSERT INTO|FROM) (\w+)/.exec(sql)![1];
          const claveInsertar = tabla === "anotaciones" ? `${args[3]}|${args[0]}` : `${tabla}|${args[0]}`;
          const claveBuscar = tabla === "anotaciones" ? `${args[0]}|${args[1]}` : `${tabla}|${args[0]}`;
          return {
            async first() {
              if (sql.includes("SELECT COUNT(*)")) return { n: 0 };
              if (sql.startsWith("SELECT intentos")) return db.filas.get(claveBuscar) ?? null;
              return null;
            },
            async run() {
              if (sql.startsWith("INSERT INTO")) db.filas.set(claveInsertar, { intentos: 1 });
            },
          };
        },
      };
    }
  }

  const smtpFalso = () => ({
    mensajes: [] as { para: string; asunto: string; texto: string }[],
    fallar: false,
    async enviar(m: { para: string; asunto: string; texto: string }) {
      if (this.fallar) throw new Error("smtp caído");
      this.mensajes.push(m);
    },
  });

  it("anotarme manda confirmación al visitante solo en el primer registro", async () => {
    const db = new D1Confirm();
    const smtp = smtpFalso();
    await manejarFormulario(
      post("/api/anotarme", { plan: "1 mes", grupo: "Lunes 19 hs", nombre: "Ada", correo: "ada@example.com", armar: "" }),
      { DB: db, SMTP: smtp },
    );
    const segunda = await manejarFormulario(
      post("/api/anotarme", { plan: "1 mes", grupo: "Lunes 19 hs", nombre: "Ada", correo: "ada@example.com", armar: "" }),
      { DB: db, SMTP: smtp },
    );
    // aviso interno + confirmación al visitante
    expect(smtp.mensajes).toHaveLength(2);
    expect(smtp.mensajes[1].para).toBe("ada@example.com");
    expect(smtp.mensajes[1].asunto).toContain("Recibimos tu anotación");
    expect(smtp.mensajes[1].texto).toContain("taller@saxa.xyz");
    expect(smtp.mensajes[1].html).toContain("Quedó registrada tu anotación");
    expect(smtp.mensajes[1].html).toContain("1 mes");
    expect(segunda.status).toBe(200);
  });

  it("suscribirme confirma con el asunto del boletín", async () => {
    const db = new D1Confirm();
    const smtp = smtpFalso();
    const r = await manejarFormulario(
      post("/api/suscribirme", { nombre: "Ada", correo: "ada@example.com" }),
      { DB: db, SMTP: smtp },
    );
    expect(r.status).toBe(200);
    expect(smtp.mensajes[1].asunto).toContain("boletín");
  });

  it("los valores del formulario van escapados en el HTML", async () => {
    const db = new D1Confirm();
    const smtp = smtpFalso();
    await manejarFormulario(
      post("/api/anotarme", { plan: "1 mes", grupo: "Lunes 19 hs", nombre: 'Ada <script>alert(1)</script>', correo: "ada@example.com", armar: "" }),
      { DB: db, SMTP: smtp },
    );
    expect(smtp.mensajes[1].html).not.toContain("<script>");
    expect(smtp.mensajes[1].html).toContain("&lt;script&gt;");
    expect(smtp.mensajes[1].texto).toContain("<script>"); // el texto plano va sin escapar
  });

  it("si el SMTP falla, la página de éxito no cambia", async () => {
    const db = new D1Confirm();
    const smtp = { ...smtpFalso(), fallar: true };
    const r = await manejarFormulario(
      post("/api/anotarme", { plan: "1 mes", grupo: "Lunes 19 hs", nombre: "Ada", correo: "ada@example.com", armar: "" }),
      { DB: db, SMTP: smtp },
    );
    expect(r.status).toBe(200);
    expect(await r.text()).toContain("Quedó registrada tu solicitud");
  });
});

/** Stub del aviso interno (importado desde el otro suite por convención). */
class EmailStub {
  messages: unknown[] = [];
  async send(m: unknown) {
    this.messages.push(m);
  }
}

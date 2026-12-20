/**
 * Purpose: Contract tests for the signup Worker handler (worker/src/index.js).
 * Responsibilities: pin every behavior of the `anotarse` spec delta — valid
 *   signup (row + email), idempotent re-submission (one row, counter, no second
 *   email), honeypot, catalog/format/size validation, IP rate limit, method and
 *   origin checks, best-effort notification — and the boletín subscription
 *   endpoint — against a pure dispatcher with a D1 stub and an email stub.
 *   No Miniflare, no network.
 * Rationale: the dispatcher receives `env` injected (`DB`,
 *   the relay client), so the suite stays a one-second vitest run and the
 *   Workers-only globals (EmailMessage) are never needed here.
 */

import { describe, expect, it } from "vitest";
import { manejarFormulario, PLANES, GRUPOS } from "../worker/src/index.js";

const PLAN_MES = "1 mes";
const PLAN_TRES = "Plan de 3 meses (12 encuentros)";
const GRUPO_LUNES = "Lunes 19 hs";
const GRUPO_MIERCOLES = "Miércoles 19 hs (para quienes programan)";

/**
 * D1 stub with just enough semantics for the two statements the handler uses:
 * the rate-limit SELECT COUNT and the INSERT … ON CONFLICT upsert, which this
 * stub actually folds into one row per unique key (with an intentos counter).
 */
class D1Stub {
  inserts: { sql: string; args: unknown[] }[] = [];
  filas = new Map<string, { args: unknown[]; intentos: number }>();
  cuenta = 0;
  prepare(sql: string) {
    const db = this;
    return {
      bind(...args: unknown[]) {
        return {
          async first() {
            if (sql.includes("SELECT COUNT(*)")) return { n: db.cuenta };
            if (sql.startsWith("SELECT intentos")) {
              const fila = db.filas.get(db.clave(sql, args));
              return fila ? { intentos: fila.intentos } : null;
            }
            return null;
          },
          async run() {
            if (!sql.startsWith("INSERT INTO")) return;
            db.inserts.push({ sql, args });
            const clave = db.clave(sql, args);
            const existente = db.filas.get(clave);
            if (existente) {
              existente.intentos += 1;
              existente.args = args;
            } else {
              db.filas.set(clave, { args, intentos: 1 });
            }
          },
        };
      },
    };
  }
  /** Unique key of the row an INSERT/SELECT targets, per table shape. */
  clave(sql: string, args: unknown[]) {
    const tabla = /(?:INSERT INTO|FROM) (\w+)/.exec(sql)![1];
    if (tabla === "anotaciones") {
      // INSERT bind: (plan, grupo, nombre, correo, …) · buscar bind: (correo, plan)
      return sql.startsWith("INSERT INTO")
        ? `anotaciones|${args[3]}|${args[0]}`
        : `anotaciones|${args[0]}|${args[1]}`;
    }
    return `${tabla}|${args[0]}`; // correo
  }
}

/**
 * CORREO stub: records every send (aviso interno y confirmación al visitante
 * salen por el mismo cliente).
 */
class EmailStub {
  mensajes: { para: string; asunto: string; texto: string; html?: string }[] = [];
  fallar = false;
  async enviar(m: { para: string; asunto: string; texto: string; html?: string }) {
    if (this.fallar) throw new Error("smtp falló");
    this.mensajes.push(m);
  }
}

const post = (ruta: string, campos: Record<string, string>, extra: HeadersInit = {}) =>
  new Request(`https://taller.saxa.xyz${ruta}`, {
    method: "POST",
    body: new URLSearchParams(campos).toString(),
    headers: { "content-type": "application/x-www-form-urlencoded", ...extra },
  });

type Env = { DB: D1Stub; CORREO?: EmailStub };

const anotarme = (campos: Record<string, string> = {}, extra: HeadersInit = {}) =>
  post(
    "/api/anotarme",
    {
      plan: PLAN_MES,
      grupo: GRUPO_LUNES,
      nombre: "Ada",
      correo: "ada@example.com",
      armar: "",
      empresa: "",
      ...campos,
    },
    extra,
  );

const boletin = (campos: Record<string, string> = {}, extra: HeadersInit = {}) =>
  post(
    "/api/suscribirme",
    {
      nombre: "Ada",
      correo: "ada@example.com",
      empresa: "",
      ...campos,
    },
    extra,
  );

describe("/api/anotarme", () => {
  it("registra una inscripción válida: fila, aviso y página de éxito", async () => {
    const db = new D1Stub();
    const email = new EmailStub();
    const r = await manejarFormulario(anotarme(), { DB: db, CORREO: email });
    expect(r.status).toBe(200);
    expect(r.headers.get("content-type")?.includes("text/html")).toBe(true);
    const cuerpo = await r.text();
    expect(cuerpo).toContain("Quedó registrada tu solicitud");
    expect(cuerpo).toContain(PLAN_MES);
    expect(cuerpo).toContain(GRUPO_LUNES);
    expect(cuerpo).toContain("ada@example.com");
    expect(cuerpo).not.toMatch(/<script/i);
    expect(db.filas.size).toBe(1);
    expect(db.inserts[0].args).toEqual([
      PLAN_MES,
      GRUPO_LUNES,
      "Ada",
      "ada@example.com",
      null,
      expect.any(String),
      expect.any(String),
    ]);
    // Dos correos: primero el aviso a taller@saxa.xyz, luego la confirmación
    // al visitante.
    expect(email.mensajes).toHaveLength(2);
    const aviso = email.mensajes[0];
    expect(aviso.para).toBe("taller@saxa.xyz");
    // Asunto corto (sin plegado); plan y grupo van en el cuerpo.
    expect(aviso.asunto).toBe("Nueva anotación");
    expect(aviso.texto).toContain(PLAN_MES);
    expect(aviso.texto).toContain(GRUPO_LUNES);
    expect(aviso.texto).toContain("Ada");
    expect(aviso.texto).toContain("ada@example.com");
    const confirmacion = email.mensajes[1];
    expect(confirmacion.para).toBe("ada@example.com");
    expect(confirmacion.html).toContain(PLAN_MES);
    // Cabeceras List-* para Gmail (la primera vez que un destino externo
    // recibe estos correos, conviene toda la señal posible).
    // ASCII puro: los headers no llevan UTF-8 crudo (RFC 5322).
    expect(confirmacion.lista).toBe("<taller.saxa.xyz>");
  });

  it("el catálogo tiene el plan de 3 meses y los tres grupos", () => {
    expect(PLANES).toContain(PLAN_TRES);
    expect(GRUPOS).toContain(GRUPO_MIERCOLES);
    expect(GRUPOS).toContain("Miércoles 10 hs");
  });

  it("re-anotación igual: una fila, intentos 2, sin segundo aviso ni confirmación", async () => {
    const db = new D1Stub();
    const email = new EmailStub();
    await manejarFormulario(anotarme(), { DB: db, CORREO: email });
    const r = await manejarFormulario(anotarme(), { DB: db, CORREO: email });
    expect(r.status).toBe(200);
    expect(await r.text()).toContain("ya estaba registrada");
    expect(db.filas.size).toBe(1);
    expect([...db.filas.values()][0].intentos).toBe(2);
    expect(email.mensajes).toHaveLength(2);
  });

  it("re-anotación con otro grupo: la fila queda con el último grupo", async () => {
    const db = new D1Stub();
    const email = new EmailStub();
    await manejarFormulario(anotarme(), { DB: db, CORREO: email });
    await manejarFormulario(anotarme({ grupo: GRUPO_MIERCOLES }), { DB: db, CORREO: email });
    expect(db.filas.size).toBe(1);
    expect([...db.filas.values()][0].args[1]).toBe(GRUPO_MIERCOLES);
    expect(email.mensajes).toHaveLength(2);
  });

  it("misma persona con MAYÚSCULAS en el correo no duplica fila", async () => {
    const db = new D1Stub();
    const email = new EmailStub();
    await manejarFormulario(anotarme(), { DB: db, CORREO: email });
    await manejarFormulario(anotarme({ correo: "ADA@EXAMPLE.COM" }), { DB: db, CORREO: email });
    expect(db.filas.size).toBe(1);
  });

  it("a los 10 intentos de la misma fila responde 429 y no escribe", async () => {
    const db = new D1Stub();
    const email = new EmailStub();
    await manejarFormulario(anotarme(), { DB: db, CORREO: email });
    for (let i = 0; i < 9; i++) {
      await manejarFormulario(anotarme(), { DB: db, CORREO: email });
    }
    expect([...db.filas.values()][0].intentos).toBe(10);
    const r = await manejarFormulario(anotarme(), { DB: db, CORREO: email });
    expect(r.status).toBe(429);
    expect([...db.filas.values()][0].intentos).toBe(10);
    expect(db.inserts).toHaveLength(10);
  });

  it("trampa llena: página de éxito sin fila ni aviso", async () => {
    const db = new D1Stub();
    const email = new EmailStub();
    const r = await manejarFormulario(anotarme({ empresa: "seo-bot" }), { DB: db, CORREO: email });
    expect(r.status).toBe(200);
    expect(await r.text()).toContain("Quedó registrada tu solicitud");
    expect(db.filas.size).toBe(0);
    expect(email.mensajes).toHaveLength(0);
  });

  it.each([
    ["plan", { plan: "plan vip" }],
    ["grupo", { grupo: "Viernes 3 hs" }],
    ["correo", { correo: "no-es-un-correo" }],
    ["nombre vacío", { nombre: "" }],
    ["nombre largo", { nombre: "x".repeat(101) }],
    ["armar largo", { armar: "x".repeat(301) }],
  ])("%s invalida con 400 y sin fila", async (_nombre, campos) => {
    const db = new D1Stub();
    const email = new EmailStub();
    const r = await manejarFormulario(anotarme(campos), { DB: db, CORREO: email });
    expect(r.status).toBe(400);
    expect(await r.text()).toContain("taller@saxa.xyz");
    expect(db.filas.size).toBe(0);
    expect(email.mensajes).toHaveLength(0);
  });

  it("quinta inscripción en la ventana: 429 sin fila", async () => {
    const db = new D1Stub();
    const email = new EmailStub();
    db.cuenta = 5;
    const r = await manejarFormulario(anotarme(), { DB: db, CORREO: email });
    expect(r.status).toBe(429);
    expect(db.filas.size).toBe(0);
    expect(email.mensajes).toHaveLength(0);
  });

  it("GET responde 405", async () => {
    const r = await manejarFormulario(
      new Request("https://taller.saxa.xyz/api/anotarme"),
      { DB: new D1Stub(), CORREO: new EmailStub() },
    );
    expect(r.status).toBe(405);
  });

  it("origen ajeno responde 403 sin fila; origen propio pasa", async () => {
    const db = new D1Stub();
    const ajeno = await manejarFormulario(
      anotarme({}, { origin: "https://mal.example" }),
      { DB: db, CORREO: new EmailStub() },
    );
    expect(ajeno.status).toBe(403);
    expect(db.filas.size).toBe(0);
    const propio = await manejarFormulario(
      anotarme({}, { origin: "https://taller.saxa.xyz" }),
      { DB: db, CORREO: new EmailStub() },
    );
    expect(propio.status).toBe(200);
  });

  it("si el aviso falla, la fila queda y la respuesta es de éxito", async () => {
    const db = new D1Stub();
    const email = new EmailStub();
    email.fallar = true;
    const r = await manejarFormulario(anotarme(), { DB: db, CORREO: email });
    expect(r.status).toBe(200);
    expect(await r.text()).toContain("Quedó registrada tu solicitud");
    expect(db.filas.size).toBe(1);
  });

  it("sin env.CORREO: la fila queda y la página es de éxito, sin correos", async () => {
    const db = new D1Stub();
    const r = await manejarFormulario(anotarme(), { DB: db } as Env);
    expect(r.status).toBe(200);
    expect(await r.text()).toContain("Quedó registrada tu solicitud");
    expect(db.filas.size).toBe(1);
  });
});

describe("/api/suscribirme", () => {
  it("registra la suscripción: fila, aviso y página de éxito", async () => {
    const db = new D1Stub();
    const email = new EmailStub();
    const r = await manejarFormulario(boletin(), { DB: db, CORREO: email });
    expect(r.status).toBe(200);
    const cuerpo = await r.text();
    expect(cuerpo).toContain("Quedaste suscripta al boletín");
    expect(cuerpo).toContain("ada@example.com");
    expect(r.headers.get("content-type")?.includes("text/html")).toBe(true);
    expect(db.filas.size).toBe(1);
    expect(db.inserts[0].args).toEqual([
      "ada@example.com",
      "Ada",
      expect.any(String),
      expect.any(String),
    ]);
    expect(email.mensajes).toHaveLength(2);
    expect(email.mensajes[0].para).toBe("taller@saxa.xyz");
    expect(email.mensajes[0].asunto).toBe("Nueva suscripción al boletín");
    // Confirmación con asunto corto (sin plegado): un único encoded word.
    expect(email.mensajes[1].asunto).toBe("Recibimos tu suscripción al boletín");
    expect(email.mensajes[0].texto).toContain("ada@example.com");
    expect(email.mensajes[1].para).toBe("ada@example.com");
  });

  it("el nombre es opcional", async () => {
    const db = new D1Stub();
    const email = new EmailStub();
    const r = await manejarFormulario(boletin({ nombre: "" }), { DB: db, CORREO: email });
    expect(r.status).toBe(200);
    expect(db.inserts[0].args[1]).toBeNull();
  });

  it("re-suscripción: una fila, intentos 2, sin segundo aviso", async () => {
    const db = new D1Stub();
    const email = new EmailStub();
    await manejarFormulario(boletin(), { DB: db, CORREO: email });
    const r = await manejarFormulario(boletin(), { DB: db, CORREO: email });
    expect(r.status).toBe(200);
    expect(await r.text()).toContain("ya estaba registrada");
    expect(db.filas.size).toBe(1);
    expect([...db.filas.values()][0].intentos).toBe(2);
    expect(email.mensajes).toHaveLength(2);
  });

  it("trampa, correo inválido y origen ajeno no registran nada", async () => {
    const db = new D1Stub();
    const email = new EmailStub();
    const trampa = await manejarFormulario(boletin({ empresa: "bot" }), { DB: db, CORREO: email });
    expect(trampa.status).toBe(200);
    const invalido = await manejarFormulario(boletin({ correo: "nope" }), { DB: db, CORREO: email });
    expect(invalido.status).toBe(400);
    const ajeno = await manejarFormulario(
      boletin({}, { origin: "https://mal.example" }),
      { DB: db, CORREO: email },
    );
    expect(ajeno.status).toBe(403);
    expect(db.filas.size).toBe(0);
    expect(email.mensajes).toHaveLength(0);
  });

  it("límite por IP y método", async () => {
    const db = new D1Stub();
    const email = new EmailStub();
    db.cuenta = 5;
    const limitado = await manejarFormulario(boletin(), { DB: db, CORREO: email });
    expect(limitado.status).toBe(429);
    const get = await manejarFormulario(
      new Request("https://taller.saxa.xyz/api/suscribirme"),
      { DB: db, CORREO: email },
    );
    expect(get.status).toBe(405);
  });
});

/**
 * Purpose: Contract tests for the signup Worker handler (worker/src/index.js).
 * Responsibilities: pin every behavior of the `anotarse` spec delta — valid
 *   signup (row + email), honeypot, catalog/format/size validation, IP rate
 *   limit, method and origin checks, best-effort notification — against a pure
 *   handler with a D1 stub and an email stub. No Miniflare, no network.
 * Rationale: the handler receives `env` injected (`DB`, `NOTIFICACIONES`), so
 *   the suite stays a one-second vitest run and the Workers-only globals
 *   (EmailMessage) are never needed here.
 */

import { describe, expect, it } from "vitest";
import { handleAnotarme, PLANES, GRUPOS } from "../worker/src/index.js";

const PLAN_MES = "1 mes";
const PLAN_TRES = "Plan de 3 meses (12 encuentros)";
const GRUPO_LUNES = "Lunes 19 hs";

/** D1 stub: records run() inserts, lets tests preset the rate-limit count. */
class D1Stub {
  inserts: { sql: string; args: unknown[] }[] = [];
  cuenta = 0;
  prepare(sql: string) {
    const stub = this;
    return {
      bind(...args: unknown[]) {
        return {
          async first() {
            return { n: stub.cuenta };
          },
          async run() {
            stub.inserts.push({ sql, args });
          },
        };
      },
    };
  }
}

/** Email stub: records what the handler tried to send. */
class EmailStub {
  messages: { from: string; to: string; subject: string; raw: string }[] = [];
  fallar = false;
  async send(message: { from: string; to: string; subject: string; raw: string }) {
    if (this.fallar) throw new Error("send falló");
    this.messages.push(message);
  }
}

const form = (campos: Record<string, string>, extra: HeadersInit = {}) =>
  new Request("https://taller.saxa.xyz/api/anotarme", {
    method: "POST",
    body: new URLSearchParams(campos).toString(),
    headers: { "content-type": "application/x-www-form-urlencoded", ...extra },
  });

const valido = (campos: Record<string, string> = {}, extra: HeadersInit = {}) =>
  form(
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

describe("handleAnotarme", () => {
  it("registra una inscripción válida: fila, aviso y página de éxito", async () => {
    const db = new D1Stub();
    const email = new EmailStub();
    const r = await handleAnotarme(valido(), { DB: db, NOTIFICACIONES: email });
    expect(r.status).toBe(200);
    expect(r.headers.get("content-type")?.includes("text/html")).toBe(true);
    const cuerpo = await r.text();
    expect(cuerpo).toContain("Quedó registrada tu solicitud");
    expect(cuerpo).toContain(PLAN_MES);
    expect(cuerpo).toContain(GRUPO_LUNES);
    expect(cuerpo).toContain("ada@example.com");
    expect(cuerpo).not.toMatch(/<script/i);
    expect(db.inserts).toHaveLength(1);
    expect(db.inserts[0].args).toEqual([
      PLAN_MES,
      GRUPO_LUNES,
      "Ada",
      "ada@example.com",
      null,
      expect.any(String),
      expect.any(String),
    ]);
    expect(email.messages).toHaveLength(1);
    const aviso = email.messages[0];
    expect(aviso.to).toBe("taller@saxa.xyz");
    expect(aviso.subject).toBe(`Nueva anotación: ${PLAN_MES} · ${GRUPO_LUNES}`);
    expect(aviso.raw).toContain("Ada");
    expect(aviso.raw).toContain("ada@example.com");
  });

  it("el plan de 3 meses también está en el catálogo", () => {
    expect(PLANES).toContain(PLAN_TRES);
    expect(GRUPOS).toContain("Miércoles 19 hs (para quienes programan)");
  });

  it("trampa llena: página de éxito sin fila ni aviso", async () => {
    const db = new D1Stub();
    const email = new EmailStub();
    const r = await handleAnotarme(valido({ empresa: "seo-bot" }), { DB: db, NOTIFICACIONES: email });
    expect(r.status).toBe(200);
    expect(await r.text()).toContain("Quedó registrada tu solicitud");
    expect(db.inserts).toHaveLength(0);
    expect(email.messages).toHaveLength(0);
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
    const r = await handleAnotarme(valido(campos), { DB: db, NOTIFICACIONES: email });
    expect(r.status).toBe(400);
    const cuerpo = await r.text();
    expect(cuerpo).toContain("taller@saxa.xyz");
    expect(db.inserts).toHaveLength(0);
    expect(email.messages).toHaveLength(0);
  });

  it("quinta inscripción en la ventana: 429 sin fila", async () => {
    const db = new D1Stub();
    const email = new EmailStub();
    db.cuenta = 5;
    const r = await handleAnotarme(valido(), { DB: db, NOTIFICACIONES: email });
    expect(r.status).toBe(429);
    expect(db.inserts).toHaveLength(0);
    expect(email.messages).toHaveLength(0);
  });

  it("GET responde 405", async () => {
    const r = await handleAnotarme(
      new Request("https://taller.saxa.xyz/api/anotarme"),
      { DB: new D1Stub(), NOTIFICACIONES: new EmailStub() },
    );
    expect(r.status).toBe(405);
  });

  it("origen ajeno responde 403 sin fila", async () => {
    const db = new D1Stub();
    const r = await handleAnotarme(
      valido({}, { origin: "https://mal.example" }),
      { DB: db, NOTIFICACIONES: new EmailStub() },
    );
    expect(r.status).toBe(403);
    expect(db.inserts).toHaveLength(0);
  });

  it("origin propio y referer propio pasan", async () => {
    const db = new D1Stub();
    const r = await handleAnotarme(
      valido({}, { origin: "https://taller.saxa.xyz" }),
      { DB: db, NOTIFICACIONES: new EmailStub() },
    );
    expect(r.status).toBe(200);
  });

  it("si el aviso falla, la fila queda y la respuesta es de éxito", async () => {
    const db = new D1Stub();
    const email = new EmailStub();
    email.fallar = true;
    const r = await handleAnotarme(valido(), { DB: db, NOTIFICACIONES: email });
    expect(r.status).toBe(200);
    expect(await r.text()).toContain("Quedó registrada tu solicitud");
    expect(db.inserts).toHaveLength(1);
  });
});

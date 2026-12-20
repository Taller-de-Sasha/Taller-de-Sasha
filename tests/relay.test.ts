/**
 * Purpose: Contract tests for the relay HTTP client (worker/src/relay.mjs).
 * Responsibilities: pin the POST to the taller's relay VM — URL, Bearer
 *   secret, JSON payload (para, asunto, texto, html, lista) — and the
 *   failure mapping (non-200 or network error → ok:false with detail),
 *   against an injected fetch stub. No network.
 * Rationale: the worker's transport is now VM-relayed SMTP (oracle-stream →
 *   OCI) because OCI drops mail submitted from Cloudflare egress; the relay
 *   shares the `enviar` contract with the old SMTP client so the handler
 *   only knows `CORREO.enviar`.
 */

import { describe, expect, it } from "vitest";
import { relayEnviar } from "../worker/src/relay.mjs";

const MENSAJE = {
  para: "ada@example.com",
  asunto: "Recibimos tu anotación",
  texto: "Gracias por anotarte.",
  html: "<p>Gracias por anotarte.</p>",
  lista: "<taller.saxa.xyz>",
};

describe("relayEnviar", () => {
  it("manda POST con Bearer y el cuerpo completo", async () => {
    let pedido: { url: string; init: RequestInit } | null = null;
    const traer = (async (url: string, init: RequestInit) => {
      pedido = { url, init };
      return new Response('{"ok":true}', { status: 200 });
    }) as typeof fetch;
    const r = await relayEnviar(MENSAJE, traer, "https://relay.saxa.xyz/correo", "secreto");
    expect(r.ok).toBe(true);
    expect(pedido!.url).toBe("https://relay.saxa.xyz/correo");
    expect((pedido!.init.headers as Record<string, string>).authorization).toBe("Bearer secreto");
    const cuerpo = JSON.parse(String(pedido!.init.body));
    expect(cuerpo.para).toBe("ada@example.com");
    expect(cuerpo.asunto).toBe("Recibimos tu anotación");
    expect(cuerpo.texto).toContain("Gracias");
    expect(cuerpo.html).toContain("<p>Gracias");
    expect(cuerpo.lista).toBe("<taller.saxa.xyz>");
  });

  it("un rechazo del relay vuelve ok:false con el detalle", async () => {
    const traer = (async () => new Response('{"error":"smtp: 550"}', { status: 502 })) as typeof fetch;
    const r = await relayEnviar(MENSAJE, traer, "https://relay.saxa.xyz/correo", "k");
    expect(r.ok).toBe(false);
    expect(r.detalle).toContain("502");
  });

  it("una excepción de red vuelve ok:false en vez de romper el registro", async () => {
    const traer = (async () => {
      throw new Error("túnel caído");
    }) as typeof fetch;
    const r = await relayEnviar(MENSAJE, traer, "https://relay.saxa.xyz/correo", "k");
    expect(r.ok).toBe(false);
    expect(r.detalle).toContain("túnel caído");
  });
});

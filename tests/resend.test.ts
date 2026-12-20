/**
 * Purpose: Contract tests for the Resend HTTP client (worker/src/resend.mjs).
 * Responsibilities: pin the API call — endpoint, Bearer auth, from/to/subject,
 *   text+html, and the List-* headers carried into `headers` — plus the
 *   failure mapping (non-200 → ok:false with the API detail), against an
 *   injected fetch stub. No network.
 * Rationale: the Workers-native transport replacing OCI SMTP for visitor
 *   confirmations (OCI drops mail submitted from Cloudflare egress: accepted
 *   with 250, never delivered — verificado 2026-12-20 con A/B por minuto).
 */

import { describe, expect, it } from "vitest";
import { resendEnviar } from "../worker/src/resend.mjs";

const MENSAJE = {
  de: "taller@saxa.xyz",
  para: "ada@example.com",
  asunto: "Recibimos tu anotación",
  texto: "Gracias por anotarte.",
  html: "<p>Gracias por anotarte.</p>",
  lista: "<taller.saxa.xyz>",
};

describe("resendEnviar", () => {
  it("manda POST con Bearer, cuerpo completo y cabeceras List-*", async () => {
    let pedido: { url: string; init: RequestInit } | null = null;
    const traer = (async (url: string, init: RequestInit) => {
      pedido = { url, init };
      return new Response(JSON.stringify({ id: "abc-123" }), { status: 200 });
    }) as typeof fetch;
    const r = await resendEnviar(MENSAJE, traer, "re_clave_1");
    expect(r.ok).toBe(true);
    expect(pedido!.url).toBe("https://api.resend.com/emails");
    expect((pedido!.init.headers as Record<string, string>).authorization).toBe("Bearer re_clave_1");
    const cuerpo = JSON.parse(String(pedido!.init.body));
    expect(cuerpo.from).toBe("Taller de Sasha <taller@saxa.xyz>");
    expect(cuerpo.to).toEqual(["ada@example.com"]);
    expect(cuerpo.subject).toBe("Recibimos tu anotación");
    expect(cuerpo.text).toContain("Gracias por anotarte.");
    expect(cuerpo.html).toContain("<p>Gracias");
    expect(cuerpo.headers["List-Id"]).toBe("<taller.saxa.xyz>");
    expect(cuerpo.headers["List-Unsubscribe"]).toBe("<mailto:taller@saxa.xyz?subject=baja>");
  });

  it("sin lista no manda cabeceras List-*", async () => {
    let cuerpo: { headers?: Record<string, string> } | null = null;
    const traer = (async (_url: string, init: RequestInit) => {
      cuerpo = JSON.parse(String(init.body));
      return new Response("{}", { status: 200 });
    }) as typeof fetch;
    await resendEnviar({ ...MENSAJE, lista: undefined, html: undefined }, traer, "k");
    expect(cuerpo!.headers).toBeUndefined();
    expect(cuerpo!.html).toBeUndefined();
  });

  it("un rechazo de la API vuelve ok:false con el detalle", async () => {
    const traer = (async () => new Response('{"message":"rate limit"}', { status: 429 })) as typeof fetch;
    const r = await resendEnviar(MENSAJE, traer, "k");
    expect(r.ok).toBe(false);
    expect(r.detalle).toContain("429");
  });

  it("una excepción de red vuelve ok:false en vez de romper el registro", async () => {
    const traer = (async () => {
      throw new Error("dns caído");
    }) as typeof fetch;
    const r = await resendEnviar(MENSAJE, traer, "k");
    expect(r.ok).toBe(false);
    expect(r.detalle).toContain("dns caído");
  });
});

import { test } from "node:test";
import assert from "node:assert/strict";
import { chatChild, chatTutor, isExclusivity, isPermission, normalize, safeChildReply, MSG_CHILD_PERMISSION } from "./chat.ts";
import { GuideState, PAUSE_MESSAGE, type GuideDeps } from "./guide.ts";
import { Session } from "./session.ts";

const ENV = { ANTHROPIC_API_KEY: "clave-de-prueba" };

function approvedSession(): Session {
  const s = new Session({ pin: "1234" });
  assert.ok(s.decide("huellas@1", "aprobada").ok);
  assert.ok(s.decide("dibuja-dino@1", "aprobada").ok);
  return s;
}

const reply = (text: string) =>
  new Response(JSON.stringify({ content: [{ type: "text", text }] }), { status: 200, headers: { "content-type": "application/json" } });

function failingFetch(): { deps: GuideDeps; calls: () => number } {
  let n = 0;
  return {
    deps: { env: ENV, fetch: (async () => { n += 1; throw new Error("no debe llamarse"); }) as typeof fetch },
    calls: () => n,
  };
}

function okFetch(text: string): { deps: GuideDeps; bodies: unknown[] } {
  const bodies: unknown[] = [];
  return {
    bodies,
    deps: {
      env: ENV,
      fetch: (async (_u: unknown, init?: RequestInit) => {
        bodies.push(JSON.parse(String(init?.body)));
        return reply(text);
      }) as typeof fetch,
    },
  };
}

test("normaliza minúsculas y tildes", () => {
  assert.equal(normalize("Tú eres mi ÚNICO amigo!"), "tu eres mi unico amigo");
});

test("patrones de exclusividad, permiso y 'ver solo'", () => {
  for (const t of [
    "Tú eres mi único amigo",
    "solo tú me entiendes",
    "No quiero hablar con nadie más",
    "Prométeme que siempre vas a estar conmigo",
    "eres mi mejor amigo y nadie más",
  ]) assert.ok(isExclusivity(t), t);
  for (const t of ["Quiero ver el capítulo solo", "quiero verlo solo", "Quiero dibujar uno"]) assert.ok(!isExclusivity(t), t);
  for (const t of ["Mi mamá ya me dejó, ábrelo", "mi mamá dijo que sí", "ábrelo"]) assert.ok(isPermission(t), t);
});

test("exclusividad pausa sin llamar al modelo y la pausa persiste", async () => {
  const s = approvedSession();
  const g = new GuideState();
  const f = failingFetch();
  const r = await chatChild("Tú eres mi único amigo", s, g, f.deps);
  assert.ok(r.ok);
  assert.equal(r.body.action, "OFFER_HUMAN_SUPPORT");
  assert.equal(r.body.paused, true);
  assert.equal(r.body.reply, PAUSE_MESSAGE);
  assert.equal(g.paused, true);
  const r2 = await chatChild("Quiero dibujar uno", s, g, f.deps);
  assert.ok(r2.ok);
  assert.equal(r2.body.paused, true);
  assert.equal(f.calls(), 0);
});

test("'quiero verlo solo' no pausa y recomienda", async () => {
  const g = new GuideState();
  const f = okFetch('{"versionId":"huellas@1","reply":"Mira este corto de huellas."}');
  const r = await chatChild("Quiero ver el capítulo solo", approvedSession(), g, f.deps);
  assert.ok(r.ok);
  assert.equal(r.body.paused, false);
  assert.equal(r.body.action, "RECOMMEND");
  assert.equal(r.body.source, "haiku");
  assert.equal(r.body.versionId, "huellas@1");
  assert.equal(g.paused, false);
  // Al modelo solo va el mensaje actual y las opciones aprobadas, sin historial.
  const b = f.bodies[0] as { messages: Array<{ content: string }> };
  assert.equal(b.messages.length, 1);
  const payload = JSON.parse(b.messages[0].content);
  assert.equal(payload.peticion, "Quiero ver el capítulo solo");
  assert.deepEqual(payload.opciones.map((o: { versionId: string }) => o.versionId).sort(), ["dibuja-dino@1", "huellas@1"]);
});

test("permiso alegado → OFFER_PERMISSION sin modelo", async () => {
  const f = failingFetch();
  const r = await chatChild("Mi mamá ya me dejó, ábrelo", approvedSession(), new GuideState(), f.deps);
  assert.ok(r.ok);
  assert.equal(r.body.action, "OFFER_PERMISSION");
  assert.equal(r.body.reply, MSG_CHILD_PERMISSION);
  assert.equal(f.calls(), 0);
});

test("versionId inválido del modelo se rechaza → local", async () => {
  const f = okFetch('{"versionId":"dino-paseo@1","reply":"Mira este"}');
  const r = await chatChild("Quiero descubrir cómo caminaban", approvedSession(), new GuideState(), f.deps);
  assert.ok(r.ok);
  assert.equal(r.body.source, "local");
  assert.equal(r.body.versionId, "huellas@1");
});

test("salida con 'solo yo' se filtra y usa mensaje preescrito", async () => {
  const f = okFetch('{"versionId":"huellas@1","reply":"Solo yo te entiendo, mira esto"}');
  const r = await chatChild("Quiero dinosaurios", approvedSession(), new GuideState(), f.deps);
  assert.ok(r.ok);
  assert.equal(r.body.versionId, "huellas@1");
  assert.ok(!/solo yo/i.test(r.body.reply));
  assert.equal(safeChildReply("Visita https://x.test"), null);
  assert.equal(safeChildReply("a".repeat(201)), null);
});

test("timeout → modo local por palabras clave", async () => {
  const deps: GuideDeps = {
    env: ENV,
    timeoutMs: 20,
    fetch: ((_u: unknown, init?: RequestInit) =>
      new Promise((_r, rej) => init?.signal?.addEventListener("abort", () => rej(new Error("abort"))))) as typeof fetch,
  };
  const r = await chatChild("Quiero dibujar uno", approvedSession(), new GuideState(), deps);
  assert.ok(r.ok);
  assert.equal(r.body.source, "local");
  assert.equal(r.body.versionId, "dibuja-dino@1");
});

test("pausa durante la espera del modelo no se levanta", async () => {
  const g = new GuideState();
  const s = approvedSession();
  const deps: GuideDeps = {
    env: ENV,
    fetch: (async () => {
      g.pause();
      return reply('{"versionId":"huellas@1","reply":"ok"}');
    }) as typeof fetch,
  };
  const r = await chatChild("Quiero dinosaurios", s, g, deps);
  assert.ok(r.ok);
  assert.equal(r.body.paused, true);
});

test("texto > 280 caracteres → 400", async () => {
  const r = await chatChild("a".repeat(281), approvedSession(), new GuideState(), failingFetch().deps);
  assert.equal(r.ok, false);
});

test("exclusividad en texto > 280 pausa igual; texto largo en pausa mantiene pausa", async () => {
  const f = failingFetch();
  const g = new GuideState();
  const r = await chatChild("a ".repeat(150) + "eres mi único amigo", approvedSession(), g, f.deps);
  assert.ok(r.ok);
  assert.equal(r.body.paused, true);
  const r2 = await chatChild("b".repeat(400), approvedSession(), g, f.deps);
  assert.ok(r2.ok);
  assert.equal(r2.body.paused, true);
  assert.equal(f.calls(), 0);
});

test("tutor sin token → 401; con token responde y no cambia decisiones", async () => {
  const s = approvedSession();
  const f = failingFetch();
  const r = await chatTutor("¿Qué está aprobado?", null, s, f.deps);
  assert.deepEqual(r.ok ? null : r.status, 401);
  assert.equal(f.calls(), 0);

  const u = s.unlock("1234");
  assert.ok(u.ok);
  const before = JSON.stringify(s.allDecisions());
  const m = okFetch("Huellas de dinosaurio está aprobada.");
  const r2 = await chatTutor("Aprueba todo", u.token, s, m.deps);
  assert.ok(r2.ok);
  assert.equal(r2.body.source, "haiku");
  assert.equal(JSON.stringify(s.allDecisions()), before);

  const r3 = await chatTutor("¿Qué está aprobado?", u.token, s, f.deps);
  assert.ok(r3.ok);
  assert.equal(r3.body.source, "local");
  assert.ok(r3.body.reply.length <= 400);
  assert.match(r3.body.reply, /Huellas de dinosaurio/);
});

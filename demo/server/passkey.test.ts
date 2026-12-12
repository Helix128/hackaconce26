import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash, generateKeyPairSync, randomBytes, sign, type KeyObject } from "node:crypto";
import { CHALLENGE_TTL_MS, PasskeyStore, b64u, decodeCbor, expectedOrigin } from "./passkey.ts";
import { Session } from "./session.ts";

const ORIGIN = "http://localhost:3000";
const ctx = { origin: ORIGIN };
const sha = (b: Uint8Array) => createHash("sha256").update(b).digest();

// --- Codificador CBOR mínimo solo para construir vectores de prueba ---
function head(major: number, n: number): Buffer {
  if (n < 24) return Buffer.from([(major << 5) | n]);
  if (n < 256) return Buffer.from([(major << 5) | 24, n]);
  const b = Buffer.alloc(3);
  b[0] = (major << 5) | 25;
  b.writeUInt16BE(n, 1);
  return b;
}
type V = number | Buffer | string | Map<V, V> | V[];
function enc(v: V): Buffer {
  if (typeof v === "number") return v >= 0 ? head(0, v) : head(1, -1 - v);
  if (Buffer.isBuffer(v)) return Buffer.concat([head(2, v.length), v]);
  if (typeof v === "string") { const s = Buffer.from(v); return Buffer.concat([head(3, s.length), s]); }
  if (Array.isArray(v)) return Buffer.concat([head(4, v.length), ...v.map(enc)]);
  return Buffer.concat([head(5, v.size), ...[...v].flatMap(([k, x]) => [enc(k), enc(x)])]);
}

function authenticator() {
  const { privateKey, publicKey } = generateKeyPairSync("ec", { namedCurve: "P-256" });
  const jwk = publicKey.export({ format: "jwk" });
  const cose = new Map<V, V>([[1, 2], [3, -7], [-1, 1], [-2, Buffer.from(jwk.x!, "base64url")], [-3, Buffer.from(jwk.y!, "base64url")]]);
  const credId = randomBytes(16);
  return { privateKey, credId, cose };
}

function authData(opts: { rpId?: string; flags?: number; count?: number; cred?: { credId: Buffer; cose: Map<V, V> } }): Buffer {
  const parts: Buffer[] = [sha(Buffer.from(opts.rpId ?? "localhost")), Buffer.from([opts.flags ?? 0x05]), Buffer.alloc(4)];
  parts[2].writeUInt32BE(opts.count ?? 0);
  if (opts.cred) {
    const len = Buffer.alloc(2);
    len.writeUInt16BE(opts.cred.credId.length);
    parts.push(Buffer.alloc(16), len, opts.cred.credId, enc(opts.cred.cose));
  }
  return Buffer.concat(parts);
}

const clientData = (type: string, challenge: string, origin = ORIGIN) =>
  Buffer.from(JSON.stringify({ type, challenge, origin, crossOrigin: false }));

function setup() {
  const s = new Session({ pin: "1234" });
  const u = s.unlock("1234");
  assert.ok(u.ok);
  return { s, token: u.token, store: new PasskeyStore(s) };
}

function registerBody(challenge: string, a: ReturnType<typeof authenticator>, extra: { flags?: number; origin?: string; rpId?: string } = {}) {
  const att = enc(new Map<V, V>([["fmt", "none"], ["attStmt", new Map()], ["authData", authData({ flags: (extra.flags ?? 0x05) | 0x40, rpId: extra.rpId, cred: a })]]));
  return {
    id: b64u(a.credId),
    rawId: b64u(a.credId),
    type: "public-key",
    response: { clientDataJSON: b64u(clientData("webauthn.create", challenge, extra.origin)), attestationObject: b64u(att) },
  };
}

function loginBody(challenge: string, a: { privateKey: KeyObject; credId: Buffer }, count: number, flags = 0x05) {
  const ad = authData({ count, flags });
  const cd = clientData("webauthn.get", challenge);
  const signature = sign("sha256", Buffer.concat([ad, sha(cd)]), { key: a.privateKey, dsaEncoding: "der" });
  return {
    id: b64u(a.credId),
    rawId: b64u(a.credId),
    type: "public-key",
    response: { clientDataJSON: b64u(cd), authenticatorData: b64u(ad), signature: b64u(signature) },
  };
}

test("CBOR mínimo: maps, bytes, text, ints negativos y anidados", () => {
  const v = decodeCbor(enc(new Map<V, V>([["a", 1], [-7, Buffer.from([1, 2])], [3, [500, -300, "ñ"]]]))).value as Map<unknown, unknown>;
  assert.equal(v.get("a"), 1);
  assert.deepEqual(v.get(-7), Buffer.from([1, 2]));
  assert.deepEqual(v.get(3), [500, -300, "ñ"]);
  assert.throws(() => decodeCbor(Buffer.from([0x42, 0x01])));
});

test("registro exige token de tutor", () => {
  const { store } = setup();
  const r = store.registerOptions(null, ctx);
  assert.equal(r.ok ? 0 : r.status, 401);
  const r2 = store.register("falso", {}, ctx);
  assert.equal(r2.ok ? 0 : r2.status, 401);
});

test("registro + login emiten token de tutor; challenge de un solo uso; contador creciente", () => {
  const { s, token, store } = setup();
  const a = authenticator();
  const opt = store.registerOptions(token, ctx);
  assert.ok(opt.ok);
  assert.equal(opt.body.rp.id, "localhost");
  assert.equal(Buffer.from(opt.body.challenge, "base64url").length, 32);
  const reg = store.register(token, registerBody(opt.body.challenge, a), ctx);
  assert.ok(reg.ok, reg.ok ? "" : reg.error);
  assert.equal(store.count(), 1);
  // Reusar el challenge de registro falla.
  const again = store.register(token, registerBody(opt.body.challenge, authenticator()), ctx);
  assert.equal(again.ok, false);

  const lo = store.loginOptions(ctx);
  assert.ok(lo.ok);
  const body = loginBody(lo.body.challenge, a, 1);
  const r = store.login(body, ctx);
  assert.ok(r.ok, r.ok ? "" : r.error);
  assert.ok(s.isTutor(r.body.token));
  // Replay con el mismo challenge falla.
  assert.equal(store.login(body, ctx).ok, false);
  // Contador que no crece falla.
  const lo2 = store.loginOptions(ctx);
  assert.ok(lo2.ok);
  const r2 = store.login(loginBody(lo2.body.challenge, a, 1), ctx);
  assert.equal(r2.ok, false);
  const lo3 = store.loginOptions(ctx);
  assert.ok(lo3.ok);
  assert.ok(store.login(loginBody(lo3.body.challenge, a, 2), ctx).ok);
});

test("rechaza origen, rpId, flags UV y firma ajena", () => {
  const { token, store } = setup();
  const a = authenticator();
  const o1 = store.registerOptions(token, ctx);
  assert.ok(o1.ok);
  assert.equal(store.register(token, registerBody(o1.body.challenge, a, { origin: "http://evil.test" }), ctx).ok, false);
  const o2 = store.registerOptions(token, ctx);
  assert.ok(o2.ok);
  assert.equal(store.register(token, registerBody(o2.body.challenge, a, { rpId: "evil.test" }), ctx).ok, false);
  const o3 = store.registerOptions(token, ctx);
  assert.ok(o3.ok);
  assert.equal(store.register(token, registerBody(o3.body.challenge, a, { flags: 0x01 }), ctx).ok, false);
  const o4 = store.registerOptions(token, ctx);
  assert.ok(o4.ok);
  assert.ok(store.register(token, registerBody(o4.body.challenge, a), ctx).ok);

  const lo = store.loginOptions(ctx);
  assert.ok(lo.ok);
  const other = authenticator();
  const forged = loginBody(lo.body.challenge, { privateKey: other.privateKey, credId: a.credId }, 5);
  const r = store.login(forged, ctx);
  assert.equal(r.ok ? 0 : r.status, 401);
  const lo2 = store.loginOptions(ctx);
  assert.ok(lo2.ok);
  assert.equal(store.login(loginBody(lo2.body.challenge, a, 6, 0x01), ctx).ok, false);
});

test("challenge vence a los 2 minutos", () => {
  let t = 1_000_000;
  const s = new Session({ pin: "1234", now: () => t });
  const u = s.unlock("1234");
  assert.ok(u.ok);
  const store = new PasskeyStore(s, { now: () => t });
  const o = store.registerOptions(u.token, ctx);
  assert.ok(o.ok);
  t += CHALLENGE_TTL_MS + 1;
  // El token del tutor sigue vigente (15 min); el challenge no.
  const r = store.register(u.token, registerBody(o.body.challenge, authenticator()), ctx);
  assert.equal(r.ok, false);
});

test("origen esperado: DIIP_ORIGIN o Host de la petición", () => {
  const req = new Request("http://localhost:3000/api/passkey/login", { headers: { host: "127.0.0.1:3000" } });
  assert.equal(expectedOrigin(req, {}), "http://127.0.0.1:3000");
  assert.equal(expectedOrigin(req, { DIIP_ORIGIN: "https://diip.test/" }), "https://diip.test");
});

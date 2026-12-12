// Passkey del tutor (T016, AC-018). WebAuthn mínimo sin librerías: solo node:crypto.
// Registro solo con token de tutor vigente (desbloqueado por PIN). Login emite el mismo token que el PIN.
// Solo ES256 (P-256, alg -7), attestation "none". Credenciales y challenges en memoria del proceso.
import { createHash, createPublicKey, randomBytes, timingSafeEqual, verify, type KeyObject } from "node:crypto";
import type { Session } from "./session.ts";

export const CHALLENGE_TTL_MS = 2 * 60_000;
const FLAG_UP = 0x01;
const FLAG_UV = 0x04;
const FLAG_AT = 0x40;

export const b64u = (b: Uint8Array): string => Buffer.from(b).toString("base64url");
export const fromB64u = (s: unknown): Buffer | null => {
  if (typeof s !== "string" || !/^[A-Za-z0-9_-]*$/.test(s)) return null;
  return Buffer.from(s, "base64url");
};
const sha256 = (b: Uint8Array): Buffer => createHash("sha256").update(b).digest();

// --- CBOR mínimo (RFC 8949): uint, negint, bytes, text, array, map, false/true/null ---------------
export type Cbor = number | Buffer | string | Cbor[] | Map<Cbor, Cbor> | boolean | null;

export function decodeCbor(buf: Uint8Array): { value: Cbor; end: number } {
  const b = Buffer.from(buf.buffer, buf.byteOffset, buf.byteLength);
  let p = 0;
  const need = (n: number) => {
    if (p + n > b.length) throw new Error("CBOR truncado");
  };
  const len = (info: number): number => {
    if (info < 24) return info;
    if (info === 24) { need(1); return b[p++]; }
    if (info === 25) { need(2); const v = b.readUInt16BE(p); p += 2; return v; }
    if (info === 26) { need(4); const v = b.readUInt32BE(p); p += 4; return v; }
    if (info === 27) {
      need(8);
      const v = b.readBigUInt64BE(p);
      p += 8;
      if (v > BigInt(Number.MAX_SAFE_INTEGER)) throw new Error("CBOR entero demasiado grande");
      return Number(v);
    }
    throw new Error("CBOR longitud no soportada");
  };
  const item = (depth: number): Cbor => {
    if (depth > 16) throw new Error("CBOR demasiado anidado");
    need(1);
    const ib = b[p++];
    const major = ib >> 5;
    const info = ib & 0x1f;
    switch (major) {
      case 0: return len(info);
      case 1: return -1 - len(info);
      case 2: { const n = len(info); need(n); const v = Buffer.from(b.subarray(p, p + n)); p += n; return v; }
      case 3: { const n = len(info); need(n); const v = b.toString("utf8", p, p + n); p += n; return v; }
      case 4: { const n = len(info); const a: Cbor[] = []; for (let i = 0; i < n; i++) a.push(item(depth + 1)); return a; }
      case 5: {
        const n = len(info);
        const m = new Map<Cbor, Cbor>();
        for (let i = 0; i < n; i++) { const k = item(depth + 1); m.set(k, item(depth + 1)); }
        return m;
      }
      case 7:
        if (info === 20) return false;
        if (info === 21) return true;
        if (info === 22) return null;
        throw new Error("CBOR simple no soportado");
      default:
        throw new Error("CBOR tipo no soportado");
    }
  };
  const value = item(0);
  return { value, end: p };
}

// --- authenticatorData -------------------------------------------------------------------------
export interface AuthData {
  rpIdHash: Buffer;
  flags: number;
  signCount: number;
  credentialId?: Buffer;
  publicKey?: KeyObject;
}

/** COSE EC2 P-256 ES256 → KeyObject. */
export function coseToKey(cose: Cbor): KeyObject {
  if (!(cose instanceof Map)) throw new Error("COSE inválida");
  const x = cose.get(-2);
  const y = cose.get(-3);
  if (cose.get(1) !== 2 || cose.get(3) !== -7 || cose.get(-1) !== 1) throw new Error("Solo ES256 / P-256");
  if (!Buffer.isBuffer(x) || !Buffer.isBuffer(y) || x.length !== 32 || y.length !== 32) throw new Error("COSE inválida");
  return createPublicKey({ key: { kty: "EC", crv: "P-256", x: b64u(x), y: b64u(y) }, format: "jwk" });
}

export function parseAuthData(ad: Buffer): AuthData {
  if (ad.length < 37) throw new Error("authData corta");
  const out: AuthData = { rpIdHash: ad.subarray(0, 32), flags: ad[32], signCount: ad.readUInt32BE(33) };
  if (out.flags & FLAG_AT) {
    if (ad.length < 55) throw new Error("authData corta");
    const idLen = ad.readUInt16BE(53);
    if (ad.length < 55 + idLen) throw new Error("authData corta");
    out.credentialId = Buffer.from(ad.subarray(55, 55 + idLen));
    out.publicKey = coseToKey(decodeCbor(ad.subarray(55 + idLen)).value);
  }
  return out;
}

// --- Estado y verificación -------------------------------------------------------------------
export interface StoredCredential {
  id: string; // base64url
  publicKey: KeyObject;
  signCount: number;
}

export type PasskeyResult<T> = { ok: true; body: T } | { ok: false; status: 400 | 401; error: string };

export interface RegisterOptions {
  challenge: string;
  rp: { id: string; name: string };
  user: { id: string; name: string; displayName: string };
  pubKeyCredParams: Array<{ type: "public-key"; alg: -7 }>;
  timeout: number;
  attestation: "none";
  authenticatorSelection: { userVerification: "required"; residentKey: "preferred" };
  excludeCredentials: Array<{ type: "public-key"; id: string }>;
}

export interface LoginOptions {
  challenge: string;
  rpId: string;
  allowCredentials: Array<{ type: "public-key"; id: string }>;
  userVerification: "required";
  timeout: number;
}

interface Ctx {
  origin: string;
}

const rpIdOf = (origin: string): string => new URL(origin).hostname;

function fail(status: 400 | 401, error: string): { ok: false; status: 400 | 401; error: string } {
  return { ok: false, status, error };
}

export class PasskeyStore {
  private challenges = new Map<string, { kind: "register" | "login"; exp: number }>();
  private creds = new Map<string, StoredCredential>();
  private userId = randomBytes(16);
  private now: () => number;
  private session: Session;

  constructor(session: Session, opts: { now?: () => number } = {}) {
    this.session = session;
    this.now = opts.now ?? Date.now;
  }

  count(): number {
    return this.creds.size;
  }

  private newChallenge(kind: "register" | "login"): string {
    const t = this.now();
    for (const [k, v] of this.challenges) if (v.exp <= t) this.challenges.delete(k);
    const c = b64u(randomBytes(32));
    this.challenges.set(c, { kind, exp: t + CHALLENGE_TTL_MS });
    return c;
  }

  /** Consume el challenge (un solo uso). */
  private takeChallenge(c: unknown, kind: "register" | "login"): boolean {
    if (typeof c !== "string") return false;
    const e = this.challenges.get(c);
    if (!e) return false;
    this.challenges.delete(c);
    return e.kind === kind && this.now() < e.exp;
  }

  /** Verifica clientDataJSON y consume su challenge. */
  private checkClientData(raw: Buffer, type: "webauthn.create" | "webauthn.get", ctx: Ctx): string | null {
    let cd: { type?: unknown; challenge?: unknown; origin?: unknown };
    try {
      cd = JSON.parse(raw.toString("utf8"));
    } catch {
      return "clientDataJSON inválido";
    }
    if (cd.type !== type) return "Tipo incorrecto";
    if (!this.takeChallenge(cd.challenge, type === "webauthn.create" ? "register" : "login")) return "Challenge inválido o vencido";
    if (cd.origin !== ctx.origin) return "Origen incorrecto";
    return null;
  }

  private checkAuthFlags(ad: AuthData, ctx: Ctx): string | null {
    if (!timingSafeEqual(ad.rpIdHash, sha256(Buffer.from(rpIdOf(ctx.origin))))) return "rpId incorrecto";
    if (!(ad.flags & FLAG_UP)) return "Falta presencia del usuario";
    if (!(ad.flags & FLAG_UV)) return "Falta verificación del usuario";
    return null;
  }

  registerOptions(token: string | null, ctx: Ctx): PasskeyResult<RegisterOptions> {
    if (!this.session.isTutor(token)) return fail(401, "Desbloquea con el PIN para registrar una passkey");
    return {
      ok: true,
      body: {
        challenge: this.newChallenge("register"),
        rp: { id: rpIdOf(ctx.origin), name: "Diip demo" },
        user: { id: b64u(this.userId), name: "tutor", displayName: "Tutor" },
        pubKeyCredParams: [{ type: "public-key", alg: -7 }],
        timeout: CHALLENGE_TTL_MS,
        attestation: "none",
        authenticatorSelection: { userVerification: "required", residentKey: "preferred" },
        excludeCredentials: [...this.creds.keys()].map((id) => ({ type: "public-key", id })),
      },
    };
  }

  register(token: string | null, body: unknown, ctx: Ctx): PasskeyResult<{ registered: true; credentialId: string }> {
    if (!this.session.isTutor(token)) return fail(401, "Desbloquea con el PIN para registrar una passkey");
    const resp = (body as { response?: Record<string, unknown> } | null)?.response;
    const cdRaw = fromB64u(resp?.clientDataJSON);
    const attRaw = fromB64u(resp?.attestationObject);
    if (!cdRaw || !attRaw) return fail(400, "Faltan clientDataJSON o attestationObject");
    const cdErr = this.checkClientData(cdRaw, "webauthn.create", ctx);
    if (cdErr) return fail(400, cdErr);
    let ad: AuthData;
    try {
      const att = decodeCbor(attRaw).value;
      if (!(att instanceof Map)) return fail(400, "attestationObject inválido");
      if (att.get("fmt") !== "none") return fail(400, "Solo attestation 'none'");
      const authData = att.get("authData");
      if (!Buffer.isBuffer(authData)) return fail(400, "attestationObject inválido");
      ad = parseAuthData(authData);
    } catch (e) {
      return fail(400, e instanceof Error ? e.message : "attestationObject inválido");
    }
    const flagErr = this.checkAuthFlags(ad, ctx);
    if (flagErr) return fail(400, flagErr);
    if (!ad.credentialId || !ad.publicKey) return fail(400, "Falta la credencial");
    const id = b64u(ad.credentialId);
    if (this.creds.has(id)) return fail(400, "Credencial ya registrada");
    this.creds.set(id, { id, publicKey: ad.publicKey, signCount: ad.signCount });
    return { ok: true, body: { registered: true, credentialId: id } };
  }

  loginOptions(ctx: Ctx): PasskeyResult<LoginOptions> {
    if (this.creds.size === 0) return fail(400, "No hay passkeys registradas; usa el PIN");
    return {
      ok: true,
      body: {
        challenge: this.newChallenge("login"),
        rpId: rpIdOf(ctx.origin),
        allowCredentials: [...this.creds.keys()].map((id) => ({ type: "public-key", id })),
        userVerification: "required",
        timeout: CHALLENGE_TTL_MS,
      },
    };
  }

  login(body: unknown, ctx: Ctx): PasskeyResult<{ token: string; expiresAt: number }> {
    const b = body as { id?: unknown; rawId?: unknown; response?: Record<string, unknown> } | null;
    const id = typeof b?.rawId === "string" ? b.rawId : b?.id;
    const cred = typeof id === "string" ? this.creds.get(id) : undefined;
    const cdRaw = fromB64u(b?.response?.clientDataJSON);
    const adRaw = fromB64u(b?.response?.authenticatorData);
    const sig = fromB64u(b?.response?.signature);
    if (!cdRaw || !adRaw || !sig) return fail(400, "Faltan datos de la aserción");
    const cdErr = this.checkClientData(cdRaw, "webauthn.get", ctx);
    if (cdErr) return fail(401, cdErr);
    if (!cred) return fail(401, "Credencial desconocida");
    let ad: AuthData;
    try {
      ad = parseAuthData(adRaw);
    } catch {
      return fail(401, "authenticatorData inválido");
    }
    const flagErr = this.checkAuthFlags(ad, ctx);
    if (flagErr) return fail(401, flagErr);
    const signed = Buffer.concat([adRaw, sha256(cdRaw)]);
    let ok = false;
    try {
      ok = verify("sha256", signed, { key: cred.publicKey, dsaEncoding: "der" }, sig);
    } catch {
      ok = false;
    }
    if (!ok) return fail(401, "Firma inválida");
    // Contador: si alguno es distinto de 0, debe crecer (posible clon).
    if ((ad.signCount !== 0 || cred.signCount !== 0) && ad.signCount <= cred.signCount) return fail(401, "Contador de firma no creció");
    cred.signCount = ad.signCount;
    return { ok: true, body: this.session.issueToken() };
  }
}

/** Origen esperado: DIIP_ORIGIN o el de la petición (Host + protocolo). */
export function expectedOrigin(req: Request, env: Record<string, string | undefined> = process.env): string {
  const fixed = env.DIIP_ORIGIN?.trim();
  if (fixed) return new URL(fixed).origin;
  const u = new URL(req.url);
  const host = req.headers.get("host") ?? u.host;
  const proto = req.headers.get("x-forwarded-proto") ?? u.protocol.replace(/:$/, "");
  return `${proto}://${host}`;
}

const KEY = Symbol.for("diip.demo.passkeys");
type G = typeof globalThis & { [KEY]?: PasskeyStore };

export function getPasskeys(session: Session): PasskeyStore {
  const g = globalThis as G;
  if (!g[KEY]) g[KEY] = new PasskeyStore(session);
  return g[KEY]!;
}

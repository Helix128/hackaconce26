// POST /api/passkey/register — header x-tutor-token, body credencial (base64url) → {registered, credentialId}.
import { NextResponse } from "next/server";
import { expectedOrigin, getPasskeys } from "../../../../server/passkey.ts";
import { getSession, tutorToken } from "../../../../server/session.ts";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const noStore = { "cache-control": "no-store" };

export async function POST(req: Request) {
  let body: unknown = null;
  try {
    body = await req.json();
  } catch {
    // cuerpo vacío
  }
  const session = getSession();
  const store = getPasskeys(session);
  const ctx = { origin: expectedOrigin(req) };
  const r = store.register(tutorToken(req), body, ctx);
  if (!r.ok) return NextResponse.json({ error: r.error }, { status: r.status, headers: noStore });
  return NextResponse.json(r.body, { headers: noStore });
}

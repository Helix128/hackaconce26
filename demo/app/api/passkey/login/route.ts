// POST /api/passkey/login — body aserción (base64url) → {token, expiresAt} igual que el PIN. 401 si falla.
import { NextResponse } from "next/server";
import { expectedOrigin, getPasskeys } from "../../../../server/passkey.ts";
import { getSession } from "../../../../server/session.ts";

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
  const r = store.login(body, ctx);
  if (!r.ok) return NextResponse.json({ error: r.error }, { status: r.status, headers: noStore });
  return NextResponse.json(r.body, { headers: noStore });
}

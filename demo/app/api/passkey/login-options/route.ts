// POST /api/passkey/login-options — → opciones de aserción (base64url). 400 si no hay passkeys.
import { NextResponse } from "next/server";
import { expectedOrigin, getPasskeys } from "../../../../server/passkey.ts";
import { getSession } from "../../../../server/session.ts";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const noStore = { "cache-control": "no-store" };

export async function POST(req: Request) {
  const session = getSession();
  const store = getPasskeys(session);
  const ctx = { origin: expectedOrigin(req) };
  const r = store.loginOptions(ctx);
  if (!r.ok) return NextResponse.json({ error: r.error }, { status: r.status, headers: noStore });
  return NextResponse.json(r.body, { headers: noStore });
}

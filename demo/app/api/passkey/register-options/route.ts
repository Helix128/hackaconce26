// POST /api/passkey/register-options — header x-tutor-token → opciones de creación (base64url). 401 sin token.
import { NextResponse } from "next/server";
import { expectedOrigin, getPasskeys } from "../../../../server/passkey.ts";
import { getSession, tutorToken } from "../../../../server/session.ts";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const noStore = { "cache-control": "no-store" };

export async function POST(req: Request) {
  const session = getSession();
  const store = getPasskeys(session);
  const ctx = { origin: expectedOrigin(req) };
  const r = store.registerOptions(tutorToken(req), ctx);
  if (!r.ok) return NextResponse.json({ error: r.error }, { status: r.status, headers: noStore });
  return NextResponse.json(r.body, { headers: noStore });
}

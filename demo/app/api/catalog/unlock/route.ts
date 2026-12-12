// POST /api/catalog/unlock — body {pin} → {token, expiresAt}. 401 PIN incorrecto, 429 bloqueado.
// DELETE /api/catalog/unlock — header x-tutor-token → revoca el token (bloquear la vista al salir).
import { NextResponse } from "next/server";
import { getSession, tutorToken } from "../../../../server/session.ts";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const noStore = { "cache-control": "no-store" };

export async function POST(req: Request) {
  let body: { pin?: unknown } = {};
  try {
    body = await req.json();
  } catch {
    // cuerpo vacío o inválido → PIN incorrecto
  }
  const r = getSession().unlock(body.pin);
  if (r.ok) return NextResponse.json({ token: r.token, expiresAt: r.expiresAt }, { headers: noStore });
  if (r.reason === "bloqueado") {
    return NextResponse.json(
      { error: "Demasiados intentos. Espera antes de reintentar.", retryAfterSec: r.retryAfterSec },
      { status: 429, headers: { ...noStore, "retry-after": String(r.retryAfterSec) } },
    );
  }
  return NextResponse.json({ error: "PIN incorrecto", remaining: r.remaining }, { status: 401, headers: noStore });
}

export async function DELETE(req: Request) {
  const revoked = getSession().revoke(tutorToken(req));
  return NextResponse.json({ revoked }, { headers: noStore });
}

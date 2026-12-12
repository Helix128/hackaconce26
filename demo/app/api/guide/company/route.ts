// POST /api/guide/company (TV, sin token; body ignorado) → {ok:true}; registra REQUEST_COMPANY idéntico.
// GET /api/guide/company (x-tutor-token) → {events}; sin turno, título, motivo ni estado del guía. 401 sin token.
import { NextResponse } from "next/server";
import { getGuide } from "../../../../server/guide.ts";
import { getSession, tutorToken } from "../../../../server/session.ts";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const noStore = { "cache-control": "no-store" };

export async function POST() {
  getGuide().requestCompany();
  return NextResponse.json({ ok: true }, { headers: noStore });
}

// DELETE /api/guide/company (x-tutor-token) → {ok:true,cleared:n}. El tutor marca la invitación como atendida.
export async function DELETE(req: Request) {
  if (!getSession().isTutor(tutorToken(req))) {
    return NextResponse.json({ error: "Falta autorización del tutor" }, { status: 401, headers: noStore });
  }
  return NextResponse.json({ ok: true, cleared: getGuide().clearCompany() }, { headers: noStore });
}

export async function GET(req: Request) {
  if (!getSession().isTutor(tutorToken(req))) {
    return NextResponse.json({ error: "Falta autorización del tutor" }, { status: 401, headers: noStore });
  }
  return NextResponse.json({ events: getGuide().listCompany() }, { headers: noStore });
}

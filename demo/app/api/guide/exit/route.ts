// POST /api/guide/exit → {paused:false}. Sale del guía y borra la pausa. No genera avisos.
import { NextResponse } from "next/server";
import { getGuide } from "../../../../server/guide.ts";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST() {
  return NextResponse.json(getGuide().exit(), { headers: { "cache-control": "no-store" } });
}

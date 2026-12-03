import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export const runtime = "nodejs";
const allowedOrigin = () => process.env.PHARMACY_SITE_ORIGIN || "";
const supportedEvents = ["page_view", "enquire_click", "time_on_site", "section_view"];

function cors(origin: string | null) {
  const allowed = allowedOrigin();
  const headers = new Headers();
  if (origin && allowed && origin === allowed) {
    headers.set("Access-Control-Allow-Origin", allowed);
    headers.set("Vary", "Origin");
  }
  return headers;
}

export async function OPTIONS(request: Request) {
  const headers = cors(request.headers.get("origin"));
  headers.set("Access-Control-Allow-Methods", "POST, OPTIONS");
  headers.set("Access-Control-Allow-Headers", "Content-Type");
  headers.set("Access-Control-Max-Age", "86400");
  return new Response(null, { status: 204, headers });
}

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  const allowed = allowedOrigin();
  if (origin && ((!allowed && process.env.NODE_ENV === "production") || (allowed && origin !== allowed))) {
    return NextResponse.json({ error: "Set the allowed pharmacy site origin or check that it matches this request." }, { status: 403 });
  }
  const raw = await request.text().catch(() => "");
  let body: any;
  try { body = JSON.parse(raw); } catch { return NextResponse.json({ error: "Event payload is not valid JSON." }, { status: 400, headers: cors(origin) }); }
  if (!body || !supportedEvents.includes(body.event)) return NextResponse.json({ error: "Unsupported event." }, { status: 400, headers: cors(origin) });
  const visitorId = String(body.visitorId || "").slice(0, 80);
  if (!/^[\w-]{8,80}$/.test(visitorId)) return NextResponse.json({ error: "Anonymous visitor ID is invalid." }, { status: 400, headers: cors(origin) });
  const path = String(body.path || "/").split("?")[0].slice(0, 240);
  const device = ["mobile", "desktop", "tablet"].includes(body.device) ? body.device : "desktop";
  const referrer = String(body.referrer || "Direct").slice(0, 120);
  const duration = body.event === "time_on_site" ? Math.min(7200, Math.max(0, Number(body.durationSeconds) || 0)) : 0;
  const sql = await getDb();
  await sql`INSERT INTO events (event, path, visitor_id, device, referrer, duration_seconds)
    VALUES (${body.event}, ${path}, ${visitorId}, ${device}, ${referrer}, ${duration})`;
  return NextResponse.json({ ok: true }, { status: 202, headers: cors(origin) });
}

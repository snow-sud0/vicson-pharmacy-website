import { createHash, createHmac } from "node:crypto";
import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export const runtime = "nodejs";
const WINDOW_MINUTES = 15;
const MAX_REQUESTS = 5;

function cors(origin: string | null) {
  const allowed = process.env.PHARMACY_SITE_ORIGIN || "";
  const headers = new Headers();
  if (origin && allowed && origin === allowed) {
    headers.set("Access-Control-Allow-Origin", allowed);
    headers.set("Vary", "Origin");
  }
  return headers;
}

function originAllowed(origin: string | null) {
  const allowed = process.env.PHARMACY_SITE_ORIGIN || "";
  return process.env.NODE_ENV !== "production" ? !origin || !allowed || origin === allowed : Boolean(allowed && origin === allowed);
}

function requestBucket(request: Request) {
  const address = request.headers.get("x-real-ip") || request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const secret = process.env.SESSION_SECRET || "local-development-only-session-secret-change-me";
  return createHmac("sha256", secret).update(address).digest("hex");
}

async function allowRequest(bucket: string) {
  const sql = await getDb();
  const rows = await sql`
    INSERT INTO public_enquiry_limits (bucket_hash, requests, window_started_at)
    VALUES (${bucket}, 1, NOW())
    ON CONFLICT (bucket_hash) DO UPDATE SET
      requests = CASE
        WHEN public_enquiry_limits.window_started_at < NOW() - (${WINDOW_MINUTES} * INTERVAL '1 minute') THEN 1
        ELSE public_enquiry_limits.requests + 1
      END,
      window_started_at = CASE
        WHEN public_enquiry_limits.window_started_at < NOW() - (${WINDOW_MINUTES} * INTERVAL '1 minute') THEN NOW()
        ELSE public_enquiry_limits.window_started_at
      END
    RETURNING requests, window_started_at`;
  const row = rows[0] as { requests: number; window_started_at: string };
  if (Number(row.requests) <= MAX_REQUESTS) return { allowed: true, retryAfter: 0 };
  const resetAt = new Date(row.window_started_at).getTime() + WINDOW_MINUTES * 60_000;
  return { allowed: false, retryAfter: Math.max(1, Math.ceil((resetAt - Date.now()) / 1000)) };
}

export async function OPTIONS(request: Request) {
  const origin = request.headers.get("origin");
  if (!originAllowed(origin)) return new Response(null, { status: 403 });
  const headers = cors(origin);
  headers.set("Access-Control-Allow-Methods", "POST, OPTIONS");
  headers.set("Access-Control-Allow-Headers", "Content-Type");
  headers.set("Access-Control-Max-Age", "86400");
  return new Response(null, { status: 204, headers });
}

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (!originAllowed(origin)) return NextResponse.json({ error: "This website is not allowed to submit enquiries." }, { status: 403 });
  const webhook = process.env.N8N_WEBHOOK_URL;
  if (!webhook) return NextResponse.json({ error: "Enquiry delivery is not configured on the dashboard server." }, { status: 503, headers: cors(origin) });

  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") return NextResponse.json({ error: "Enter the enquiry details and try again." }, { status: 400, headers: cors(origin) });
  const enquiry = {
    name: String(body.name || "").trim().slice(0, 120),
    email: String(body.email || "").trim().slice(0, 254),
    phone: String(body.phone || "").trim().slice(0, 40),
    business: String(body.business || "").trim().slice(0, 120),
    message: String(body.message || "").trim().slice(0, 3000),
  };
  if (enquiry.name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(enquiry.email) || enquiry.phone.length < 7 || !enquiry.business) {
    return NextResponse.json({ error: "Check the required name, email, phone and enquiry fields." }, { status: 400, headers: cors(origin) });
  }

  const limit = await allowRequest(requestBucket(request));
  if (!limit.allowed) {
    const headers = cors(origin);
    headers.set("Retry-After", String(limit.retryAfter));
    return NextResponse.json({ error: "Too many enquiries from this connection. Try again in a few minutes." }, { status: 429, headers });
  }

  try {
    const response = await fetch(webhook, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Request-Id": createHash("sha256").update(`${Date.now()}-${requestBucket(request)}`).digest("hex") },
      body: JSON.stringify(enquiry),
      cache: "no-store",
      signal: AbortSignal.timeout(12_000),
    });
    if (!response.ok) throw new Error(`Webhook returned ${response.status}`);
    return NextResponse.json({ ok: true }, { status: 202, headers: cors(origin) });
  } catch {
    return NextResponse.json({ error: "Enquiry delivery failed. Please try again later." }, { status: 502, headers: cors(origin) });
  }
}

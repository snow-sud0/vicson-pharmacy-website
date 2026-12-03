import { NextResponse } from "next/server";
import { compare } from "bcryptjs";
import { createSession, cookieName } from "@/lib/auth";
import { ensureAdmin, getDb } from "@/lib/db";
import { clearLoginAttempts, lockedUntil, loginBucket, recordFailedLogin } from "@/lib/login-guard";

export const runtime = "nodejs";

export async function POST(request: Request) {
  await ensureAdmin();
  const bucket = loginBucket(request);
  const existingLock = await lockedUntil(bucket);
  if (existingLock) {
    const retryAfter = Math.max(1, Math.ceil((existingLock.getTime() - Date.now()) / 1000));
    return NextResponse.json({ error: "Too many sign-in attempts. Try again in 15 minutes." }, { status: 429, headers: { "Retry-After": String(retryAfter) } });
  }

  const body = await request.json().catch(() => ({}));
  const email = String(body.email || "").trim().toLowerCase();
  const password = String(body.password || "");
  const sql = await getDb();
  const rows = await sql`SELECT email, password_hash FROM admins WHERE email = ${email} LIMIT 1`;
  const admin = rows[0] as { email: string; password_hash: string } | undefined;
  const valid = admin ? await compare(password, admin.password_hash) : false;

  if (!valid || !admin) {
    const lock = await recordFailedLogin(bucket);
    if (lock) {
      const retryAfter = Math.max(1, Math.ceil((lock.getTime() - Date.now()) / 1000));
      return NextResponse.json({ error: "Too many sign-in attempts. Try again in 15 minutes." }, { status: 429, headers: { "Retry-After": String(retryAfter) } });
    }
    return NextResponse.json({ error: "Email or password is incorrect." }, { status: 401 });
  }

  await clearLoginAttempts(bucket);
  const response = NextResponse.json({ ok: true });
  response.cookies.set(cookieName, createSession(admin.email), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 7 * 24 * 60 * 60,
  });
  return response;
}

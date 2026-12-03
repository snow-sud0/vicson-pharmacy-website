import { NextResponse } from "next/server";
import { createSession, cookieName } from "@/lib/auth";
import { ensureAdmin, getDb } from "@/lib/db";
import { ACCOUNT_MAX_ATTEMPTS, IP_MAX_ATTEMPTS, clearLoginAttempts, lockedUntil, loginBuckets, recordFailedLogin } from "@/lib/login-guard";
import { verifyAdminCredentials } from "@/lib/admin-initialization";
import { loginFailure } from "@/lib/login-failure";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    await ensureAdmin();
    const body = await request.json().catch(() => ({}));
    const email = String(body.email || "").trim().slice(0, 254).toLowerCase();
    const password = String(body.password || "");
    const buckets = loginBuckets(request, email);
    const locks = await Promise.all([lockedUntil(buckets.account), lockedUntil(buckets.ip)]);
    const existingLock = locks.find((lock) => lock !== null);
    if (existingLock) {
      const retryAfter = Math.max(1, Math.ceil((existingLock.getTime() - Date.now()) / 1000));
      return NextResponse.json({ error: "Too many sign-in attempts. Try again in 15 minutes." }, { status: 429, headers: { "Retry-After": String(retryAfter) } });
    }

    const sql = await getDb();
    const admin = await verifyAdminCredentials(sql, email, password);

    if (!admin) {
      const [accountLock, ipLock] = await Promise.all([
        recordFailedLogin(buckets.account, ACCOUNT_MAX_ATTEMPTS),
        recordFailedLogin(buckets.ip, IP_MAX_ATTEMPTS),
      ]);
      const lock = accountLock || ipLock;
      if (lock) {
        const retryAfter = Math.max(1, Math.ceil((lock.getTime() - Date.now()) / 1000));
        return NextResponse.json({ error: "Too many sign-in attempts. Try again in 15 minutes." }, { status: 429, headers: { "Retry-After": String(retryAfter) } });
      }
      return NextResponse.json({ error: "Email or password is incorrect." }, { status: 401 });
    }

    await clearLoginAttempts(buckets.account);
    const response = NextResponse.json({ ok: true });
    response.cookies.set(cookieName, createSession(admin.email), {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 7 * 24 * 60 * 60,
    });
    return response;
  } catch (error) {
    const failure = loginFailure(error);
    console.error(failure.logMessage);
    return NextResponse.json(failure.body, { status: failure.status });
  }
}

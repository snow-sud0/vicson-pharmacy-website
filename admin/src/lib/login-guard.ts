import { createHmac } from "node:crypto";
import { getDb } from "@/lib/db";

const WINDOW_MINUTES = 15;
export const ACCOUNT_MAX_ATTEMPTS = 5;
export const IP_MAX_ATTEMPTS = 30;

function hashBucket(value: string) {
  const secret = process.env.SESSION_SECRET || "local-development-only-session-secret-change-me";
  return createHmac("sha256", secret).update(value).digest("hex");
}

export function loginBuckets(request: Request, normalizedEmail: string) {
  const address = request.headers.get("x-real-ip") || request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  return {
    ip: hashBucket(`ip:${address}`),
    account: hashBucket(`account:${normalizedEmail}`),
  };
}

export async function lockedUntil(bucket: string) {
  const sql = await getDb();
  const rows = await sql`SELECT locked_until FROM login_attempts WHERE bucket_hash = ${bucket} LIMIT 1`;
  const value = rows[0]?.locked_until;
  if (!value) return null;
  const until = new Date(String(value));
  return Number.isFinite(until.getTime()) && until.getTime() > Date.now() ? until : null;
}

export async function recordFailedLogin(bucket: string, maxAttempts: number) {
  const sql = await getDb();
  const rows = await sql`
    INSERT INTO login_attempts (bucket_hash, attempts, window_started_at, locked_until)
    VALUES (${bucket}, 1, NOW(), NULL)
    ON CONFLICT (bucket_hash) DO UPDATE SET
      attempts = CASE
        WHEN login_attempts.window_started_at < NOW() - (${WINDOW_MINUTES} * INTERVAL '1 minute') THEN 1
        ELSE login_attempts.attempts + 1
      END,
      window_started_at = CASE
        WHEN login_attempts.window_started_at < NOW() - (${WINDOW_MINUTES} * INTERVAL '1 minute') THEN NOW()
        ELSE login_attempts.window_started_at
      END,
      locked_until = CASE
        WHEN login_attempts.window_started_at < NOW() - (${WINDOW_MINUTES} * INTERVAL '1 minute') THEN NULL
        WHEN login_attempts.attempts + 1 >= ${maxAttempts} THEN NOW() + (${WINDOW_MINUTES} * INTERVAL '1 minute')
        ELSE login_attempts.locked_until
      END
    RETURNING attempts, locked_until`;
  const until = rows[0]?.locked_until;
  return until ? new Date(String(until)) : null;
}

export async function clearLoginAttempts(bucket: string) {
  const sql = await getDb();
  await sql`DELETE FROM login_attempts WHERE bucket_hash = ${bucket}`;
}

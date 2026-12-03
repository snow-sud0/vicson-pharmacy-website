import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { getDb } from "@/lib/db";

export const cookieName = "vicson_admin";

function secret() {
  const value = process.env.SESSION_SECRET;
  if (process.env.NODE_ENV === "production" && (!value || value.length < 32 || value === "replace-with-a-random-secret-at-least-32-characters-long")) {
    throw new Error("Set SESSION_SECRET to a unique value of at least 32 characters before starting in production.");
  }
  return value || "local-development-only-session-secret-change-me";
}

function sign(payload: string) {
  return createHmac("sha256", secret()).update(payload).digest("hex");
}

export function createSession(email: string) {
  const payload = Buffer.from(JSON.stringify({ email, exp: Date.now() + 7 * 24 * 60 * 60 * 1000 })).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

export async function verifySession(token?: string) {
  if (!token) return false;
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return false;
  const expected = sign(payload);
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return false;

  let data: { email?: string; exp?: number };
  try {
    data = JSON.parse(Buffer.from(payload, "base64url").toString());
  } catch {
    return false;
  }
  if (!data.email || !data.exp || data.exp <= Date.now()) return false;
  const sql = await getDb();
  const rows = await sql`SELECT id FROM admins WHERE email = ${data.email} LIMIT 1`;
  return rows.length > 0;
}

export async function isAuthenticated() {
  return verifySession((await cookies()).get(cookieName)?.value);
}

export async function getAdmin() {
  const sql = await getDb();
  const rows = await sql`SELECT email, name, phone FROM admins ORDER BY id LIMIT 1`;
  if (!rows[0]) throw new Error("Admin account is not initialized.");
  return rows[0] as { email: string; name: string; phone: string };
}

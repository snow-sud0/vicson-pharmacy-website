import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { db, ensureAdmin } from "@/lib/db";

const cookieName = "vicson_admin";
function secret() { if (process.env.NODE_ENV === "production" && (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 32 || process.env.SESSION_SECRET === "replace-with-a-random-secret-at-least-32-characters-long")) throw new Error("Set SESSION_SECRET to a unique value of at least 32 characters before starting in production."); return process.env.SESSION_SECRET || "local-development-only-session-secret-change-me"; }
function sign(payload: string) { return createHmac("sha256", secret()).update(payload).digest("hex"); }
export function createSession(email: string) { const payload = Buffer.from(JSON.stringify({ email, exp: Date.now() + 7*24*60*60*1000 })).toString("base64url"); return `${payload}.${sign(payload)}`; }
export function verifySession(token?: string) {
  if (!token) return false; const [payload, signature] = token.split("."); if (!payload || !signature) return false;
  const expected = sign(payload); const a = Buffer.from(signature); const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a,b)) return false;
  try { const data = JSON.parse(Buffer.from(payload,"base64url").toString()); return data.exp > Date.now() && !!db.prepare("SELECT id FROM admins WHERE email=?").get(data.email); } catch { return false; }
}
export async function isAuthenticated() { return verifySession((await cookies()).get(cookieName)?.value); }
export { cookieName };

export function getAdmin() { ensureAdmin(); return db.prepare("SELECT id,email,name,phone FROM admins LIMIT 1").get() as {id:number;email:string;name:string;phone:string}; }

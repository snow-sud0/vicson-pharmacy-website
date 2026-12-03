import { NextResponse } from "next/server";
import { compare, hash } from "bcryptjs";
import { isAuthenticated } from "@/lib/auth";
import { getDb } from "@/lib/db";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!(await isAuthenticated())) return NextResponse.json({ error: "Sign in to change the password." }, { status: 401 });
  const body = await request.json().catch(() => ({}));
  const current = String(body.current || "");
  const next = String(body.next || "");
  if (next.length < 12) return NextResponse.json({ error: "Use at least 12 characters for the new password." }, { status: 400 });

  const sql = await getDb();
  const admins = await sql`SELECT id, password_hash FROM admins ORDER BY id LIMIT 1`;
  const admin = admins[0] as { id: string; password_hash: string } | undefined;
  if (!admin || !(await compare(current, admin.password_hash))) return NextResponse.json({ error: "Current password is incorrect." }, { status: 400 });
  await sql`UPDATE admins SET password_hash = ${await hash(next, 12)} WHERE id = ${admin.id}`;
  return NextResponse.json({ ok: true });
}

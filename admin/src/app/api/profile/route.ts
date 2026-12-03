import { NextResponse } from "next/server";
import { getAdmin, isAuthenticated } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function GET() {
  if (!(await isAuthenticated())) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  return NextResponse.json(await getAdmin());
}

export async function PATCH(request: Request) {
  if (!(await isAuthenticated())) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  const body = await request.json().catch(() => ({}));
  const name = String(body.name || "").trim();
  const phone = String(body.phone || "").trim();
  if (name.length < 2) return NextResponse.json({ error: "Enter a name with at least 2 characters." }, { status: 400 });
  const sql = await getDb();
  await sql`UPDATE admins SET name = ${name}, phone = ${phone} WHERE id = (SELECT id FROM admins ORDER BY id LIMIT 1)`;
  return NextResponse.json(await getAdmin());
}

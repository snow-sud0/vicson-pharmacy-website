import { NextResponse } from "next/server";
import { compare } from "bcryptjs";
import { createSession, cookieName } from "@/lib/auth";
import { db, ensureAdmin } from "@/lib/db";

export const runtime = "nodejs";
export async function POST(request: Request) {
  ensureAdmin();
  const body = await request.json().catch(() => ({}));
  const email = String(body.email || "").trim().toLowerCase(); const password = String(body.password || "");
  const admin = db.prepare("SELECT email,password_hash FROM admins WHERE email=?").get(email) as {email:string;password_hash:string}|undefined;
  if (!admin || !(await compare(password, admin.password_hash))) return NextResponse.json({error:"Email or password is incorrect."},{status:401});
  const response = NextResponse.json({ok:true});
  response.cookies.set(cookieName,createSession(admin.email),{httpOnly:true,secure:process.env.NODE_ENV==="production",sameSite:"lax",path:"/",maxAge:7*24*60*60});
  return response;
}

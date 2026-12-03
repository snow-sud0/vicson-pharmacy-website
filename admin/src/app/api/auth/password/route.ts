import { NextResponse } from "next/server";
import { compare, hash } from "bcryptjs";
import { isAuthenticated } from "@/lib/auth";
import { db, ensureAdmin } from "@/lib/db";
export const runtime="nodejs";
export async function POST(request:Request){ if(!(await isAuthenticated()))return NextResponse.json({error:"Sign in to change the password."},{status:401}); ensureAdmin(); const body=await request.json().catch(()=>({})); const current=String(body.current||""); const next=String(body.next||""); if(next.length<12)return NextResponse.json({error:"Use at least 12 characters for the new password."},{status:400}); const admin=db.prepare("SELECT id,password_hash FROM admins LIMIT 1").get() as {id:number;password_hash:string}; if(!(await compare(current,admin.password_hash)))return NextResponse.json({error:"Current password is incorrect."},{status:400}); db.prepare("UPDATE admins SET password_hash=? WHERE id=?").run(await hash(next,12),admin.id); return NextResponse.json({ok:true}); }

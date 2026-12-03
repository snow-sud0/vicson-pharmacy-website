import { NextResponse } from "next/server";
import { getAdmin, isAuthenticated } from "@/lib/auth";
import { db } from "@/lib/db";
export async function GET(){if(!(await isAuthenticated()))return NextResponse.json({error:"Sign in required."},{status:401});return NextResponse.json(getAdmin());}
export async function PATCH(request:Request){if(!(await isAuthenticated()))return NextResponse.json({error:"Sign in required."},{status:401});const body=await request.json().catch(()=>({}));const name=String(body.name||"").trim();const phone=String(body.phone||"").trim();if(name.length<2)return NextResponse.json({error:"Enter a name with at least 2 characters."},{status:400});db.prepare("UPDATE admins SET name=?,phone=? WHERE id=(SELECT id FROM admins LIMIT 1)").run(name,phone);return NextResponse.json(getAdmin());}

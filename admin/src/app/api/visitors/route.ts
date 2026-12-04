import { NextResponse } from "next/server";
import { isAuthenticated } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { getVisitorRows } from "@/lib/visitor-analytics-query";

export const runtime = "nodejs";

export async function GET(request: Request) {
  if (!(await isAuthenticated())) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  const url = new URL(request.url);
  const from = url.searchParams.get("from") || new Date(Date.now() - 30 * 86400000).toISOString().slice(0, 10);
  const to = url.searchParams.get("to") || new Date().toISOString().slice(0, 10);
  const grouping = url.searchParams.get("group") === "month" ? "month" : "day";
  const sql = await getDb();
  const rows = await getVisitorRows(sql, { from, to, grouping });
  return NextResponse.json({ rows });
}

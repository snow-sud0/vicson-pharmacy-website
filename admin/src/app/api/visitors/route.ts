import { NextResponse } from "next/server";
import { isAuthenticated } from "@/lib/auth";
import { getDb } from "@/lib/db";

export const runtime = "nodejs";

function startOfLagosDay(date: string) {
  const [year, month, day] = date.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day) - 3600000).toISOString();
}

export async function GET(request: Request) {
  if (!(await isAuthenticated())) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  const url = new URL(request.url);
  const from = url.searchParams.get("from") || new Date(Date.now() - 30 * 86400000).toISOString().slice(0, 10);
  const to = url.searchParams.get("to") || new Date().toISOString().slice(0, 10);
  const endDate = new Date(Date.parse(`${to}T00:00:00Z`) + 86400000).toISOString().slice(0, 10);
  const grouping = url.searchParams.get("group") === "month" ? "month" : "day";
  const truncUnit = grouping === "month" ? "month" : "day";
  const sql = await getDb();
  const rows = await sql`
    SELECT
      TO_CHAR(DATE_TRUNC(${truncUnit}, happened_at AT TIME ZONE 'Africa/Lagos'), 'YYYY-MM-DD') AS date,
      COUNT(*) FILTER (WHERE event = 'page_view')::int AS views,
      COUNT(DISTINCT visitor_id) FILTER (WHERE event = 'page_view')::int AS visitors,
      COUNT(*) FILTER (WHERE event = 'enquire_click')::int AS clicks,
      COALESCE(SUM(duration_seconds) FILTER (WHERE event = 'time_on_site'), 0)::int AS time_seconds,
      COUNT(*) FILTER (WHERE event = 'time_on_site' AND duration_seconds > 0)::int AS sessions
    FROM events
    WHERE happened_at >= ${startOfLagosDay(from)} AND happened_at < ${startOfLagosDay(endDate)}
    GROUP BY DATE_TRUNC(${truncUnit}, happened_at AT TIME ZONE 'Africa/Lagos')
    ORDER BY date DESC`;
  return NextResponse.json({ rows });
}

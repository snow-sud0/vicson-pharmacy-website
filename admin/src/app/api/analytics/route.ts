import { NextResponse } from "next/server";
import { isAuthenticated } from "@/lib/auth";
import { getDb } from "@/lib/db";

export const runtime = "nodejs";
const DAY = 86400000;

function dayKey(date: Date) {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Lagos", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(date);
  const get = (type: string) => parts.find((part) => part.type === type)?.value || "00";
  return `${get("year")}-${get("month")}-${get("day")}`;
}
function dayStart(key: string) {
  const [year, month, day] = key.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day) - 3600000);
}
function shiftKey(key: string, amount: number) {
  const [year, month, day] = key.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day + amount)).toISOString().slice(0, 10);
}
function dayDiff(from: string, to: string) {
  return Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / DAY);
}
function lagosHour(date: Date) {
  return Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Lagos", hour: "2-digit", hourCycle: "h23" }).format(date));
}
function prevStartKeyForMonth(key: string) {
  const [year, month] = key.split("-").map(Number);
  return `${new Date(Date.UTC(year, month - 2, 1)).toISOString().slice(0, 7)}-01`;
}

export async function GET(request: Request) {
  if (!(await isAuthenticated())) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  const sql = await getDb();
  const url = new URL(request.url);
  const mode = url.searchParams.get("range") || "7d";
  const now = new Date();
  const todayKey = dayKey(now);
  let startKey = todayKey;
  let end = now;
  let prevStartKey = shiftKey(todayKey, -7);
  let prevEndKey = todayKey;
  let unit: "hour" | "day" | "month" = "day";
  let count = 7;

  if (mode === "today") {
    prevStartKey = shiftKey(todayKey, -1); prevEndKey = todayKey; count = 24; unit = "hour";
  } else if (mode === "30d") {
    startKey = shiftKey(todayKey, -29); prevStartKey = shiftKey(startKey, -30); prevEndKey = startKey; count = 30;
  } else if (mode === "month") {
    const month = todayKey.slice(0, 7); startKey = `${month}-01`;
    const previousMonth = new Date(`${month}-01T00:00:00Z`); previousMonth.setUTCMonth(previousMonth.getUTCMonth() - 1);
    prevStartKey = `${previousMonth.toISOString().slice(0, 7)}-01`; prevEndKey = startKey; count = dayDiff(startKey, todayKey) + 1;
  } else if (mode === "custom") {
    const from = url.searchParams.get("from"); const to = url.searchParams.get("to");
    if (from && to) {
      startKey = from; end = new Date(dayStart(shiftKey(to, 1)).getTime() - 1);
      count = Math.min(90, Math.max(1, dayDiff(from, to) + 1)); prevEndKey = startKey; prevStartKey = shiftKey(startKey, -count);
    }
  } else {
    startKey = shiftKey(todayKey, -6); count = 7; prevEndKey = startKey; prevStartKey = shiftKey(startKey, -7);
  }

  const start = dayStart(startKey); const prevStart = dayStart(prevStartKey); const prevEnd = dayStart(prevEndKey);
  const [events, previous, todayEvents, todayPrevious, monthEvents, monthPrevious] = await Promise.all([
    sql`SELECT event, path, happened_at, visitor_id, device, referrer, duration_seconds FROM events WHERE happened_at >= ${start.toISOString()} AND happened_at <= ${end.toISOString()}`,
    sql`SELECT event, visitor_id FROM events WHERE happened_at >= ${prevStart.toISOString()} AND happened_at < ${prevEnd.toISOString()}`,
    sql`SELECT event, visitor_id FROM events WHERE happened_at >= ${dayStart(todayKey).toISOString()}`,
    sql`SELECT event, visitor_id FROM events WHERE happened_at >= ${dayStart(shiftKey(todayKey, -1)).toISOString()} AND happened_at < ${dayStart(todayKey).toISOString()}`,
    sql`SELECT event, visitor_id FROM events WHERE happened_at >= ${dayStart(`${todayKey.slice(0, 7)}-01`).toISOString()}`,
    sql`SELECT event, visitor_id FROM events WHERE happened_at >= ${dayStart(prevStartKeyForMonth(todayKey)).toISOString()} AND happened_at < ${dayStart(`${todayKey.slice(0, 7)}-01`).toISOString()}`,
  ]) as any[][];

  const days = Array.from({ length: count }, (_, index) => {
    const key = unit === "hour" ? String(index) : shiftKey(startKey, index);
    return { d: unit === "hour" ? start : new Date(`${key}T12:00:00Z`), key };
  });
  const series = days.map(({ d, key }) => {
    const matching = events.filter((event: any) => unit === "hour" ? lagosHour(new Date(event.happened_at)) === Number(key) : dayKey(new Date(event.happened_at)) === key);
    return {
      key,
      label: unit === "hour" ? `${Number(key).toString().padStart(2, "0")}:00` : new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Lagos", day: "numeric", month: "short" }).format(d),
      visitors: new Set(matching.filter((event: any) => event.event === "page_view").map((event: any) => event.visitor_id)).size,
      views: matching.filter((event: any) => event.event === "page_view").length,
      clicks: matching.filter((event: any) => event.event === "enquire_click").length,
    };
  });
  const countVisitors = (rows: any[]) => new Set(rows.filter((event) => event.event === "page_view").map((event) => event.visitor_id)).size;
  const visitors = countVisitors(events); const previousVisitors = countVisitors(previous);
  const clicks = events.filter((event: any) => event.event === "enquire_click").length;
  const previousClicks = previous.filter((event) => event.event === "enquire_click").length;
  const pctChange = (current: number, prior: number) => prior ? Math.round((current - prior) / prior * 100) : 0;
  const tally = (rows: any[], field: string) => Object.entries(rows.reduce((acc: Record<string, number>, event: any) => {
    const value = String(event[field] || "Direct"); acc[value] = (acc[value] || 0) + 1; return acc;
  }, {})).sort((a, b) => Number(b[1]) - Number(a[1])).slice(0, 5).map(([name, value]) => ({ name, value }));
  const viewsOnly = events.filter((event: any) => event.event === "page_view");
  const sectionsOnly = events.filter((event: any) => event.event === "section_view");
  const devices = tally(viewsOnly, "device");
  const mobile = Number(devices.find((item) => item.name === "mobile")?.value || 0);
  const desktop = Number(devices.find((item) => item.name === "desktop")?.value || 0);
  const hours = Array.from({ length: 24 }, (_, hour) => ({ hour, total: events.filter((event: any) => lagosHour(new Date(event.happened_at)) === hour && event.event === "page_view").length })).sort((a, b) => b.total - a.total).slice(0, 3);
  const durations = events.filter((event: any) => event.event === "time_on_site" && event.duration_seconds > 0);
  const averageSeconds = durations.length ? Math.round(durations.reduce((sum: number, event: any) => sum + Number(event.duration_seconds), 0) / durations.length) : 0;
  const todayCount = countVisitors(todayEvents); const todayPreviousCount = countVisitors(todayPrevious);
  const monthCount = countVisitors(monthEvents); const monthPreviousCount = countVisitors(monthPrevious);

  return NextResponse.json({
    range: mode, series, visitors, views: viewsOnly.length, clicks,
    change: pctChange(visitors, previousVisitors), clicksChange: pctChange(clicks, previousClicks),
    today: todayCount, todayChange: pctChange(todayCount, todayPreviousCount),
    month: monthCount, monthChange: pctChange(monthCount, monthPreviousCount),
    monthViews: monthEvents.filter((event) => event.event === "page_view").length,
    previousVisitors, averageSeconds,
    testData: events.some((event: any) => String(event.visitor_id).startsWith("test_")),
    devices: { mobile, desktop, total: mobile + desktop },
    topPages: tally(viewsOnly, "path"), topSections: tally(sectionsOnly, "path"), sources: tally(viewsOnly, "referrer"),
    peakHours: hours, updatedAt: new Date().toISOString(),
  });
}

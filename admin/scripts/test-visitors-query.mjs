import assert from "node:assert/strict";
import { test } from "node:test";
import { getVisitorRows, visitorDateRangeBounds } from "../src/lib/visitor-analytics-query.ts";

function captureQuery() {
  return async (strings, ...values) => ({ query: strings.join("?").replace(/\s+/g, " ").trim(), values });
}

test("visitor date range includes both requested Lagos calendar days", () => {
  assert.deepEqual(visitorDateRangeBounds("2026-12-01", "2026-12-31"), {
    start: "2026-11-30T23:00:00.000Z",
    end: "2026-12-31T23:00:00.000Z",
  });
});

test("daily query groups by the selected date expression and uses an exclusive end bound", async () => {
  const query = await getVisitorRows(captureQuery(), { from: "2026-12-01", to: "2026-12-07", grouping: "day" });

  assert.match(query.query, /GROUP BY 1\s+ORDER BY date DESC$/);
  assert.equal((query.query.match(/DATE_TRUNC\(/g) || []).length, 1);
  assert.match(query.query, /COUNT\(\*\) FILTER \(WHERE event = 'page_view'\)::int AS views/);
  assert.match(query.query, /COUNT\(DISTINCT visitor_id\) FILTER \(WHERE event = 'page_view'\)::int AS visitors/);
  assert.match(query.query, /COUNT\(\*\) FILTER \(WHERE event = 'enquire_click'\)::int AS clicks/);
  assert.match(query.query, /COALESCE\(SUM\(duration_seconds\) FILTER \(WHERE event = 'time_on_site'\), 0\)::int AS time_seconds/);
  assert.match(query.query, /COUNT\(\*\) FILTER \(WHERE event = 'time_on_site' AND duration_seconds > 0\)::int AS sessions/);
  assert.deepEqual(query.values, [
    "day",
    "2026-11-30T23:00:00.000Z",
    "2026-12-07T23:00:00.000Z",
  ]);
  assert.match(query.query, /happened_at >= \? AND happened_at < \?/);
});

test("monthly query retains month grouping and Lagos date bounds", async () => {
  const query = await getVisitorRows(captureQuery(), { from: "2026-11-01", to: "2026-12-31", grouping: "month" });

  assert.match(query.query, /GROUP BY 1\s+ORDER BY date DESC$/);
  assert.deepEqual(query.values, [
    "month",
    "2026-10-31T23:00:00.000Z",
    "2026-12-31T23:00:00.000Z",
  ]);
});

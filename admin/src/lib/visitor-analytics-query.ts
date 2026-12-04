type VisitorGrouping = "day" | "month";
type VisitorSql = (strings: TemplateStringsArray, ...values: unknown[]) => Promise<Record<string, unknown>[]>;

const DAY_MS = 86_400_000;

function startOfLagosDay(date: string) {
  const [year, month, day] = date.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day) - 3_600_000).toISOString();
}

export function visitorDateRangeBounds(from: string, to: string) {
  const endDate = new Date(Date.parse(`${to}T00:00:00Z`) + DAY_MS).toISOString().slice(0, 10);
  return {
    start: startOfLagosDay(from),
    end: startOfLagosDay(endDate),
  };
}

export function getVisitorRows(
  sql: VisitorSql,
  { from, to, grouping }: { from: string; to: string; grouping: VisitorGrouping },
) {
  const { start, end } = visitorDateRangeBounds(from, to);
  const truncUnit = grouping === "month" ? "month" : "day";

  return sql`
    SELECT
      TO_CHAR(DATE_TRUNC(${truncUnit}, happened_at AT TIME ZONE 'Africa/Lagos'), 'YYYY-MM-DD') AS date,
      COUNT(*) FILTER (WHERE event = 'page_view')::int AS views,
      COUNT(DISTINCT visitor_id) FILTER (WHERE event = 'page_view')::int AS visitors,
      COUNT(*) FILTER (WHERE event = 'enquire_click')::int AS clicks,
      COALESCE(SUM(duration_seconds) FILTER (WHERE event = 'time_on_site'), 0)::int AS time_seconds,
      COUNT(*) FILTER (WHERE event = 'time_on_site' AND duration_seconds > 0)::int AS sessions
    FROM events
    WHERE happened_at >= ${start} AND happened_at < ${end}
    GROUP BY 1
    ORDER BY date DESC`;
}

"use client";
import { useMemo } from "react";
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

type Point = { key: string; label: string; visitors: number; views: number; clicks: number };
export function OverviewChart({ series, range }: { series: Point[]; range: string }) {
  const max = useMemo(() => Math.max(0, ...series.map(x => x.visitors)), [series]);
  const maxIndex = useMemo(() => series.reduce((best, x, i) => x.visitors > (series[best]?.visitors ?? -1) ? i : best, 0), [series]);
  return <div className="chart-wrap" role="img" aria-label={`Bar chart of unique visitors for ${range}`}><ResponsiveContainer width="100%" height="100%"><BarChart data={series} margin={{ top: 10, right: 5, left: -22, bottom: 2 }} barCategoryGap={range === "today" ? "38%" : "30%"}><CartesianGrid vertical={false} stroke="#e9f0eb" strokeDasharray="3 5"/><XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: "#85928a" }} interval={range === "today" ? 3 : range === "30d" ? 4 : 0}/><YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: "#85928a" }}/><Tooltip cursor={{ fill: "#eaf4ed", opacity: .55 }} content={({ active, payload, label }) => active && payload?.length ? <div className="chart-tooltip"><strong>{label}</strong><div style={{ marginTop: 4 }}>{payload[0].value} unique visitors</div></div> : null}/><Bar dataKey="visitors" radius={[7, 7, 2, 2]} maxBarSize={range === "today" ? 18 : 33} animationDuration={350}>{series.map((entry, i) => <Cell key={entry.key} fill={i === maxIndex && max > 0 ? "#0f3d2e" : i % 2 === 0 ? "#1f8a5b" : "#a8e0c2"}/>)}</Bar></BarChart></ResponsiveContainer></div>;
}

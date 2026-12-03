"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { AlertTriangle, CheckCheck, Clock3, Phone, RefreshCw, Search } from "lucide-react";
import { Chip, ErrorState, formatNumber, PageIntro, Panel, relativeTime } from "@/components/ui";

type Lead = { id: string | number; date: string; name: string; email: string; phone: string; message: string; label: string; contacted: boolean };
type Stats = { total: number; HOT: number; WARM: number; CHECK: number; waiting: number; oldestWaiting: Lead | null };
export function Enquiries() {
  const [rows, setRows] = useState<Lead[]>([]);
  const [stats, setStats] = useState<Stats>({ total: 0, HOT: 0, WARM: 0, CHECK: 0, waiting: 0, oldestWaiting: null });
  const [query, setQuery] = useState(""); const [label, setLabel] = useState("all"); const [status, setStatus] = useState("all");
  const [updated, setUpdated] = useState(""); const [error, setError] = useState(""); const [busy, setBusy] = useState(true); const [tick, setTick] = useState(0);
  const load = useCallback(async () => {
    try { const r = await fetch("/api/enquiries", { cache: "no-store" }); const d = await r.json(); if (!r.ok) throw new Error(d.error || "Enquiries could not be loaded."); setRows(d.rows); setStats(d.stats); setUpdated(d.updatedAt); setError(""); }
    catch (e) { setError(e instanceof Error ? e.message : "Could not load enquiries."); } finally { setBusy(false); }
  }, []);
  useEffect(() => { void load(); const id = setInterval(() => { void load(); setTick(x => x + 1); }, 60000); return () => clearInterval(id); }, [load]);
  const filtered = useMemo(() => rows.filter(x => (label === "all" || x.label === label) && (status === "all" || (status === "waiting" ? !x.contacted : x.contacted)) && (!query || `${x.name} ${x.email} ${x.phone} ${x.message}`.toLowerCase().includes(query.toLowerCase()))).sort((a, b) => (a.label === "CHECK" ? 0 : 1) - (b.label === "CHECK" ? 0 : 1) || Date.parse(b.date) - Date.parse(a.date)), [rows, label, status, query]);
  const oldest = stats.oldestWaiting;
  return <>
    <PageIntro title="Enquiries" subtitle="Customer messages from the Vicson website, newest first." action={<div className="refresh-note"><RefreshCw size={13}/>{updated ? `Updated ${relativeTime(updated)}` : "Loading update time"}</div>}/>
    {error ? <ErrorState message={error} onRetry={() => { setBusy(true); void load(); }}/> : <>
      <div className="enquiries-layout" style={{ marginBottom: 16 }}>
        <Panel title="Enquiry overview" note="Counts include all entries in the connected source">
          <div className="metric-stack" style={{ marginTop: 15 }}><Metric label="Total enquiries" value={stats.total}/><Metric label="Waiting now" value={stats.waiting}/><Metric label="HOT" value={stats.HOT} tone="hot"/><Metric label="WARM" value={stats.WARM} tone="warm"/><Metric label="CHECK" value={stats.CHECK} tone="check"/><Metric label="Oldest waiting" value={oldest ? relativeTime(oldest.date) : "None"}/></div>
          {oldest && <p className="panel-note" style={{ marginTop: 13 }}>Waiting since {new Date(oldest.date).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}</p>}
        </Panel>
        <Panel title="Needs attention" note="Health-related messages should be reviewed by the pharmacist">
          <div className="attention-banner" style={{ marginTop: 15 }}><AlertTriangle size={15} style={{ verticalAlign: "middle", marginRight: 6 }}/>CHECK entries are shown first. Contact the customer directly; this dashboard does not assess or answer health questions.</div>
          <p className="panel-note">This is an enquiry inbox for pharmacy staff. It does not provide medical guidance.</p>
        </Panel>
      </div>
      <Panel title="Latest enquiries" note={`Showing ${filtered.length} of the latest ${Math.min(20, stats.total)} entries`} action={<div className="table-tools"><label className="search-box"><Search size={14}/><input aria-label="Search enquiries" placeholder="Search name or message" value={query} onChange={e => setQuery(e.target.value)}/></label><select className="select-control" aria-label="Filter by label" value={label} onChange={e => setLabel(e.target.value)}><option value="all">All labels</option><option value="HOT">HOT</option><option value="WARM">WARM</option><option value="CHECK">CHECK</option></select><select className="select-control" aria-label="Filter by contact status" value={status} onChange={e => setStatus(e.target.value)}><option value="all">All statuses</option><option value="waiting">Waiting</option><option value="contacted">Contacted</option></select></div>}>
        {busy ? <div className="skeleton" style={{ marginTop: 15 }}/> : filtered.length ? filtered.map(x => <article key={x.id} className="lead-card"><div className="lead-top"><strong className="enquiry-name">{x.name}</strong><div style={{ display: "flex", gap: 6 }}><Chip label={x.label}/>{x.email.endsWith(".test") && <span className="chip neutral">Test record</span>}</div></div><div className="lead-contact"><span>{x.email || "No email provided"}</span><span><Phone size={11} style={{ verticalAlign: "-2px" }}/> {x.phone || "No phone provided"}</span><span>{new Date(x.date).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}</span></div><p className="lead-message">{x.message}</p><div className="lead-actions"><span className={x.contacted ? "chip neutral" : "chip warm"}>{x.contacted ? <><CheckCheck size={11}/> Contacted</> : <><Clock3 size={11}/> Waiting · {relativeTime(x.date)}</>}</span><a className="text-button" href={x.phone ? `tel:${x.phone}` : x.email ? `mailto:${x.email}` : undefined}>Contact customer</a></div></article>) : <div className="empty-state" style={{ marginTop: 14 }}><strong>{rows.length ? "No matching enquiries" : "No entries yet"}</strong>{rows.length ? "Try clearing a filter or changing your search." : "Website enquiries will appear here after a customer submits the form. Connect the published sheet CSV to show live entries."}</div>}
      </Panel>
      <p className="refresh-note" style={{ justifyContent: "flex-end", marginTop: 10 }}>Refreshes every 60 seconds{tick > 0 ? ` · refreshed ${tick} ${tick === 1 ? "time" : "times"}` : ""}</p>
    </>}
  </>;
}
function Metric({ label, value, tone }: { label: string; value: number | string; tone?: string }) { return <div className="mini-metric"><span>{label}</span><strong style={{ color: tone === "check" ? "#a83232" : tone === "hot" ? "#a64b26" : tone === "warm" ? "#82600a" : undefined }}>{typeof value === "number" ? formatNumber(value) : value}</strong></div>; }

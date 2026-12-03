import { DatabaseSync } from "node:sqlite";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const file = process.env.DATABASE_PATH || "./data/vicson.db";
const dbPath = path.isAbsolute(file) ? file : path.join(root, file);
fs.mkdirSync(path.dirname(dbPath), { recursive: true });

const globalForDb = globalThis as typeof globalThis & { vicsonDb?: DatabaseSync };
export const db = globalForDb.vicsonDb ?? new DatabaseSync(dbPath);
if (process.env.NODE_ENV !== "production") globalForDb.vicsonDb = db;
db.exec("PRAGMA journal_mode = WAL");
db.exec("PRAGMA foreign_keys = ON");
db.exec(`
  CREATE TABLE IF NOT EXISTS admins (id INTEGER PRIMARY KEY, email TEXT NOT NULL UNIQUE, password_hash TEXT NOT NULL, name TEXT NOT NULL, phone TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
  CREATE TABLE IF NOT EXISTS events (id INTEGER PRIMARY KEY AUTOINCREMENT, event TEXT NOT NULL, path TEXT NOT NULL, happened_at TEXT NOT NULL, visitor_id TEXT NOT NULL, device TEXT NOT NULL, referrer TEXT NOT NULL DEFAULT 'Direct', duration_seconds INTEGER NOT NULL DEFAULT 0);
  CREATE INDEX IF NOT EXISTS idx_events_happened ON events(happened_at);
  CREATE INDEX IF NOT EXISTS idx_events_visitor ON events(visitor_id);
  CREATE TABLE IF NOT EXISTS enquiries (id INTEGER PRIMARY KEY AUTOINCREMENT, date TEXT NOT NULL, name TEXT NOT NULL, email TEXT NOT NULL, phone TEXT NOT NULL, message TEXT NOT NULL, label TEXT NOT NULL, contacted INTEGER NOT NULL DEFAULT 0);
`);
const eventColumns = db.prepare("PRAGMA table_info(events)").all() as {name:string}[];
if (!eventColumns.some(column => column.name === "duration_seconds")) db.exec("ALTER TABLE events ADD COLUMN duration_seconds INTEGER NOT NULL DEFAULT 0");

export function ensureAdmin() {
  const { hashSync } = require("bcryptjs") as typeof import("bcryptjs");
  const email = process.env.ADMIN_EMAIL || "benson@vicsonpharmacy.ng";
  const existing = db.prepare("SELECT id FROM admins WHERE email = ?").get(email);
  if (!existing) {
    if (process.env.NODE_ENV === "production" && !process.env.ADMIN_PASSWORD) throw new Error("Set ADMIN_PASSWORD before initializing the production admin account.");
    const password = process.env.ADMIN_PASSWORD || "ChangeThisBeforeDeploying_2026!";
    if (process.env.NODE_ENV === "production" && (password.length < 12 || password === "ChangeThisBeforeDeploying_2026!")) throw new Error("Set ADMIN_PASSWORD to a unique value of at least 12 characters before initializing the production admin account.");
    db.prepare("INSERT INTO admins(email,password_hash,name,phone) VALUES(?,?,?,?)").run(email, hashSync(password, 12), "Benson Umuenyen", "+234 803 000 0000");
  }
}

export type Enquiry = { id: number | string; date: string; name: string; email: string; phone: string; message: string; label: string; contacted: boolean };
function normalizeSheetDate(value:string){const input=value.trim();const uk=input.match(/^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{4})(?:[ ,T](\d{1,2}):(\d{2})(?::(\d{2}))?)?$/);if(uk){const date=new Date(Number(uk[3]),Number(uk[2])-1,Number(uk[1]),Number(uk[4]||0),Number(uk[5]||0),Number(uk[6]||0));return date.toISOString();}const parsed=Date.parse(input);return Number.isFinite(parsed)?new Date(parsed).toISOString():input;}
export function parseSheetRow(row: Record<string,string>, index: number): Enquiry {
  const normalized: Record<string,string> = {};
  for (const [key, value] of Object.entries(row)) normalized[key.trim().replace(/^\uFEFF/,"").toLowerCase()] = String(value ?? "").trim();
  const date = normalized.date ? normalizeSheetDate(normalized.date) : ""; const name = normalized.name || "Customer"; const email = normalized.email || "";
  const id = createHash("sha256").update(`${date}|${name}|${email}`).digest("hex").slice(0,20);
  return { id: `sheet-${id}`, date, name, email, phone: normalized.phone || "", message: normalized.message || "", label: (normalized.label || "WARM").toUpperCase(), contacted: /^(yes|true|1)$/i.test(normalized.contacted || "") };
}

export async function getEnquiries(): Promise<Enquiry[]> {
  const url = process.env.SHEET_CSV_URL;
  if (url) {
    const response = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(10000) });
    if (!response.ok) throw new Error(`Google Sheet returned ${response.status}. Check that its CSV link is published and correct.`);
    const text = await response.text();
    const rows = parseCsv(text);
    return rows.slice(1).filter(row => row.length >= 6).map((cells, index) => parseSheetRow(Object.fromEntries(rows[0].map((key, i) => [key, cells[i] || ""])), index)).sort((a,b) => Date.parse(b.date) - Date.parse(a.date));
  }
  return db.prepare("SELECT id,date,name,email,phone,message,label,contacted FROM enquiries ORDER BY date DESC").all().map((e: any) => ({...e, contacted: !!e.contacted}));
}

function parseCsv(input: string): string[][] {
  const rows: string[][] = []; let row: string[] = []; let cell = ""; let quoted = false;
  for (let i = 0; i < input.length; i++) { const ch = input[i]; if (ch === '"' && quoted && input[i+1] === '"') { cell += '"'; i++; } else if (ch === '"') quoted = !quoted; else if (ch === "," && !quoted) { row.push(cell); cell = ""; } else if ((ch === "\n" || ch === "\r") && !quoted) { if (ch === "\r" && input[i+1] === "\n") i++; row.push(cell); rows.push(row); row=[]; cell=""; } else cell += ch; }
  if (cell || row.length) { row.push(cell); rows.push(row); } return rows;
}

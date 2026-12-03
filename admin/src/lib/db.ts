import { neon } from "@neondatabase/serverless";
import { ensureAdminAccount } from "@/lib/admin-initialization";

type Sql = (strings: TemplateStringsArray, ...values: unknown[]) => Promise<Record<string, any>[]>;
const globalForDb = globalThis as typeof globalThis & {
  vicsonSql?: Sql;
  vicsonSchema?: Promise<void>;
};

function client(): Sql {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("Set DATABASE_URL to a Neon Postgres connection string.");
  globalForDb.vicsonSql ??= neon(url) as unknown as Sql;
  return globalForDb.vicsonSql;
}

export async function getDb(): Promise<Sql> {
  const sql = client();
  globalForDb.vicsonSchema ??= (async () => {
    await sql`CREATE TABLE IF NOT EXISTS admins (
      id BIGSERIAL PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      name TEXT NOT NULL,
      phone TEXT NOT NULL DEFAULT '',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )`;
    await sql`CREATE TABLE IF NOT EXISTS events (
      id BIGSERIAL PRIMARY KEY,
      event TEXT NOT NULL CHECK (event IN ('page_view', 'enquire_click', 'time_on_site', 'section_view')),
      path TEXT NOT NULL,
      happened_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      visitor_id TEXT NOT NULL,
      device TEXT NOT NULL,
      referrer TEXT NOT NULL DEFAULT 'Direct',
      duration_seconds INTEGER NOT NULL DEFAULT 0
    )`;
    await sql`CREATE INDEX IF NOT EXISTS idx_events_happened ON events (happened_at)`;
    await sql`CREATE INDEX IF NOT EXISTS idx_events_visitor ON events (visitor_id)`;
    await sql`CREATE TABLE IF NOT EXISTS login_attempts (
      bucket_hash TEXT PRIMARY KEY,
      attempts INTEGER NOT NULL DEFAULT 0,
      window_started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      locked_until TIMESTAMPTZ
    )`;
    await sql`CREATE TABLE IF NOT EXISTS public_enquiry_limits (
      bucket_hash TEXT PRIMARY KEY,
      requests INTEGER NOT NULL DEFAULT 0,
      window_started_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )`;
  })();
  await globalForDb.vicsonSchema;
  return sql;
}

export async function ensureAdmin() {
  const sql = await getDb();
  await ensureAdminAccount(sql);
}

export type Enquiry = {
  id: string;
  date: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  label: string;
  contacted: boolean;
};

function normalizeSheetDate(value: string) {
  const input = value.trim();
  const uk = input.match(/^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{4})(?:[ ,T](\d{1,2}):(\d{2})(?::(\d{2}))?)?$/);
  if (uk) return new Date(Number(uk[3]), Number(uk[2]) - 1, Number(uk[1]), Number(uk[4] || 0), Number(uk[5] || 0), Number(uk[6] || 0)).toISOString();
  const parsed = Date.parse(input);
  return Number.isFinite(parsed) ? new Date(parsed).toISOString() : input;
}

export function parseSheetRow(row: Record<string, unknown>, index: number): Enquiry {
  const normalized: Record<string, string> = {};
  for (const [key, value] of Object.entries(row)) normalized[key.trim().replace(/^\uFEFF/, "").toLowerCase()] = String(value ?? "").trim();
  const date = normalized.date ? normalizeSheetDate(normalized.date) : "";
  const name = normalized.name || "Customer";
  const email = normalized.email || "";
  const id = `${date}|${name}|${email}|${index}`;
  return {
    id,
    date,
    name,
    email,
    phone: normalized.phone || "",
    message: normalized.message || "",
    label: (normalized.label || "WARM").toUpperCase(),
    contacted: /^(yes|true|1)$/i.test(normalized.contacted || ""),
  };
}

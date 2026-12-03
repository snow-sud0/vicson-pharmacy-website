import { neon } from "@neondatabase/serverless";
import bcrypt from "bcryptjs";
import { existsSync } from "node:fs";

if (!process.env.DATABASE_URL && existsSync(".env.local") && process.loadEnvFile) process.loadEnvFile(".env.local");
if (!process.env.DATABASE_URL) throw new Error("Set DATABASE_URL in .env.local before seeding the demo database.");

const sql = neon(process.env.DATABASE_URL);
await sql`CREATE TABLE IF NOT EXISTS admins (
  id BIGSERIAL PRIMARY KEY, email TEXT NOT NULL UNIQUE, password_hash TEXT NOT NULL,
  name TEXT NOT NULL, phone TEXT NOT NULL DEFAULT '', created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
)`;
await sql`CREATE TABLE IF NOT EXISTS events (
  id BIGSERIAL PRIMARY KEY,
  event TEXT NOT NULL CHECK (event IN ('page_view', 'enquire_click', 'time_on_site', 'section_view')),
  path TEXT NOT NULL, happened_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), visitor_id TEXT NOT NULL,
  device TEXT NOT NULL, referrer TEXT NOT NULL DEFAULT 'Direct', duration_seconds INTEGER NOT NULL DEFAULT 0
)`;
await sql`CREATE INDEX IF NOT EXISTS idx_events_happened ON events (happened_at)`;
await sql`CREATE INDEX IF NOT EXISTS idx_events_visitor ON events (visitor_id)`;
await sql`CREATE TABLE IF NOT EXISTS login_attempts (
  bucket_hash TEXT PRIMARY KEY, attempts INTEGER NOT NULL DEFAULT 0,
  window_started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), locked_until TIMESTAMPTZ
)`;
await sql`CREATE TABLE IF NOT EXISTS public_enquiry_limits (
  bucket_hash TEXT PRIMARY KEY, requests INTEGER NOT NULL DEFAULT 0,
  window_started_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
)`;

const email = (process.env.ADMIN_EMAIL || "benson@vicsonpharmacy.ng").trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD || "ChangeThisBeforeDeploying_2026!";
if (process.env.NODE_ENV === "production" && (!process.env.ADMIN_PASSWORD || password.length < 12 || password === "ChangeThisBeforeDeploying_2026!")) {
  throw new Error("Use a unique ADMIN_PASSWORD of at least 12 characters before seeding production.");
}
await sql`INSERT INTO admins (email, password_hash, name, phone)
  VALUES (${email}, ${await bcrypt.hash(password, 12)}, 'Benson Umuenyen', '+234 803 000 0000')
  ON CONFLICT (email) DO NOTHING`;

const countRows = await sql`SELECT COUNT(*)::int AS total FROM events`;
if (Number(countRows[0].total) === 0) {
  const pages = ["/", "/services", "/delivery", "/contact", "/about"];
  const sections = ["#services", "#enquiry-form", "#delivery", "#opening-hours", "#contact"];
  const sources = ["Direct", "Google", "WhatsApp", "Instagram", "Direct"];
  const statements = [];
  const now = new Date();
  for (let day = 0; day < 45; day++) {
    const date = new Date(now); date.setDate(now.getDate() - day);
    const count = Math.max(18, Math.round(54 + 25 * Math.sin(day / 5) + Math.random() * 48 - (day % 7 === 0 ? 15 : 0)));
    for (let index = 0; index < count; index++) {
      const happened = new Date(date); happened.setUTCHours(6 + Math.floor(Math.random() * 14), Math.floor(Math.random() * 60), 0, 0);
      const visitor = `test_${day}_${Math.floor(index * (0.72 + Math.random() * 0.18))}`;
      const page = pages[Math.floor(Math.random() * pages.length)];
      const device = Math.random() < 0.73 ? "mobile" : "desktop";
      const source = sources[Math.floor(Math.random() * sources.length)];
      statements.push(sql`INSERT INTO events (event, path, happened_at, visitor_id, device, referrer, duration_seconds)
        VALUES ('page_view', ${page}, ${happened.toISOString()}, ${visitor}, ${device}, ${source}, 0)`);
      if (Math.random() < 0.1) statements.push(sql`INSERT INTO events (event, path, happened_at, visitor_id, device, referrer, duration_seconds)
        VALUES ('enquire_click', ${page}, ${happened.toISOString()}, ${visitor}, ${device}, ${source}, 0)`);
      if (Math.random() < 0.58) statements.push(sql`INSERT INTO events (event, path, happened_at, visitor_id, device, referrer, duration_seconds)
        VALUES ('time_on_site', ${page}, ${new Date(happened.getTime() + 5000).toISOString()}, ${visitor}, ${device}, ${source}, ${15 + Math.floor(Math.random() * 160)})`);
      if (Math.random() < 0.3) {
        const section = sections[Math.floor(Math.random() * sections.length)];
        statements.push(sql`INSERT INTO events (event, path, happened_at, visitor_id, device, referrer, duration_seconds)
          VALUES ('section_view', ${section}, ${happened.toISOString()}, ${visitor}, ${device}, ${source}, 0)`);
      }
    }
  }
  for (let index = 0; index < statements.length; index += 80) await sql.transaction(statements.slice(index, index + 80));
}

console.log("Demo admin and synthetic analytics are ready. Do not run this seed against production data.");

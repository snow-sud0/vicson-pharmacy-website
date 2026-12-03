import bcrypt from "bcryptjs";

type AdminSql = (strings: TemplateStringsArray, ...values: unknown[]) => Promise<Record<string, unknown>[]>;
type AdminEnvironment = Record<string, string | undefined>;

const PLACEHOLDER_SESSION_SECRET = "replace-with-a-random-secret-at-least-32-characters-long";

function initialAdminConfig(env: AdminEnvironment) {
  const email = env.ADMIN_EMAIL?.trim().toLowerCase();
  const name = env.ADMIN_NAME?.trim();
  const phone = env.ADMIN_PHONE?.trim() || "";
  const password = env.ADMIN_PASSWORD;

  if (!email || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("Set ADMIN_EMAIL to a valid email address of at most 254 characters before initializing the admin account.");
  }
  if (!name || name.length < 2 || name.length > 120) {
    throw new Error("Set ADMIN_NAME to the admin's actual name (2 to 120 characters) before initializing the admin account.");
  }
  if (!password || password.length < 12) {
    throw new Error("Set ADMIN_PASSWORD to a unique password of at least 12 characters before initializing the admin account.");
  }
  if (phone.length > 40) {
    throw new Error("ADMIN_PHONE must be 40 characters or fewer.");
  }
  if (env.NODE_ENV === "production") {
    const secret = env.SESSION_SECRET;
    if (!secret || secret.length < 32 || secret === PLACEHOLDER_SESSION_SECRET) {
      throw new Error("Set SESSION_SECRET to a unique value of at least 32 characters before initializing the production admin account.");
    }
  }

  return { email, name, phone, password };
}

/**
 * Create the first admin only when the table is empty. Existing rows are never
 * changed by environment-variable edits or repeated login requests.
 */
export async function ensureAdminAccount(sql: AdminSql, env: AdminEnvironment = process.env): Promise<boolean> {
  const existing = await sql`SELECT id FROM admins ORDER BY id LIMIT 1`;
  if (existing.length > 0) return false;

  const config = initialAdminConfig(env);
  const passwordHash = await bcrypt.hash(config.password, 12);
  const inserted = await sql`INSERT INTO admins (email, password_hash, name, phone)
    SELECT ${config.email}, ${passwordHash}, ${config.name}, ${config.phone}
    WHERE NOT EXISTS (SELECT 1 FROM admins)
    ON CONFLICT (email) DO NOTHING
    RETURNING id`;
  return inserted.length > 0;
}

export async function verifyAdminCredentials(sql: AdminSql, email: string, password: string): Promise<{ email: string } | null> {
  const rows = await sql`SELECT email, password_hash FROM admins WHERE email = ${email} LIMIT 1`;
  const admin = rows[0] as { email: string; password_hash: string } | undefined;
  if (!admin || !(await bcrypt.compare(password, admin.password_hash))) return null;
  return { email: admin.email };
}

import assert from "node:assert/strict";
import { test } from "node:test";
import bcrypt from "bcryptjs";
import { ensureAdminAccount, verifyAdminCredentials } from "../src/lib/admin-initialization.ts";
import { loginFailure } from "../src/lib/login-failure.ts";
import { parseLoginResponse } from "../src/lib/login-response.ts";

function createMemoryDatabase(initialAdmins = []) {
  const admins = structuredClone(initialAdmins);
  const statements = [];

  const sql = async (parts, ...values) => {
    const statement = parts.join("?").replace(/\s+/g, " ").trim();
    statements.push(statement);
    assert.doesNotMatch(statement, /\b(DROP|DELETE|TRUNCATE)\b/i);

    if (statement.startsWith("SELECT id FROM admins ORDER BY id LIMIT 1")) {
      return admins.slice(0, 1).map(({ id }) => ({ id }));
    }
    if (statement.startsWith("SELECT email, password_hash FROM admins WHERE email = ?")) {
      const admin = admins.find(({ email }) => email === values[0]);
      return admin ? [{ email: admin.email, password_hash: admin.password_hash }] : [];
    }
    if (statement.startsWith("INSERT INTO admins")) {
      const [email, passwordHash, name, phone] = values;
      if (admins.length || admins.some((admin) => admin.email === email)) return [];
      const row = { id: String(admins.length + 1), email, password_hash: passwordHash, name, phone };
      admins.push(row);
      return [{ id: row.id }];
    }
    throw new Error(`Unexpected SQL statement: ${statement}`);
  };

  return { admins, statements, sql };
}

const productionConfig = {
  NODE_ENV: "production",
  ADMIN_EMAIL: "  Admin@VicsonPharmacy.ng ",
  ADMIN_NAME: "  Pharmacy Admin  ",
  ADMIN_PHONE: "  +234 800 111 2222  ",
  ADMIN_PASSWORD: "first-production-password",
  SESSION_SECRET: "a-random-secret-value-with-more-than-32-characters",
};

function makeEmailOfLength(length) {
  const local = "a".repeat(64);
  let remaining = length - local.length - 1;
  const labels = [];
  while (remaining > 63) {
    labels.push(63);
    remaining -= 64;
  }
  labels.push(remaining);
  return `${local}@${labels.map((partLength) => "b".repeat(partLength)).join(".")}`;
}

test("initializes exactly once with configured identity and a password hash", async () => {
  const database = createMemoryDatabase();

  assert.equal(await ensureAdminAccount(database.sql, productionConfig), true);
  assert.equal(database.admins.length, 1);
  assert.equal(database.admins[0].email, "admin@vicsonpharmacy.ng");
  assert.equal(database.admins[0].name, "Pharmacy Admin");
  assert.equal(database.admins[0].phone, "+234 800 111 2222");
  assert.notEqual(database.admins[0].password_hash, productionConfig.ADMIN_PASSWORD);
  assert.equal(await bcrypt.compare(productionConfig.ADMIN_PASSWORD, database.admins[0].password_hash), true);
});

test("accepts an admin email at the login API maximum length", async () => {
  const database = createMemoryDatabase();
  const config = { ...productionConfig, ADMIN_EMAIL: makeEmailOfLength(254) };

  assert.equal(config.ADMIN_EMAIL.length, 254);
  assert.equal(await ensureAdminAccount(database.sql, config), true);
  assert.equal(database.admins[0].email.length, 254);
});

test("rejects an admin email longer than the login API limit", async () => {
  const database = createMemoryDatabase();

  await assert.rejects(ensureAdminAccount(database.sql, { ...productionConfig, ADMIN_EMAIL: makeEmailOfLength(255) }), /ADMIN_EMAIL/);
  assert.equal(database.admins.length, 0);
  assert.equal(database.statements.some((statement) => statement.startsWith("INSERT INTO admins")), false);
});

test("rejects malformed admin email forms without writing", async (t) => {
  for (const email of ["no-at-sign", "@example.com", "user@", "user@example", "user name@example.com", "user@@example.com"]) {
    await t.test(`rejects invalid address (${email.replace(/[^@.]/g, "x")})`, async () => {
      const database = createMemoryDatabase();
      await assert.rejects(ensureAdminAccount(database.sql, { ...productionConfig, ADMIN_EMAIL: email }), /ADMIN_EMAIL/);
      assert.equal(database.admins.length, 0);
      assert.equal(database.statements.some((statement) => statement.startsWith("INSERT INTO admins")), false);
    });
  }
});

test("subsequent initialization preserves the account and login password despite changed env values", async () => {
  const database = createMemoryDatabase();
  await ensureAdminAccount(database.sql, productionConfig);
  const original = structuredClone(database.admins[0]);
  const changedConfig = {
    ...productionConfig,
    ADMIN_EMAIL: "different@example.com",
    ADMIN_NAME: "Changed Name",
    ADMIN_PHONE: "+1 555 0100",
    ADMIN_PASSWORD: "second-production-password",
  };

  assert.equal(await ensureAdminAccount(database.sql, changedConfig), false);
  assert.deepEqual(database.admins[0], original);
  assert.equal(database.admins.length, 1);
  assert.equal(await bcrypt.compare(productionConfig.ADMIN_PASSWORD, database.admins[0].password_hash), true);
  assert.equal(await bcrypt.compare(changedConfig.ADMIN_PASSWORD, database.admins[0].password_hash), false);
  assert.deepEqual(await verifyAdminCredentials(database.sql, original.email, productionConfig.ADMIN_PASSWORD), { email: original.email });
  assert.equal(await verifyAdminCredentials(database.sql, original.email, changedConfig.ADMIN_PASSWORD), null);
  assert.equal(await verifyAdminCredentials(database.sql, changedConfig.ADMIN_EMAIL, changedConfig.ADMIN_PASSWORD), null);
});

test("does not need initialization variables once an account already exists", async () => {
  const database = createMemoryDatabase([{ id: "1", email: "existing@example.com", password_hash: "existing-hash", name: "Existing", phone: "" }]);

  assert.equal(await ensureAdminAccount(database.sql, { NODE_ENV: "production" }), false);
  assert.equal(database.admins.length, 1);
  assert.equal(database.admins[0].email, "existing@example.com");
});

for (const [label, overrides, expectedError] of [
  ["email", { ADMIN_EMAIL: "" }, /ADMIN_EMAIL/],
  ["name", { ADMIN_NAME: "" }, /ADMIN_NAME/],
  ["password", { ADMIN_PASSWORD: "short" }, /ADMIN_PASSWORD/],
  ["session secret", { SESSION_SECRET: "too-short" }, /SESSION_SECRET/],
]) {
  test(`rejects an invalid first-account ${label} without writing`, async () => {
    const database = createMemoryDatabase();

    await assert.rejects(ensureAdminAccount(database.sql, { ...productionConfig, ...overrides }), expectedError);
    assert.equal(database.admins.length, 0);
    assert.equal(database.statements.some((statement) => statement.startsWith("INSERT INTO admins")), false);
  });
}

test("allows an omitted phone without inserting placeholder contact details", async () => {
  const database = createMemoryDatabase();
  const { ADMIN_PHONE: _omitted, ...config } = productionConfig;

  assert.equal(await ensureAdminAccount(database.sql, config), true);
  assert.equal(database.admins[0].phone, "");
});

test("returns generic JSON-safe login failure metadata without exposing server details", () => {
  const failure = loginFailure(new Error("Set DATABASE_URL to a connection string containing private data."));

  assert.equal(failure.status, 503);
  assert.deepEqual(failure.body, { error: "Sign-in is temporarily unavailable. Please try again later." });
  assert.equal(failure.logMessage, "[admin-login] configuration_error");
  assert.doesNotMatch(JSON.stringify(failure), /connection string containing private data/);
});

test("login response parser handles empty, malformed, and non-JSON server failures", async (t) => {
  for (const [label, body] of [["empty", ""], ["malformed JSON", "{"], ["HTML", "<html>server error</html>"]]) {
    await t.test(label, async () => {
      const result = await parseLoginResponse(new Response(body, { status: 503 }));
      assert.deepEqual(result, { ok: false, error: "Sign-in is temporarily unavailable. Please try again later." });
    });
  }
});

test("login response parser preserves JSON auth errors and accepts valid success", async () => {
  assert.deepEqual(await parseLoginResponse(new Response(JSON.stringify({ error: "Email or password is incorrect." }), { status: 401 })), {
    ok: false,
    error: "Email or password is incorrect.",
  });
  assert.deepEqual(await parseLoginResponse(new Response(JSON.stringify({ ok: true }), { status: 200 })), { ok: true });
});

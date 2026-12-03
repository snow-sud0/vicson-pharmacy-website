const { DatabaseSync } = require("node:sqlite");
const { hashSync } = require("bcryptjs");
const fs = require("node:fs");
const path = require("node:path");
const envFile = path.join(process.cwd(), ".env.local");
if (fs.existsSync(envFile) && typeof process.loadEnvFile === "function") process.loadEnvFile(envFile);

const configured = process.env.DATABASE_PATH || "./data/vicson.db";
const file = path.isAbsolute(configured) ? configured : path.join(process.cwd(), configured);
fs.mkdirSync(path.dirname(file), { recursive: true });
const db = new DatabaseSync(file);
db.exec(`PRAGMA journal_mode = WAL;
CREATE TABLE IF NOT EXISTS admins (id INTEGER PRIMARY KEY, email TEXT NOT NULL UNIQUE, password_hash TEXT NOT NULL, name TEXT NOT NULL, phone TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS events (id INTEGER PRIMARY KEY AUTOINCREMENT, event TEXT NOT NULL, path TEXT NOT NULL, happened_at TEXT NOT NULL, visitor_id TEXT NOT NULL, device TEXT NOT NULL, referrer TEXT NOT NULL DEFAULT 'Direct', duration_seconds INTEGER NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS enquiries (id INTEGER PRIMARY KEY AUTOINCREMENT, date TEXT NOT NULL, name TEXT NOT NULL, email TEXT NOT NULL, phone TEXT NOT NULL, message TEXT NOT NULL, label TEXT NOT NULL, contacted INTEGER NOT NULL DEFAULT 0);`);
const columns = db.prepare("PRAGMA table_info(events)").all();
if (!columns.some(column => column.name === "duration_seconds")) db.exec("ALTER TABLE events ADD COLUMN duration_seconds INTEGER NOT NULL DEFAULT 0");

const email = process.env.ADMIN_EMAIL || "benson@vicsonpharmacy.ng";
const password = process.env.ADMIN_PASSWORD || "ChangeThisBeforeDeploying_2026!";
if (process.env.NODE_ENV === "production" && (!process.env.ADMIN_PASSWORD || password.length < 12 || password === "ChangeThisBeforeDeploying_2026!")) throw new Error("Set ADMIN_PASSWORD to a unique value of at least 12 characters before seeding production.");
if (!db.prepare("SELECT id FROM admins WHERE email=?").get(email)) {
  db.prepare("INSERT INTO admins(email,password_hash,name,phone) VALUES(?,?,?,?)").run(email, hashSync(password, 12), "Benson Umuenyen", "+234 803 000 0000");
}
if (!db.prepare("SELECT id FROM events LIMIT 1").get()) {
  const insert = db.prepare("INSERT INTO events(event,path,happened_at,visitor_id,device,referrer,duration_seconds) VALUES(?,?,?,?,?,?,?)");
  const pages = ["/", "/services", "/delivery", "/contact", "/about"];
  const sources = ["Direct", "Google", "WhatsApp", "Instagram", "Direct"];
  const today = new Date();
  db.exec("BEGIN");
  try {
    for (let day = 0; day < 45; day++) {
      const date = new Date(today); date.setDate(today.getDate() - day);
      const count = Math.max(18, Math.round(54 + 25 * Math.sin(day / 5) + Math.random() * 48 - (day % 7 === 0 ? 15 : 0)));
      for (let n = 0; n < count; n++) {
        const happened = new Date(date); happened.setUTCHours(6 + Math.floor(Math.random() * 14), Math.floor(Math.random() * 60), 0, 0);
        const visitor = `test_${day}_${Math.floor(n * (0.72 + Math.random() * 0.18))}`;
        const event = Math.random() < 0.1 ? "enquire_click" : "page_view";
        const page = pages[Math.floor(Math.random() * pages.length)]; const device = Math.random() < 0.73 ? "mobile" : "desktop"; const source = sources[Math.floor(Math.random() * sources.length)];
        insert.run(event, page, happened.toISOString(), visitor, device, source, 0);
        if (event === "page_view" && Math.random() < 0.58) insert.run("time_on_site", page, new Date(happened.getTime() + 5000).toISOString(), visitor, device, source, 15 + Math.floor(Math.random() * 160));
      }
    }
  db.exec("COMMIT");
  } catch (error) { db.exec("ROLLBACK"); throw error; }
}
if (!db.prepare("SELECT id FROM enquiries LIMIT 1").get() && !process.env.SHEET_CSV_URL) {
  const leads = [
    ["Ada Okafor", "ada.okafor@example.test", "+234 803 111 0241", "I need help understanding where to find your opening hours.", "WARM", 0, 18],
    ["Ibrahim Yusuf", "ibrahim.y@example.test", "+234 806 222 8420", "I have a health-related question and would like a pharmacist to contact me.", "CHECK", 0, 42],
    ["Mariam Eze", "mariam.e@example.test", "+234 809 333 7106", "Can someone call me about your delivery area?", "HOT", 0, 74],
    ["Daniel Osagie", "daniel.o@example.test", "+234 802 444 0928", "Please share information about your pharmacy services.", "WARM", 1, 180],
    ["Faith Aigbe", "faith.a@example.test", "+234 807 555 3318", "I would like to ask a health-related question. Please call me.", "CHECK", 0, 360],
    ["Ruth Bello", "ruth.b@example.test", "+234 810 666 2500", "Do you deliver to Uselu?", "HOT", 1, 740],
    ["Peter Imade", "peter.i@example.test", "+234 815 777 1840", "I am looking for the contact details for the pharmacy.", "WARM", 0, 1250],
  ];
  const add = db.prepare("INSERT INTO enquiries(date,name,email,phone,message,label,contacted) VALUES(?,?,?,?,?,?,?)");
  for (const [name, mail, phone, message, label, contacted, minutes] of leads) add.run(new Date(Date.now() - minutes * 60000).toISOString(), name, mail, phone, message, label, contacted);
}
db.close();
console.log("Vicson demo data ready. All people and activity are synthetic TEST records.");

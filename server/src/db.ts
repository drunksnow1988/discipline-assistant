import { DatabaseSync } from "node:sqlite";

const db = new DatabaseSync("data.db");
db.exec(`CREATE TABLE IF NOT EXISTS violations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    time TEXT, name TEXT, reason TEXT
  )`);

db.exec(`
  CREATE TABLE IF NOT EXISTS apm_events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    raw TEXT NOT NULL,
    received_at TEXT NOT NULL
  )
`);

export function addViolation(name: string, reason: string) {
    const time = new Date().toISOString();
    db.prepare("INSERT INTO violations (time, name, reason) VALUES (?, ?, ?)").run(time, name, reason);
    const row = db.prepare("SELECT COUNT(*) AS c FROM violations").get() as { c: number };
    return row.c;
}

export function listViolations() {
    return db.prepare("SELECT * FROM violations ORDER BY id DESC").all();
}

export function violationStats() {
    const total = db.prepare("SELECT COUNT(*) AS c FROM violations").get() as { c: number };
    const last7 = db.prepare(
      "SELECT COUNT(*) AS c FROM violations WHERE time >= date('now', '-7 days')"
    ).get() as { c: number };
    return { total: total.c, last7Days: last7.c };
}
  

export function insertApmEvents(lines: string[]) {
  const stmt = db.prepare(
    "INSERT INTO apm_events (raw, received_at) VALUES (?, ?)"
  );
  const now = new Date().toISOString();
  for (const line of lines) {
    stmt.run(line, now);
  }
}

export function listApmEvents() {
  return db.prepare(
    "SELECT id, raw, received_at FROM apm_events ORDER BY id DESC LIMIT 50"
  ).all();
}

export function listCrashEventRows() {
  return db
    .prepare(
      "SELECT id, raw, received_at FROM apm_events WHERE raw LIKE ? ORDER BY id ASC"
    )
    .all('%"type":"crash"%') as { id: number; raw: string; received_at: string }[];
}
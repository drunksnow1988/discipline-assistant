import { DatabaseSync } from "node:sqlite";

const db = new DatabaseSync("data.db");
db.exec(`CREATE TABLE IF NOT EXISTS violations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    time TEXT, name TEXT, reason TEXT
  )`);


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
// Penyimpanan persisten sederhana ke file JSON lokal (data/state.json).
// Folder data/ masuk .gitignore: ingatan pengguna tidak ikut ter-commit.
import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname } from "node:path";

export class JsonStore {
  constructor(path) {
    this.path = path;
    this.state = { memory: {}, reminders: [], tasks: [], nextReminderId: 1 };
    if (existsSync(path)) {
      try { Object.assign(this.state, JSON.parse(readFileSync(path, "utf8"))); }
      catch { /* file rusak: mulai dari kosong, jangan crash */ }
    }
  }
  save() {
    mkdirSync(dirname(this.path), { recursive: true });
    writeFileSync(this.path, JSON.stringify(this.state, null, 2) + "\n");
  }
}

// Logika balasan asisten.
// Perintah lokal (ingat/ingatkan/jadwal/ingatan) selalu ditangani sendiri;
// obrolan bebas diteruskan ke model AI bila terkonfigurasi (src/ai.js),
// dengan konteks ingatan + riwayat percakapan. Tanpa kunci API, jatuh
// kembali ke balasan kata kunci supaya aplikasi tetap jalan.

import { Memory } from "./memory.js";
import { Scheduler } from "./scheduler.js";
import { Reminders } from "./reminders.js";

export class Assistant {
  constructor({ name = "Zahra", nickname = "adyt", timezone = "Asia/Jakarta", store = null, ai = null } = {}) {
    this.ai = ai;
    this.history = [];
    this.store = store;
    this.name = name;
    this.nickname = nickname;
    this.memory = new Memory();
    this.scheduler = new Scheduler(timezone);
    this.reminders = new Reminders();

    this.memory.remember("nickname", nickname);
    this.memory.remember("timezone", timezone);
    if (store) {
      for (const [k, v] of Object.entries(store.state.memory || {})) this.memory.remember(k, v);
      this.reminders.items = store.state.reminders || [];
      this.reminders.nextId = store.state.nextReminderId || this.reminders.items.length + 1;
      for (const t of store.state.tasks || []) this.scheduler.addTask(t.name, t.time, () => {});
      this.history = store.state.history || [];
    }
    if (this.scheduler.listTasks().length === 0) {
      this.scheduler.addTask("Posting fakta unik pagi", "07:00", () => {});
      this.scheduler.addTask("Posting fakta unik malam", "19:00", () => {});
    }
    this.persist();
  }

  snapshot() {
    return { memory: this.memory.all(), reminders: this.reminders.list(), tasks: this.scheduler.listTasks() };
  }

  persist() {
    if (!this.store) return;
    this.store.state = { memory: this.memory.all(), reminders: this.reminders.items,
      tasks: this.scheduler.listTasks(), nextReminderId: this.reminders.nextId,
      history: this.history.slice(-20) };
    this.store.save();
  }

  reply(message) {
    const out = this._localReply(message) ?? this._fallback();
    this._record(message, out);
    this.persist();
    return out;
  }

  async replyAsync(message) {
    let out = this._localReply(message);
    if (out === null && this.ai?.configured) {
      try {
        out = await this.ai.chat(this._prompt(message));
      } catch {
        out = null; // model gagal: jangan crash, pakai fallback lokal
      }
    }
    out ??= this._fallback();
    this._record(message, out);
    this.persist();
    return out;
  }

  _record(message, reply) {
    this.history.push({ role: "user", content: message }, { role: "assistant", content: reply });
    this.history = this.history.slice(-20);
  }

  _prompt(message) {
    return [
      { role: "system", content:
        `Kamu ${this.name}, asisten pribadi ${this.nickname}. Balas dalam bahasa Indonesia santai dan ringkas. ` +
        `Zona waktu ${this.memory.recall("timezone")}. Ingatan tentang pengguna: ${JSON.stringify(this.memory.all())}. ` +
        `Tugas terjadwal: ${JSON.stringify(this.scheduler.listTasks())}.` },
      ...this.history.slice(-10),
      { role: "user", content: message },
    ];
  }

  _fallback() {
    return this.ai?.configured
      ? `Maaf, ${this.nickname}, model AI-nya lagi tidak bisa dihubungi. Coba lagi sebentar, atau tanya "jadwal" / "ingatan".`
      : `Halo, ${this.nickname}! Saya ${this.name}, backend lokalnya sudah jalan, ingatan dan pengingatmu tersimpan. ` +
        `Isi AI_API_KEY dan AI_MODEL di .env supaya saya bisa ngobrol pakai model AI beneran.`;
  }

  _localReply(message) {
    const text = message.toLowerCase();

    const ingat = message.match(/^ingat(?:kan)?\s+bahwa\s+(.+)/i);
    if (ingat) {
      const notes = this.memory.recall("catatan") || [];
      notes.push(ingat[1].trim());
      this.memory.remember("catatan", notes);
      return `Siap, ${this.nickname}. Sudah saya ingat: "${ingat[1].trim()}".`;
    }
    if (text.includes("ingatkan")) {
      this.reminders.add(message);
      return `Siap, ${this.nickname}. Pengingat dicatat.`;
    }
    if (text.includes("jadwal") || text.includes("tugas")) {
      const tasks = this.scheduler.listTasks();
      if (tasks.length === 0) return "Belum ada tugas terjadwal.";
      return "Tugas terjadwal:\n" +
        tasks.map((t) => `- ${t.time} ${t.name}`).join("\n");
    }
    if (text.includes("ingatan")) {
      return `Yang saya ingat: ${JSON.stringify(this.memory.all())}`;
    }
    return null; // bukan perintah lokal: serahkan ke model AI / fallback
  }
}

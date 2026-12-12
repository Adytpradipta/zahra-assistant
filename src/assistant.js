// Logika balasan asisten (scaffold).
// Saat ini berbasis kata kunci; nanti diganti panggilan model AI lewat API,
// dengan konteks dari Memory, Scheduler, dan Reminders.

import { Memory } from "./memory.js";
import { Scheduler } from "./scheduler.js";
import { Reminders } from "./reminders.js";

export class Assistant {
  constructor({ name = "Zahra", nickname = "adyt", timezone = "Asia/Jakarta", store = null } = {}) {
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
      tasks: this.scheduler.listTasks(), nextReminderId: this.reminders.nextId };
    this.store.save();
  }

  reply(message) {
    const out = this._reply(message);
    this.persist();
    return out;
  }

  _reply(message) {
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
    return `Halo, ${this.nickname}! Saya ${this.name}, backend lokalnya sudah jalan, ingatan dan pengingatmu tersimpan.`;
  }
}

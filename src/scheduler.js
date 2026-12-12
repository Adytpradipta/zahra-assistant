// Tugas terjadwal sederhana: daftar tugas dengan jam jalan (format "HH:MM").
// Versi scaffold hanya menyimpan & memeriksa jadwal; eksekusi sungguhan
// (timer/cron) ditambahkan saat backend dibuat.

export class Scheduler {
  constructor(timezone = "Asia/Jakarta") {
    this.timezone = timezone;
    this.tasks = [];
  }

  addTask(name, time, action) {
    if (!/^\d{2}:\d{2}$/.test(time)) {
      throw new Error(`Format jam harus HH:MM, dapat: ${time}`);
    }
    const task = { name, time, action, enabled: true };
    this.tasks.push(task);
    return task;
  }

  listTasks() {
    return this.tasks.map(({ name, time, enabled }) => ({ name, time, enabled }));
  }

  // Tugas yang jatuh tempo pada jam tertentu (untuk diuji/dipanggil backend).
  dueAt(time) {
    return this.tasks.filter((t) => t.enabled && t.time === time);
  }
}

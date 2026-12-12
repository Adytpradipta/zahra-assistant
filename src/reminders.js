// Pengingat sederhana: daftar pengingat dengan waktu dan status selesai.

export class Reminders {
  constructor() {
    this.items = [];
    this.nextId = 1;
  }

  add(text, at = null) {
    const item = { id: this.nextId++, text, at, done: false };
    this.items.push(item);
    return item;
  }

  list() {
    return this.items.filter((i) => !i.done);
  }

  complete(id) {
    const item = this.items.find((i) => i.id === id);
    if (item) item.done = true;
    return item ?? null;
  }
}

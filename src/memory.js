// Ingatan sederhana: menyimpan fakta/preferensi pengguna sebagai pasangan kunci-nilai.
// Versi scaffold menyimpan di memori; nanti dipersist ke file JSON/database.

export class Memory {
  constructor() {
    this.facts = new Map();
  }

  remember(key, value) {
    this.facts.set(key, { value, updatedAt: new Date().toISOString() });
  }

  recall(key) {
    return this.facts.get(key)?.value ?? null;
  }

  forget(key) {
    return this.facts.delete(key);
  }

  all() {
    return Object.fromEntries(
      [...this.facts.entries()].map(([k, v]) => [k, v.value])
    );
  }
}

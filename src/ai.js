// Klien model AI kompatibel OpenAI (chat completions), tanpa dependensi.
// Konfigurasi lewat environment / .env lokal — kunci tidak pernah di repo:
//   AI_API_KEY   kunci API penyedia model
//   AI_MODEL     nama model, mis. gpt-4o-mini (tergantung penyedia)
//   AI_BASE_URL  opsional, bawaan https://api.openai.com/v1
// Penyedia lain yang kompatibel format OpenAI cukup diganti AI_BASE_URL-nya.

export class AiClient {
  constructor({ apiKey = "", model = "", baseUrl = "https://api.openai.com/v1", fetchFn = globalThis.fetch } = {}) {
    this.apiKey = apiKey;
    this.model = model;
    this.baseUrl = baseUrl.replace(/\/+$/, "");
    this.fetchFn = fetchFn;
  }

  static fromEnv(env = process.env) {
    return new AiClient({
      apiKey: env.AI_API_KEY || "",
      model: env.AI_MODEL || "",
      baseUrl: env.AI_BASE_URL || "https://api.openai.com/v1",
    });
  }

  get configured() {
    return Boolean(this.apiKey && this.model && this.fetchFn);
  }

  // messages: [{role, content}] -> teks balasan model.
  // Melempar Error bila penyedia menolak/gagal; pemanggil yang memutuskan fallback.
  async chat(messages) {
    const res = await this.fetchFn(`${this.baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({ model: this.model, messages }),
    });
    if (!res.ok) throw new Error(`Model AI menolak (HTTP ${res.status})`);
    const data = await res.json();
    const text = data?.choices?.[0]?.message?.content?.trim();
    if (!text) throw new Error("Model AI mengembalikan balasan kosong");
    return text;
  }
}

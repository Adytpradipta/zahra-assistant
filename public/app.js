// Zahra Assistant — antarmuka chat statis (scaffold).
// Balasan di sini masih simulasi lokal berbasis kata kunci.
// Nanti diganti panggilan ke backend + model AI.

const chatEl = document.getElementById("chat");
const formEl = document.getElementById("chat-form");
const inputEl = document.getElementById("chat-input");

// Ingatan sederhana di memori browser (belum persisten).
const memory = { nickname: "adyt", timezone: "Asia/Jakarta" };
const reminders = [];

function addBubble(text, who) {
  const div = document.createElement("div");
  div.className = `bubble ${who}`;
  div.textContent = text;
  chatEl.appendChild(div);
  chatEl.scrollTop = chatEl.scrollHeight;
}

function reply(message) {
  const text = message.toLowerCase();

  if (text.includes("ingatkan") || text.includes("pengingat")) {
    reminders.push(message);
    return `Siap, ${memory.nickname}. Pengingat dicatat: "${message}". ` +
      `(Total pengingat sesi ini: ${reminders.length}.)`;
  }
  if (text.includes("jadwal") || text.includes("tugas")) {
    return "Tugas terjadwal contoh: posting fakta unik tiap 07.00 & 19.00 WIB. " +
      "Nanti daftar ini dibaca dari modul scheduler di backend.";
  }
  if (text.includes("ingat") || text.includes("ingatan")) {
    return `Yang saya ingat: panggilanmu "${memory.nickname}", zona waktu ${memory.timezone}.`;
  }
  if (text.includes("halo") || text.includes("hai")) {
    return `Halo, ${memory.nickname}! Saya Zahra. Mau dibantu apa hari ini?`;
  }
  return "Saya masih versi scaffold, jadi balasan saya terbatas. " +
    "Coba kata kunci: \"ingatkan\", \"jadwal\", atau \"ingatan\".";
}

formEl.addEventListener("submit", (event) => {
  event.preventDefault();
  const message = inputEl.value.trim();
  if (!message) return;
  addBubble(message, "user");
  inputEl.value = "";
  fetch("/api/chat", { method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify({ message }) })
    .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then((d) => addBubble(d.reply, "assistant"))
    .catch(() => addBubble(reply(message), "assistant")); // fallback simulasi lokal
});

addBubble(
  "Halo, adyt! Ini Zahra Assistant. Ingatan & pengingat tersimpan di backend lokal. " +
    "Coba ketik \"ingatkan saya posting jam 19.00\" atau tanya \"jadwal\".",
  "assistant"
);

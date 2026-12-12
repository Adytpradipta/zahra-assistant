// Contoh pemakaian modul inti. Jalankan: node src/demo.js

import { Assistant } from "./assistant.js";

const zahra = new Assistant();


console.log(zahra.reply("Halo"));
console.log(zahra.reply("Jadwal tugas saya apa saja?"));
console.log(zahra.reply("Ingatkan saya cek komentar jam 20.00"));
console.log(zahra.reply("Apa ingatan kamu tentang saya?"));
console.log("Pengingat aktif:", zahra.reminders.list());

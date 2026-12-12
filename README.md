# Zahra Assistant

Aplikasi asisten pribadi yang dibangun dari nol untuk adyt — terinspirasi dari konsep asisten AI personal: bisa diajak chat, mengingat konteks penting, menjalankan tugas terjadwal, dan memberi pengingat. Proyek ini **bukan** salinan/clone kode aplikasi mana pun; semua kode di sini ditulis sendiri sebagai fondasi (scaffold) yang bisa dikembangkan bertahap.

## Visi

Satu asisten pribadi yang:

- **Chat asisten** — ngobrol dan memberi perintah lewat antarmuka chat web sederhana.
- **Ingatan** — menyimpan fakta dan preferensi penting pengguna (mis. nama panggilan, zona waktu, jadwal konten) supaya tidak perlu diulang.
- **Tugas terjadwal** — menjalankan pekerjaan rutin pada jam tertentu (mis. posting konten tiap 07.00 & 19.00 WIB).
- **Pengingat** — mengingatkan hal-hal penting sebelum tenggatnya.

## Status saat ini

Versi 0.2.0 — backend lokal sudah jalan:

- Antarmuka chat web di `public/`, terhubung ke backend lewat `POST /api/chat` (fallback simulasi lokal bila backend mati). Balasan masih berbasis kata kunci, belum terhubung ke model AI mana pun.
- Modul inti di `src/` berupa kerangka: `memory.js` (ingatan), `scheduler.js` (tugas terjadwal), `reminders.js` (pengingat), `assistant.js` (logika balasan).
- Backend Node.js murni tanpa dependensi (`src/server.js`): `GET /api/health`, `GET /api/state`, `POST /api/chat`.
- Ingatan, pengingat, dan jadwal persisten ke `data/state.json` (tidak ikut ter-commit). Coba: `Ingat bahwa ...`, `Ingatkan saya ...`, tanya `jadwal` / `ingatan`.
- Tes otomatis: `npm test`.

## Cara menjalankan lokal

Tidak butuh instalasi apa pun untuk mencoba antarmukanya:

```bash
cd zahra-assistant
npm start
# lalu buka http://localhost:8000
```

Modul `src/` ditulis sebagai JavaScript (ES module) dan bisa diuji dengan Node.js ≥ 18:

```bash
node src/demo.js
```

## Struktur folder

```
zahra-assistant/
├── README.md          # dokumen ini
├── LICENSE            # lisensi MIT
├── .env.example       # contoh konfigurasi (tanpa kredensial asli)
├── .gitignore
├── public/            # antarmuka chat web statis
│   ├── index.html
│   ├── style.css
│   └── app.js
├── src/               # modul inti
│   ├── assistant.js   # logika balasan asisten (simulasi lokal)
│   ├── memory.js      # penyimpanan ingatan sederhana
│   ├── scheduler.js   # tugas terjadwal sederhana
│   ├── reminders.js   # pengingat sederhana
│   └── demo.js        # contoh pemakaian modul
└── docs/
    └── roadmap.md     # rencana pengembangan
```

## Konfigurasi

Salin `.env.example` menjadi `.env` lalu isi sesuai kebutuhan:

```bash
cp .env.example .env
```

File `.env` tidak boleh ikut ter-commit (sudah masuk `.gitignore`) karena nanti akan berisi kunci API. **Jangan pernah menulis kredensial asli di repo.**

## Rencana berikutnya

Lihat `docs/roadmap.md`. Ringkasnya: backend kecil (Node.js), penyimpanan ingatan persisten, koneksi ke model AI lewat API, penjadwal sungguhan, lalu integrasi kanal chat (mis. WhatsApp/Telegram).

## Lisensi

MIT — lihat `LICENSE`.

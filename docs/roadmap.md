# Roadmap Zahra Assistant

## Fase 0 — Scaffold (sekarang)
- [x] Struktur repo, README, lisensi MIT, `.env.example`, `.gitignore`
- [x] Antarmuka chat web statis (`public/`)
- [x] Modul inti kerangka: ingatan, penjadwal, pengingat (`src/`)

## Fase 1 — Backend kecil ✅
- [x] Server Node.js murni tanpa dependensi menyajikan `public/`
- [x] Endpoint `POST /api/chat` meneruskan pesan ke `Assistant.reply()` (+ `GET /api/state`, `GET /api/health`)
- [x] Ingatan, pengingat & jadwal persisten ke `data/state.json`, dengan tes `npm test`

## Fase 2 — Otak AI ✅ (kode siap, tinggal isi kunci)
- [x] Koneksi ke model AI lewat API kompatibel OpenAI (`src/ai.js`; kunci di `.env`, tidak pernah di repo)
- [x] Konteks ingatan + jadwal disisipkan ke prompt
- [x] Riwayat percakapan persisten (20 pesan terakhir di `data/state.json`)
- [x] Fallback lokal bila kunci kosong/model gagal; perintah lokal tidak memanggil model

## Fase 3 — Penjadwal & pengingat sungguhan
- [ ] Timer/cron menjalankan tugas pada jamnya (zona waktu Asia/Jakarta)
- [ ] Notifikasi pengingat (web push / kanal chat)

## Fase 4 — Kanal & integrasi
- [ ] Bot Telegram/WhatsApp sebagai kanal chat tambahan
- [ ] Integrasi kalender dan media sosial sesuai kebutuhan adyt
- [ ] Panel pengaturan: ingatan, jadwal, pengingat

## Prinsip
- Dibangun dari nol, bukan salinan aplikasi lain.
- Kredensial hanya di `.env` lokal / secret manager, tidak pernah di-commit.
- Fitur ditambah bertahap, yang jalan dulu baru yang canggih.

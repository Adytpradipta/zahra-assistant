import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Assistant } from "../src/assistant.js";
import { JsonStore } from "../src/store.js";

test("jadwal bawaan 07.00 & 19.00, pengingat dan ingatan persisten", () => {
  const path = join(mkdtempSync(join(tmpdir(), "zahra-")), "state.json");
  const a = new Assistant({ store: new JsonStore(path) });
  assert.match(a.reply("jadwal tugas saya?"), /07:00.*\n- 19:00/s);
  a.reply("Ingatkan saya cek komentar jam 20.00");
  a.reply("Ingat bahwa video fakta unik tayang dua kali sehari");
  const b = new Assistant({ store: new JsonStore(path) }); // simulasi restart
  assert.equal(b.snapshot().reminders.length, 1);
  assert.deepEqual(b.snapshot().memory.catatan, ["video fakta unik tayang dua kali sehari"]);
  assert.equal(b.snapshot().tasks.length, 2);
});

import { AiClient } from "../src/ai.js";

test("model AI: konteks ingatan+riwayat terkirim, perintah lokal tidak ke model", async () => {
  const calls = [];
  const ai = new AiClient({ apiKey: "uji", model: "model-uji", fetchFn: async (url, opts) => {
    calls.push({ url, body: JSON.parse(opts.body) });
    return { ok: true, json: async () => ({ choices: [{ message: { content: "Balasan model." } }] }) };
  }});
  const a = new Assistant({ ai });
  a.reply("Ingat bahwa adyt suka kopi");
  assert.equal(await a.replyAsync("jadwal tugas saya?").then(r => /07:00/.test(r)), true);
  assert.equal(calls.length, 0); // perintah lokal tidak memanggil model
  assert.equal(await a.replyAsync("halo, apa kabar?"), "Balasan model.");
  assert.equal(calls.length, 1);
  assert.match(calls[0].url, /\/chat\/completions$/);
  assert.match(calls[0].body.messages[0].content, /adyt suka kopi/); // ingatan masuk prompt
  assert.equal(calls[0].body.messages.at(-1).content, "halo, apa kabar?");
});

test("model AI gagal/tidak terkonfigurasi: fallback lokal, tidak crash", async () => {
  const rusak = new AiClient({ apiKey: "uji", model: "m", fetchFn: async () => ({ ok: false, status: 500 }) });
  assert.match(await new Assistant({ ai: rusak }).replyAsync("halo"), /tidak bisa dihubungi/);
  assert.match(await new Assistant().replyAsync("halo"), /AI_API_KEY/);
});

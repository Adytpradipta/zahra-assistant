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

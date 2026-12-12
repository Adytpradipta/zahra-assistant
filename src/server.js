// Backend kecil Zahra Assistant — Node.js murni, tanpa dependensi.
// Jalankan: npm start  lalu buka http://localhost:8000
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { Assistant } from "./assistant.js";
import { JsonStore } from "./store.js";

const root = fileURLToPath(new URL("..", import.meta.url));
const store = new JsonStore(join(root, "data", "state.json"));
const zahra = new Assistant({ store });
const port = Number(process.env.PORT || 8000);
const types = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript" };

function json(res, code, body) {
  res.writeHead(code, { "content-type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(body));
}

export const server = createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");
  try {
    if (url.pathname === "/api/health") return json(res, 200, { ok: true, app: "zahra-assistant" });
    if (url.pathname === "/api/state") return json(res, 200, zahra.snapshot());
    if (url.pathname === "/api/chat" && req.method === "POST") {
      let raw = "";
      for await (const chunk of req) raw += chunk;
      const { message } = JSON.parse(raw || "{}");
      if (!message?.trim()) return json(res, 400, { error: "message kosong" });
      return json(res, 200, { reply: zahra.reply(message.trim()), state: zahra.snapshot() });
    }
    const file = url.pathname === "/" ? "index.html" : normalize(url.pathname).replace(/^\/+/, "");
    const body = await readFile(join(root, "public", file));
    res.writeHead(200, { "content-type": types[extname(file)] || "application/octet-stream" });
    res.end(body);
  } catch {
    json(res, 404, { error: "tidak ditemukan" });
  }
});

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  server.listen(port, () => console.log(`Zahra Assistant jalan di http://localhost:${port}`));
}

import { spawn, execFile } from "node:child_process";
import { createServer } from "node:http";
import { existsSync, writeFileSync, rmSync, readdirSync, statSync } from "node:fs";
import { timingSafeEqual, createHash } from "node:crypto";
import path from "node:path";

const TOKEN = process.env.AGENT_TOKEN ?? "";
if (TOKEN.length < 32) throw new Error("AGENT_TOKEN minimal 32 karakter");
const PORT = Number(process.env.PORT ?? 8787);
const BOT_DIR = path.resolve(process.env.BOT_DIR ?? "../bot");
const FLAG = path.join(BOT_DIR, ".running"); // supaya bot hidup lagi setelah reboot

let child = null, timer = null, status = "berhenti", qr = null;
const logs = [];
const log = (t) => {
  logs.push(...String(t).split("\n").filter(Boolean));
  logs.splice(0, Math.max(0, logs.length - 200));
};

function start() {
  writeFileSync(FLAG, "1");
  clearTimeout(timer);
  if (child) return;
  status = "menyambung";
  const c = spawn(process.execPath, ["index.js"], {
    cwd: BOT_DIR,
    env: { PATH: process.env.PATH, HOME: process.env.HOME }, // token tidak diteruskan ke bot
    stdio: ["ignore", "pipe", "pipe", "ipc"],
  });
  child = c;
  c.stdout.on("data", (d) => { if (!/[▄▀█]/.test(d)) log(d); });
  c.stderr.on("data", log);
  c.on("message", (m) => { status = m.status; qr = m.qr ?? null; });
  c.on("error", (e) => log(e.message));
  c.on("close", (code) => {
    child = null; qr = null;
    log(`Proses bot berhenti (kode ${code})`);
    const retry = existsSync(FLAG) && status !== "logout";
    if (status !== "logout") status = retry ? "crash, mencoba lagi" : "berhenti";
    if (retry) timer = setTimeout(start, 5000);
  });
}

async function stop() {
  rmSync(FLAG, { force: true });
  clearTimeout(timer);
  if (child) {
    const c = child;
    await new Promise((done) => {
      const force = setTimeout(() => c.kill("SIGKILL"), 5000);
      c.once("close", () => { clearTimeout(force); done(); });
      c.kill("SIGTERM");
    });
  }
  status = "berhenti";
}

let installing = false;
const run = (cmd, args) => new Promise((done, fail) =>
  execFile(cmd, args, { cwd: BOT_DIR, env: { PATH: process.env.PATH, HOME: process.env.HOME }, timeout: 280_000 },
    (err, out, errOut) => { log(out); log(errOut); err ? fail(err) : done(); }));

async function upload(req, name) {
  if (!/^[A-Za-z0-9_][A-Za-z0-9_. ()-]*$/.test(name)) throw new Error("Nama file tidak valid");
  const chunks = []; let size = 0;
  for await (const c of req) {
    if ((size += c.length) > 4_000_000) throw new Error("Maksimal 4 MB");
    chunks.push(c);
  }
  if (child) throw new Error("Stop bot dulu sebelum upload");
  const file = path.join(BOT_DIR, name);
  writeFileSync(file, Buffer.concat(chunks));
  if (name.toLowerCase().endsWith(".zip")) {
    // folder session tidak pernah ditimpa
    try { await run("unzip", ["-o", file, "-x", "session/*", "*/session/*"]); }
    catch (e) { if (e.code !== 11) throw e; }
    finally { rmSync(file, { force: true }); }
  }
  log(`Upload selesai: ${name}`);
}

// Daftar file bot; session dan node_modules sengaja tidak ditampilkan
function listFiles(dir = "", out = []) {
  if (!existsSync(path.join(BOT_DIR, dir))) return out;
  for (const e of readdirSync(path.join(BOT_DIR, dir), { withFileTypes: true })) {
    if (["node_modules", "session", ".running"].includes(e.name)) continue;
    if (out.length >= 300) break;
    const rel = dir ? `${dir}/${e.name}` : e.name;
    if (e.isDirectory()) listFiles(rel, out);
    else if (e.isFile()) out.push({ name: rel, size: statSync(path.join(BOT_DIR, rel)).size });
  }
  return out;
}

const hash = (s) => createHash("sha256").update(s).digest();

createServer(async (req, res) => {
  const send = (code, body) => {
    res.writeHead(code, { "content-type": "application/json" });
    res.end(JSON.stringify(body));
  };
  if (!timingSafeEqual(hash(req.headers.authorization ?? ""), hash(`Bearer ${TOKEN}`)))
    return send(401, { error: "unauthorized" });
  const url = new URL(req.url, "http://x");
  if (req.method === "POST" && (url.pathname === "/upload" || url.pathname === "/install")) {
    if (installing) return send(409, { error: "Masih ada proses berjalan" });
    installing = true;
    try {
      if (url.pathname === "/upload") await upload(req, url.searchParams.get("name") ?? "");
      else if (child) throw new Error("Stop bot dulu sebelum install");
      else await run("npm", ["install", "--omit=dev"]);
    } catch (e) {
      log(e.message);
      return send(400, { error: e.message });
    } finally {
      installing = false;
    }
  }
  else if (installing) return send(409, { error: "Masih ada proses berjalan" });
  else if (req.method === "POST" && req.url === "/start") start();
  else if (req.method === "POST" && req.url === "/stop") await stop();
  else if (req.method === "POST" && req.url === "/restart") { await stop(); start(); }
  else if (!(req.method === "GET" && req.url === "/status")) return send(404, { error: "not found" });
  send(200, { status, qr, logs, files: listFiles() });
}).listen(PORT, "127.0.0.1", () => {
  console.log(`Agent di 127.0.0.1:${PORT}`);
  if (existsSync(FLAG)) start();
});

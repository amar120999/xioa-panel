import makeWASocket, { DisconnectReason, useMultiFileAuthState } from "baileys";
import pino from "pino";
import qrcode from "qrcode-terminal";

const MENU = "*MENU BOT*\n.menu - daftar perintah\n.ping - cek bot";

async function start() {
  const { state, saveCreds } = await useMultiFileAuthState("session");
  const sock = makeWASocket({ auth: state, logger: pino({ level: "silent" }) });

  sock.ev.on("creds.update", saveCreds);

  sock.ev.on("connection.update", ({ connection, lastDisconnect, qr }) => {
    if (qr) {
      qrcode.generate(qr, { small: true });
      process.send?.({ status: "menunggu scan QR", qr });
    }
    if (connection === "open") {
      console.log("Bot tersambung.");
      process.send?.({ status: "tersambung" });
    }
    if (connection === "close") {
      const code = lastDisconnect?.error?.output?.statusCode;
      if (code === DisconnectReason.loggedOut) {
        console.log("Logout. Hapus folder session lalu jalankan lagi.");
        process.send?.({ status: "logout" });
        return;
      }
      console.log("Terputus, menyambung ulang dalam 5 detik...", code ?? "");
      process.send?.({ status: "menyambung ulang" });
      setTimeout(() => start().catch(fatal), 5000);
    }
  });

  sock.ev.on("messages.upsert", async ({ messages, type }) => {
    if (type !== "notify") return;
    for (const msg of messages) {
      if (msg.key.fromMe || !msg.message) continue;
      const text = (msg.message.conversation ?? msg.message.extendedTextMessage?.text ?? "")
        .trim()
        .toLowerCase();
      const reply = text === ".ping" ? "pong" : text === ".menu" ? MENU : null;
      if (!reply) continue;
      try {
        await sock.sendMessage(msg.key.remoteJid, { text: reply }, { quoted: msg });
      } catch (err) {
        console.error("Gagal membalas:", err.message);
      }
    }
  });
}

function fatal(err) {
  console.error(err);
  process.exit(1); // PM2 akan menjalankan ulang
}

start().catch(fatal);

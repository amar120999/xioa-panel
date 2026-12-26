import QRCode from "qrcode";
import { isLoggedIn } from "@/lib/auth";
import { agent, type BotState } from "@/lib/agent";
import { botAction, loginAction, uploadAction } from "./actions";
import { Refresh } from "./refresh";

export const dynamic = "force-dynamic";
const main = "min-h-screen bg-slate-900 p-4 text-slate-100";
const card = "mx-auto max-w-2xl space-y-4 rounded-xl bg-slate-800 p-5";
const btn = "min-h-11 rounded-lg px-4 font-medium text-white";

export default async function Page({ searchParams }: { searchParams: Promise<{ salah?: string; gagal?: string }> }) {
  const q = await searchParams;
  if (!(await isLoggedIn()))
    return (
      <main className={main}>
        <form action={loginAction} className={card}>
          <h1 className="text-xl font-bold">NEXUS HOST PANEL</h1>
          {q.salah && <p className="text-red-400">Password salah.</p>}
          <input name="password" type="password" required placeholder="Password" className="min-h-11 w-full rounded-lg bg-slate-700 px-3" />
          <button className={`${btn} w-full bg-blue-600`}>Masuk</button>
        </form>
      </main>
    );

  let bot: BotState | null = null;
  try { bot = await agent("status"); } catch {}
  const qr = bot?.qr ? await QRCode.toDataURL(bot.qr, { width: 280, margin: 2 }) : null;

  return (
    <main className={main}>
      <Refresh />
      <div className={card}>
        <h1 className="text-xl font-bold">NEXUS HOST PANEL</h1>
        <p>Status bot: <b>{bot?.status ?? "tidak diketahui (agent tak terjangkau)"}</b></p>
        {q.gagal && <p className="text-red-400">Gagal. Cek log; stop bot dulu sebelum upload atau install.</p>}
        {bot && (
          <form action={botAction} className="grid grid-cols-3 gap-2">
            <button name="cmd" value="start" className={`${btn} bg-green-600`}>Start</button>
            <button name="cmd" value="restart" className={`${btn} bg-amber-600`}>Restart</button>
            <button name="cmd" value="stop" className={`${btn} bg-red-600`}>Stop</button>
          </form>
        )}
        {bot && (
          <div className="space-y-2 rounded-lg border border-slate-600 p-3">
            <form action={uploadAction} className="space-y-2">
              <p className="font-medium">Upload file bot (.js, .json, .zip, maks. 4 MB)</p>
              <input type="file" name="file" required className="block min-h-11 w-full text-sm" />
              <button className={`${btn} w-full bg-blue-600`}>Upload</button>
            </form>
            <form action={botAction}>
              <button name="cmd" value="install" className={`${btn} w-full bg-slate-600`}>Install dependensi</button>
            </form>
          </div>
        )}
        {bot && (
          <div className="rounded-lg border border-slate-600 p-3">
            <p className="font-medium">File bot ({bot.files.length})</p>
            <ul className="max-h-64 overflow-auto text-sm">
              {bot.files.map((f) => (
                <li key={f.name} className="flex justify-between gap-3 py-1">
                  <span className="break-all">{f.name}</span>
                  <span className="shrink-0 text-slate-400">{(f.size / 1024).toFixed(1)} KB</span>
                </li>
              ))}
            </ul>
          </div>
        )}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {qr && <img src={qr} alt="QR WhatsApp" className="mx-auto rounded-lg" />}
        <pre className="h-72 overflow-auto rounded-lg bg-black p-3 text-xs">{bot?.logs.join("\n") || "Belum ada log."}</pre>
      </div>
    </main>
  );
}

import { createHmac, createHash, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const env = (name: string) => {
  const v = process.env[name];
  if (!v) throw new Error(`${name} belum diatur`);
  return v;
};
const same = (a: string, b: string) =>
  timingSafeEqual(createHash("sha256").update(a).digest(), createHash("sha256").update(b).digest());
// Mengganti password otomatis membatalkan sesi lama
const sign = (exp: string) =>
  createHmac("sha256", env("AUTH_SECRET") + env("PANEL_PASSWORD")).update(exp).digest("hex");

export async function isLoggedIn() {
  const [exp = "", mac = ""] = (await cookies()).get("session")?.value.split(".") ?? [];
  return Number(exp) > Date.now() && same(mac, sign(exp));
}

export async function login(password: string) {
  if (!same(password, env("PANEL_PASSWORD"))) return false;
  const exp = String(Date.now() + 86_400_000);
  (await cookies()).set("session", `${exp}.${sign(exp)}`, {
    httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", maxAge: 86_400,
  });
  return true;
}

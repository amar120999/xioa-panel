"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { isLoggedIn, login } from "@/lib/auth";
import { agent, agentUpload } from "@/lib/agent";

export async function loginAction(data: FormData) {
  if (await login(String(data.get("password") ?? ""))) redirect("/");
  await new Promise((r) => setTimeout(r, 1500)); // perlambat tebak password
  redirect("/?salah=1");
}

export async function botAction(data: FormData) {
  if (!(await isLoggedIn())) redirect("/");
  const cmd = String(data.get("cmd"));
  if (cmd !== "start" && cmd !== "stop" && cmd !== "restart" && cmd !== "install") return;
  try {
    await agent(cmd);
  } catch {
    redirect("/?gagal=1");
  }
  revalidatePath("/");
  redirect("/");
}

export async function uploadAction(data: FormData) {
  if (!(await isLoggedIn())) redirect("/");
  const file = data.get("file");
  if (!(file instanceof File) || !file.size) redirect("/?gagal=1");
  try {
    await agentUpload(file);
  } catch {
    redirect("/?gagal=1");
  }
  redirect("/");
}

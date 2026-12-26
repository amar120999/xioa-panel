export type BotState = { status: string; qr: string | null; logs: string[]; files: { name: string; size: number }[] };

export async function agent(path: "status" | "start" | "stop" | "restart" | "install"): Promise<BotState> {
  const res = await fetch(`${process.env.AGENT_URL}/${path}`, {
    method: path === "status" ? "GET" : "POST",
    headers: { authorization: `Bearer ${process.env.AGENT_TOKEN}` },
    cache: "no-store",
    signal: AbortSignal.timeout(path === "install" ? 55_000 : 8000),
  });
  if (!res.ok) throw new Error(`Agent menjawab ${res.status}`);
  return res.json();
}

export async function agentUpload(file: File) {
  const res = await fetch(`${process.env.AGENT_URL}/upload?name=${encodeURIComponent(file.name)}`, {
    method: "POST",
    headers: { authorization: `Bearer ${process.env.AGENT_TOKEN}` },
    body: await file.arrayBuffer(),
    signal: AbortSignal.timeout(30_000),
  });
  if (!res.ok) throw new Error(`Agent menjawab ${res.status}`);
}

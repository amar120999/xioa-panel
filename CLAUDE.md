# NEXUS HOST PANEL

Panel hosting dan manajemen bot WhatsApp, terinspirasi Pterodactyl (bukan salinan kode atau mereknya).

Sebelum mengerjakan fitur apa pun, baca `.claude/skills/pterodactyl-panel/SKILL.md`.
Status dan urutan kerja ada di `docs/ROADMAP.md`.

@AGENTS.md

## Stack
Next.js 16 (App Router, `src/`), React, TypeScript strict, Tailwind CSS, PostgreSQL + Prisma, npm.
Worker dan Node Agent: Node.js di VPS; server bot berjalan di Docker.

## Perintah
- `npm run dev`, `npm run lint`, `npm run typecheck`, `npm run build`
- Sebelum commit: lint, typecheck, build harus lolos.

## Arsitektur
Browser -> Web (Vercel) -> PostgreSQL
Web -> Node Agent (VPS, HTTPS terautentikasi) -> Docker -> container bot
Console/log realtime: Browser -> Node Agent langsung (WebSocket, token berumur pendek)

## Aturan wajib
- Kerjakan satu tahap per kali; jangan bangun semuanya sekaligus.
- Tanpa fitur palsu, tombol mati, atau statistik karangan. Belum ada data = tampilkan keadaan kosong.
- Proses bot permanen tidak boleh ada di Vercel Functions.
- Docker socket tidak pernah diekspos ke jaringan atau container bot.
- Session WhatsApp wajib di volume persisten, tidak di filesystem sementara, tidak di Git.
- Jangan hapus modul yang masih dipakai; cek pemakaiannya dulu.
- Rahasia hanya lewat environment variables; perbarui `.env.example` (tanpa nilai asli).

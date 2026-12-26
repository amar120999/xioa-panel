---
name: pterodactyl-panel
description: Pedoman utama NEXUS HOST PANEL. Gunakan untuk setiap pekerjaan di repo ini - dashboard, server bot, auth, database, Docker, Node Agent, Baileys, console, file manager, backup, admin, API, keamanan, testing, deployment.
---

# Pedoman NEXUS HOST PANEL

## Alur kerja
1. Baca `docs/ROADMAP.md`; kerjakan hanya tahap aktif.
2. Periksa kode yang ada dan pakai ulang komponennya.
3. Implementasi irisan kecil yang utuh: UI, API, database, error, test.
4. Jalankan lint, typecheck, test, build. Laporkan apa yang benar-benar diuji.

## Arsitektur ala Pterodactyl
- Panel (Next.js di Vercel): UI, auth, API, database. Sumber kebenaran konfigurasi.
- Node Agent (VPS): padanan Wings; satu-satunya yang berbicara dengan Docker lokal.
- Worker (VPS): pekerjaan panjang atau terjadwal (backup, sinkronisasi status).
- Satu server bot = satu container + satu volume data.
- Struktur: `src/app` (route), `src/components/ui` (dasar), `src/features/<domain>` (logika + komponen), `src/lib` (db, auth, env). `agent/` dan `worker/` dibuat saat tahapnya tiba.

## Next.js App Router
Server Component secara default; `"use client"` hanya untuk interaksi. Sediakan `loading.tsx`, `error.tsx`, `not-found.tsx`. Ikuti dokumentasi versi terpasang.

## Dashboard dan UI
Dark mode, sidebar (drawer di Android), target sentuh minimal 44px, uji lebar 360px dan desktop. Menu hanya muncul jika halamannya berfungsi. Setiap daftar punya keadaan loading, kosong, dan error.

## Manajemen server
Status: installing, offline, starting, running, stopping, error. Status berasal dari Agent; jika Agent tak terjangkau, tampilkan "tidak diketahui". Aksi: start, stop, restart, kill (idempotent, dicatat di audit log).

## Authentication
Gunakan library auth yang terpelihara, bukan kripto buatan sendiri. Cookie httpOnly + secure, password di-hash (argon2 atau bcrypt), rate limit login. Otorisasi dicek di server pada setiap akses data, bukan hanya di proxy/middleware.

## Database
PostgreSQL + Prisma dengan migration (bukan `db push` di produksi). Entitas awal: User, Node, Server, Allocation, Backup, AuditLog; tambahkan saat dibutuhkan. Pakai koneksi pooled untuk serverless.

## Docker
Hanya Agent yang memakai socket, secara lokal. Container bot: non-root, tanpa privileged, batas CPU/RAM/PID, volume sendiri, jaringan terpisah antar pengguna. Image dari daftar yang diizinkan.

## Node Agent
API HTTPS dengan token per node (disimpan sebagai hash atau terenkripsi), request bertanda waktu, validasi input, heartbeat berisi versi dan resource. Tidak ada endpoint eksekusi shell bebas di host.

## WhatsApp Baileys dan QR
Baileys adalah library tidak resmi: jelaskan risiko pemblokiran nomor kepada pengguna. Berjalan di container bot, tidak di Vercel. Auth state di volume persisten (`useMultiFileAuthState` hanya contoh; produksi butuh penyimpanan yang tangguh). QR dikirim lewat WebSocket ke pemilik server saja, kedaluwarsa, dan tidak dicatat di log. Tangani reconnect dan logout.

## Console realtime
WebSocket ke Agent dengan token pendek terikat satu server dan izin. Batasi ukuran buffer dan laju. Perintah dikirim ke stdin container, bukan shell host.

## File Manager
Semua path di-resolve di dalam volume server; tolak traversal dan symlink keluar. Batasi ukuran upload, waspadai zip bomb, sembunyikan file session.

## Monitoring
CPU, RAM, disk, jaringan dari statistik Docker asli, lengkap dengan waktu pengambilan.

## Backup
Dikerjakan Agent/worker, disimpan di object storage, ada checksum dan uji restore. File session diperlakukan sebagai rahasia (enkripsi).

## Admin panel
Kelola user, node, server, batas resource. Cek peran di server; semua aksi admin diaudit.

## API dan error
Validasi input dengan skema, format error konsisten `{ error: { code, message } }`, status HTTP benar, pagination. Jangan bocorkan stack trace atau rahasia. Timeout untuk panggilan ke Agent.

## Keamanan
Cek kepemilikan resource (cegah IDOR), proteksi CSRF untuk mutasi berbasis cookie, rate limit, header keamanan, audit dependensi, tanpa rahasia di `NEXT_PUBLIC_*`.

## Testing
Unit (logika, izin), integrasi (API + database), end-to-end (alur utama, mobile). Kasus akses ditolak wajib diuji.

## Performa
Ukur dulu. Query berindeks, hindari N+1, muat terminal/editor secara dinamis.

## Vercel
Env var diatur di dashboard Vercel, database preview terpisah dari produksi, migration dijalankan lewat langkah deploy yang disengaja. Tidak ada proses panjang atau penyimpanan lokal permanen.

## GitHub
`main` selalu bisa di-deploy; branch `feat/...` atau `fix/...`; pull request kecil; CI menjalankan lint, typecheck, test, build.

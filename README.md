# NEXUS HOST PANEL

## Pemasangan (bisa dari browser Android)
1. Buat repository GitHub `nexus-host-panel` (centang "Add a README").
2. Buka Code > Codespaces > Create codespace.
3. Upload `nexus-foundation.zip` ke Codespace, lalu di terminal:
   `unzip -o nexus-foundation.zip && rm nexus-foundation.zip && bash scripts/setup.sh`
4. Jika berhasil: `git add -A && git commit -m "chore: fondasi proyek" && git push`
5. Di Vercel: Add New > Project > Import Git Repository > pilih repo > Deploy.
6. Lanjutkan ke `docs/DEPLOY.md`.

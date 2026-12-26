#!/usr/bin/env bash
# Memasang boilerplate resmi create-next-app tanpa menimpa dokumentasi NEXUS.
set -euo pipefail
cd "$(dirname "$0")/.."
if [ -f package.json ]; then echo "package.json sudah ada, dibatalkan."; exit 1; fi

tmp="$(mktemp -d)"
npx --yes create-next-app@16.5.3 "$tmp/nexus-host-panel" \
  --ts --tailwind --eslint --app --src-dir --import-alias "@/*" \
  --use-npm --disable-git --yes
rm -f "$tmp/nexus-host-panel/README.md" "$tmp/nexus-host-panel/CLAUDE.md"
cp -a "$tmp/nexus-host-panel/." .
rm -rf "$tmp"
cp -a overlay/. . && rm -rf overlay
npm install qrcode
npm install -D @types/qrcode

# .env* diabaikan boilerplate; contoh env tetap harus masuk repo
printf '\n!.env.example\nbot/session/\nbot/node_modules/\nbot/.running\n' >> .gitignore
[ -f AGENTS.md ] || sed -i '/^@AGENTS.md$/d' CLAUDE.md
npm pkg set scripts.typecheck="tsc --noEmit"

npm run lint
npm run build
npm run typecheck
echo "Fondasi siap."

# Menjalankan panel + bot

## 1. VPS (Node.js 20+, punya domain/subdomain yang mengarah ke VPS)
    git clone <repo> nexus && cd nexus/bot && npm install
    cd ../agent
    openssl rand -hex 32          # simpan: ini AGENT_TOKEN
    npm install -g pm2
    AGENT_TOKEN=<token> pm2 start agent.mjs --name nexus-agent
    pm2 save && pm2 startup       # jalankan perintah yang ditampilkan

HTTPS wajib. Pasang Caddy, lalu di /etc/caddy/Caddyfile:

    bot.domainkamu.com {
        reverse_proxy 127.0.0.1:8787
    }

    sudo systemctl reload caddy

## 2. Vercel (Settings > Environment Variables), lalu Redeploy
- PANEL_PASSWORD: password panjang dan acak
- AUTH_SECRET: hasil `openssl rand -hex 32`
- AGENT_URL: https://bot.domainkamu.com (tanpa / di akhir)
- AGENT_TOKEN: sama dengan di VPS

## 3. Buka panel, Start, scan QR.
Jangan jalankan bot yang sama secara terpisah dengan PM2: session akan bentrok.

# Walkthrough: deploy-and-verify

On the server: image `rmarchuk-site:latest`; `/opt/srv/rmarchuk-site/compose.yml`;
`/opt/srv/caddy/cloudflare/rmarchuk.caddy`; Caddy restarted. Cloudflare: CNAME `rmarchuk.com` →
tunnel `homeserver`. Request path now live: Cloudflare → cloudflared → 127.0.0.1:8082 → Caddy `:82`
→ `rmarchuk-site:80`.

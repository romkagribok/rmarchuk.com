# Walkthrough: deploy-and-verify

On the server: image `rmarchuk-site:latest`; `/opt/srv/rmarchuk-site/compose.yml`;
`/opt/srv/caddy/cloudflare/rmarchuk.caddy`; Caddy restarted. Cloudflare: CNAME `rmarchuk.com` →
tunnel `homeserver`. Request path now live: Cloudflare → cloudflared → 127.0.0.1:8082 → Caddy `:82`
→ `rmarchuk-site:80`.

## After merge

Redeployed from merged `main` (`9a2ce6f`) with the README `git archive` flow on 2026-12-09; image `rmarchuk-site:9a2ce6f`, live 200. Intent closed.

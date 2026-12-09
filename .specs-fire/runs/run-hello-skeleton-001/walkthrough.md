# Walkthrough: cloudflare-door

**Repo:** romkagribok/home-server, branch `feat/cloudflare-door` (uncommitted, awaiting owner review).

## What changed

- `caddy/Caddyfile`: third site `:82` (Cloudflare door) imports `cloudflare/*.caddy`, then `handle { respond 404 }`.
- `caddy/compose.yml`: publishes `127.0.0.1:8082:82`, mounts `cloudflare/` read-only; new empty `caddy/cloudflare/`.
- `cloudflared/config.yml`: template with only a catch-all ingress → `http://127.0.0.1:8082`.
- `docs/runbook.md`: Cloudflare door section (login, create, root-owned credentials, LaunchDaemon + argument fix, adding a hostname), doors table row, updates row.
- `scripts/check.sh`: when cloudflared is installed, checks it runs and its tunnel is connected.
- `README.md`: diagram and doors include the Cloudflare door.

## Applied on the server

`/opt/srv/caddy/{Caddyfile,compose.yml}` updated (backups `*.bak-pre-cloudflare`), Caddy recreated.
cloudflared 2026.12.0 via Homebrew; tunnel `homeserver` created; `/etc/cloudflared/{config.yml,<UUID>.json}`;
LaunchDaemon running with `--config /etc/cloudflared/config.yml --no-autoupdate tunnel run`.

## How it works

Cloudflare → tunnel → cloudflared (host) → 127.0.0.1:8082 → Caddy `:82` → a file in `cloudflare/` matching the Host → container on `edge`. No file → 404.

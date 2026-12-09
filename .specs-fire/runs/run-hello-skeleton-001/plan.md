---
run: run-hello-skeleton-001
work_item: cloudflare-door
intent: hello-skeleton
mode: confirm
checkpoint: plan
approved_at: 2026-12-09T00:40:00Z
---

# Implementation Plan: Cloudflare door on the home server (Caddy :82 + cloudflared)

## Approach

Owner-approved in the implementation checkpoint ("Implement this step", 2026-12-08). Work in a
worktree of romkagribok/home-server (branch `feat/cloudflare-door`), then apply on the server.

## Files to Create

| File | Purpose |
|------|---------|
| `cloudflared/config.yml` (home-server) | Template: tunnel id, credentials in `/etc/cloudflared`, catch-all ingress → `http://127.0.0.1:8082` |
| `caddy/cloudflare/.gitkeep` (home-server) | Empty directory for per-site Cloudflare-door files |

## Files to Modify

| File | Changes |
|------|---------|
| `caddy/Caddyfile` (home-server) | Third site `:82` importing `cloudflare/*.caddy`, final `respond 404` |
| `caddy/compose.yml` (home-server) | Publish `127.0.0.1:8082:82`; mount `cloudflare/` read-only |
| `docs/runbook.md` (home-server) | Cloudflare door: tunnel setup, LaunchDaemon, adding a hostname, updates |
| `scripts/check.sh` (home-server) | cloudflared running and tunnel ready; `:8082` on loopback |
| `README.md` (home-server) | Diagram and doors list include the Cloudflare door |

## Technical Details

- `sudo cloudflared service install` → LaunchDaemon `com.cloudflare.cloudflared`, reads `/etc/cloudflared`.
- Credentials JSON root-owned, mode 600; never in a repo.
- Verify on the server: `caddy adapt`, then `curl -H Host:` against `127.0.0.1:8082` (unknown host → 404),
  BookSaver public door unaffected, `scripts/check.sh` passes.

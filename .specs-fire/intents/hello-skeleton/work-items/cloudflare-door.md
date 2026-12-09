---
id: cloudflare-door
title: Cloudflare door on the home server (Caddy :82 + cloudflared)
intent: hello-skeleton
complexity: medium
mode: confirm
status: completed
depends_on: []
created: 2026-12-09T00:51:17Z
run_id: run-hello-skeleton-001
completed_at: 2026-12-09T01:03:53.592Z
---

# Work Item: Cloudflare door on the home server (Caddy :82 + cloudflared)

## Description

In romkagribok/home-server: add a third Caddy site `:82` that imports `cloudflare/*.caddy` and
answers 404 for any other host, published only on `127.0.0.1:8082`. Add a locally managed
Cloudflare Tunnel run by `cloudflared` as a macOS LaunchDaemon, with a catch-all ingress to
`http://127.0.0.1:8082`. Document it in the runbook and extend `scripts/check.sh`.

## Acceptance Criteria

- [ ] `caddy/Caddyfile` has `:82` importing `cloudflare/*.caddy` with a final 404 for unmatched hosts
- [ ] `caddy/compose.yml` publishes `127.0.0.1:8082:82` and mounts `cloudflare/` read-only
- [ ] `cloudflared/config.yml` template: tunnel id, credentials path under `/etc/cloudflared`, catch-all ingress only
- [ ] Runbook section: install, login, create, place config + credentials (root, mode 600), service install, DNS route per hostname, restart, logs
- [ ] `scripts/check.sh` checks cloudflared is running and `:8082` is loopback-only
- [ ] Applied on the live server; existing doors and BookSaver unaffected

## Technical Notes

`sudo cloudflared service install` installs a LaunchDaemon (label `com.cloudflare.cloudflared`)
that reads `/etc/cloudflared`. A catch-all-only ingress list is valid. The owner approves
`cloudflared tunnel login` in a browser.

## Dependencies

(none)

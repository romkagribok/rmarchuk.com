---
id: deploy-and-verify
title: Deploy, route rmarchuk.com DNS to the tunnel, verify from outside
intent: hello-skeleton
complexity: medium
mode: confirm
status: completed
depends_on:
  - cloudflare-door
  - hello-site
created: 2026-12-09T00:51:17Z
run_id: run-hello-skeleton-003
completed_at: 2026-12-09T01:06:19.010Z
---

# Work Item: Deploy, route rmarchuk.com DNS to the tunnel, verify from outside

## Description

Build and start the site on the server, install its Caddy file in `/opt/srv/caddy/cloudflare/`,
create the rmarchuk.com DNS record with `cloudflared tunnel route dns`, and verify end to end.

## Acceptance Criteria

- [ ] `https://rmarchuk.com` returns the hello page with a valid certificate
- [ ] `https://rmarchuk.com/healthz` returns 404 (BookSaver unreachable through this door)
- [ ] A request to the tunnel with an unknown Host gets 404
- [ ] BookSaver's Funnel URL `/healthz` still returns 200
- [ ] `scripts/check.sh homeserver` passes

## Technical Notes

Changes the live Cloudflare DNS zone (owner-approved). Deploy flow mirrors BookSaver:
`git archive | ssh homeserver 'docker build -'`.

## Dependencies

- cloudflare-door
- hello-site

---
run: run-hello-skeleton-003
work_item: deploy-and-verify
intent: hello-skeleton
mode: confirm
checkpoint: plan
approved_at: 2026-12-09T00:40:00Z
---

# Implementation Plan: Deploy, route rmarchuk.com DNS to the tunnel, verify from outside

Owner-approved in the implementation checkpoint (2026-12-08), including the live DNS change.
Build the image on the server, install `deploy/compose.yml` and `deploy/rmarchuk.caddy`, restart
Caddy, `cloudflared tunnel route dns homeserver rmarchuk.com`, verify.

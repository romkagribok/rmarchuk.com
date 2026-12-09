---
id: hello-skeleton
title: Hello at https://rmarchuk.com from the home server
status: completed
created: 2026-12-09T00:51:17Z
completed_at: 2026-12-09T01:06:19.016Z
---

# Intent: Hello at https://rmarchuk.com from the home server

## Goal

Serve a plain "hello" page at https://rmarchuk.com from the owner's home server, through the
thinnest complete path: Cloudflare → cloudflared → shared Caddy → site container. This is a
walking skeleton: it proves the hardest unknown (custom domain behind CGNAT) before any design or
stack work.

## Users

Anyone on the internet visiting rmarchuk.com; the owner, who deploys it.

## Problem

The home server is behind carrier-grade NAT, and its only public door today (Tailscale Funnel)
serves a single `*.ts.net` name, not a custom domain.

## Success Criteria

- https://rmarchuk.com shows the hello page with a valid certificate, from outside the tailnet
- Requests to rmarchuk.com can never reach BookSaver (`/healthz` on rmarchuk.com is 404)
- Hostnames with no Caddy file get 404 from the Cloudflare door
- The home server's `scripts/check.sh` passes, and BookSaver's Funnel URL still works
- Everything comes back after a server restart with nobody at the machine

## Constraints

- No open ports; cloudflared only dials out
- cloudflared runs on the host (LaunchDaemon), never on the `edge` network
- The tunnel sends everything to Caddy; hostname routing lives only in Caddy files
- Locally managed tunnel; credentials stay on the server, never in a repo
- Server-level pieces go in romkagribok/home-server; this repo ships only its container and Caddy file
- No site stack chosen yet: plain static HTML

## Notes

Decisions and reasoning were made in the owner's VibeWise learning sessions on 2026-12-08.
`www.rmarchuk.com` is out of scope for now.

---
id: hello-site
title: Static hello site container and its Caddy file
intent: hello-skeleton
complexity: low
mode: confirm
status: completed
depends_on: []
created: 2026-12-09T00:51:17Z
run_id: run-hello-skeleton-002
completed_at: 2026-12-09T01:04:53.605Z
---

# Work Item: Static hello site container and its Caddy file

## Description

In this repo: a plain `site/index.html`, a `Dockerfile` that copies it into
`caddy:2.10-alpine` (whose default config serves `/usr/share/caddy` on :80), a
`deploy/compose.yml` running container `rmarchuk-site` on the external `edge` network with no
ports, and `deploy/rmarchuk.caddy` routing host `rmarchuk.com` to it.

## Acceptance Criteria

- [ ] `docker build` produces an image that serves the hello page on :80
- [ ] `deploy/compose.yml` publishes no ports and joins `edge` (external)
- [ ] `deploy/rmarchuk.caddy` matches only host `rmarchuk.com`, with a uniquely named matcher
- [ ] README says how to build and deploy

## Technical Notes

No new image or dependency: reuse the server's Caddy image version.

## Dependencies

(none)

---
run: run-hello-skeleton-002
work_item: hello-site
intent: hello-skeleton
mode: confirm
checkpoint: plan
approved_at: 2026-12-09T00:40:00Z
---

# Implementation Plan: Static hello site container and its Caddy file

Owner-approved in the implementation checkpoint (2026-12-08). Create `site/index.html`, a two-line
`Dockerfile` on `caddy:2.10-alpine`, `deploy/compose.yml` (edge, no ports), `deploy/rmarchuk.caddy`
(host `rmarchuk.com` → `rmarchuk-site:80`), and README deploy steps.

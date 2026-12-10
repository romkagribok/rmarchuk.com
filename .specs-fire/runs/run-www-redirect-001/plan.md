---
run: run-www-redirect-001
work_item: www-route
intent: www-redirect
mode: confirm
checkpoint: plan
approved_at: 2026-12-10T01:40:00Z
---

# Implementation Plan: www DNS route and Caddy redirect block

Owner-approved in the implementation checkpoint (2026-12-09 EST). Add an `@rmarchuk_www` block to
`deploy/rmarchuk.caddy` (`redir https://rmarchuk.com{uri} permanent`), add the www DNS route to the
README's first-time setup, copy the Caddy file to the server, validate, restart Caddy, route
`www.rmarchuk.com` to the `homeserver` tunnel, verify from outside.

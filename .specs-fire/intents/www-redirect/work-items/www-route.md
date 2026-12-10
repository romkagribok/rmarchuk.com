---
id: www-route
title: www DNS route and Caddy redirect block
intent: www-redirect
complexity: low
mode: confirm
status: completed
depends_on: []
created: 2026-12-10T01:41:23Z
run_id: run-www-redirect-001
completed_at: 2026-12-10T01:42:24.707Z
---

# Work Item: www DNS route and Caddy redirect block

## Description

Add a `www.rmarchuk.com` block to `deploy/rmarchuk.caddy` that permanently redirects to
`https://rmarchuk.com{uri}`, route `www.rmarchuk.com` DNS to the `homeserver` tunnel,
document it in the README, deploy the Caddy file and verify from outside.

## Acceptance Criteria

- [x] `deploy/rmarchuk.caddy` matches `www.rmarchuk.com` with its own uniquely named matcher
- [x] `curl -I https://www.rmarchuk.com/a?b=1` → 301, `Location: https://rmarchuk.com/a?b=1`
- [x] `https://rmarchuk.com` → 200; `/healthz` → 404 on the apex, and www redirects it there (never reaches BookSaver)
- [x] README first-time setup includes the www DNS route
- [x] home-server `scripts/check.sh` passes

## Technical Notes

Mode confirm: the plan was approved in the owner's implementation checkpoint.

## Dependencies

(none)

---
id: www-redirect
title: Redirect www.rmarchuk.com to rmarchuk.com
status: completed
created: 2026-12-10T01:41:23Z
completed_at: 2026-12-10T01:42:24.711Z
---

# Intent: Redirect www.rmarchuk.com to rmarchuk.com

## Goal

Visitors who type `www.rmarchuk.com` land on the same page at `rmarchuk.com`.

## Users

Anyone who types or follows a `www.` link to the site.

## Problem

`www.rmarchuk.com` has no DNS record today, so it does not load at all.

## Success Criteria

- `https://www.rmarchuk.com/<path>` answers 301 with `Location: https://rmarchuk.com/<path>` (path and query kept)
- `https://rmarchuk.com` still answers 200; BookSaver paths stay 404 on both hostnames
- The home server's `scripts/check.sh` passes

## Constraints

- All routing lives in Caddy files (owner decision): no Cloudflare Redirect Rule
- `www` reaches the server through the existing tunnel, like the apex

## Notes

Owner decisions 2026-12-09: redirect in Caddy; permanent (301); `rmarchuk.com` stays the one canonical address.

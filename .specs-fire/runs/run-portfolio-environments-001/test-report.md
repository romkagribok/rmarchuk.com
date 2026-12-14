---
run: run-portfolio-environments-001
work_item: static-environments
intent: portfolio
generated: 2026-12-14
status: passed
---

# Phase 1 verification

## Summary

All four automated release scenarios passed on the home server using disposable
containers and isolated networks. No production switch occurred. The checks
below also covered the real route and both running services.

## Acceptance criteria

- Both services use the original image `dd9df634a834` from `e57df75`. Their
  container IDs differ. Neither exposes host ports. Both restart unless stopped.
- The production container remained `567f0affcfd4` with its original start time.
  Caddy remained `fa3c93153529` through validation and graceful reload.
- Staging served HTTPS on Tailscale port 8443 with the staging marker,
  no-store and noindex. Both public Caddy listeners returned 404 for the
  staging hostname. The public portfolio returned 200 and www redirected correctly.
- Chrome reached the valley, forest, BookSaver and its diagram on both sites
  at 390 and 1280 CSS pixels. All nine compared resources had identical digests.
  The editor and API returned 404 on both sites. Browser journeys used emulation.
- The owner confirmed HTTPS staging loads on a physical iPhone after applying
  the Tailscale DNS workaround to that device and reconnecting. The direct
  private IP test had confirmed reachability while the hostname failed in
  both browsers. Staging remains HTTPS only.
- The home server health script reported all 17 checks passing. The proxy and
  staging logs had no errors. The staging files matched the worktree by SHA-256.

## Tests written

`tests/release.sh` covers isolation, concurrency and stale IDs, exact promotion
and rollback of a stopped service, accidental admin export rejection, and
automatic recovery from an image that cannot serve the portfolio. Test names,
tags and networks are separate from both active sites. Test resources were removed.

## Verification commands

```bash
bash -n deploy/release.sh
bash -n tests/release.sh
bash tests/release.sh rmarchuk-site:5dddd0d rmarchuk-site:e57df75 caddy:2.10-alpine
ssh homeserver /opt/srv/rmarchuk-staging/release.sh status
```

The integration test needs the three local images on the Docker host.
No code coverage percentage was collected.

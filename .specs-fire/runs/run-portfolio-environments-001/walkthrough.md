---
run: run-portfolio-environments-001
work_item: static-environments
intent: portfolio
generated: 2026-12-14
mode: validate
---

# Private staging and production

## Summary

Staging now runs separately on the home server. It starts with the public
image from e57df75. Production stayed on the same running container. The
previous public image from 5dddd0d is tagged for rollback.

## Review on a phone or laptop

1. Connect to Tailscale and visit [staging](https://homeserver.tail13d739.ts.net:8443/).
   Include port 8443. No public staging hostname was created.
2. Open Projects, rotate the tree and open BookSaver. Check the diagram and
   return to the valley.
3. Compare with [production](https://rmarchuk.com/). They intentionally match now.
4. Check the running and previous image IDs with the status command in the README.

### iPhone DNS troubleshooting

If HTTPS fails on the phone while staging works on the Mac, check that
Tailscale DNS is enabled. The owner resolved this on one iPhone using the
[device-specific DNS workaround](https://github.com/tailscale/tailscale/issues/21677)
and reconnecting. The `disable-split-dns-when-no-custom-resolvers` attribute
applies only to that phone in the Tailscale policy. Leave the existing Funnel
entry intact. The phone uses the same private HTTPS address as the Mac.

## Files changed

- The staging Compose file defines a separate service without host ports.
- The staging Caddy snippet matches the private hostname and marks its responses.
- The release script stages an image, promotes an explicitly selected build or
  restores the previous one. The isolated test covers release failures.
- The README and FIRE standards describe the new routes and release procedure.

## Scope and limitations

No new packages, public DNS changes, dashboard, database or production promotion.
The first staging deployment reused the existing image. Future stage builds
use the unchanged public export. The review and promotion steps are manual.
A normal promotion restarts the production service and can cause a brief gap.
The private hostname in the route must be updated if the tailnet name changes.

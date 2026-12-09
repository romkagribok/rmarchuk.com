# Review Report: cloudflare-door

| Area | Finding | Action |
|---|---|---|
| Security | cloudflared on host reaches only 127.0.0.1:8082; credentials root 600; metrics on loopback (no new listener) | none |
| Correctness | `cloudflared service install` wrote a plist with no arguments (daemon exited in a loop) | fixed with `plutil`, documented in runbook |
| Correctness | Caddy `:82` returns 404 for unmatched hosts; matcher names in per-site files must be unique | documented |
| Pre-existing | Private and public doors answer empty 200 when no file matches | out of scope; noted for owner |
| Ops | `cloudflared service install` re-run overwrites the plist fix | documented |
| Ops | `~/.cloudflared/cert.pem` stays on server (needed for DNS routes); grants tunnel management | documented |

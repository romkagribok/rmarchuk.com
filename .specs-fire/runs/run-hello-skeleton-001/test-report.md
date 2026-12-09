# Test Report: cloudflare-door

No unit-test framework (infrastructure change). Verified by running it on the live server, 2026-12-09.

| Check | Result |
|---|---|
| Throwaway Caddy with new Caddyfile: known host on :82 | 200, routed to its file |
| Same: unknown host on :82 | 404 |
| Same: empty `cloudflare/` directory | 404 (no error) |
| Live Caddy recreated with `127.0.0.1:8082:82` | Up; only loopback ports published |
| Live :82, `Host: rmarchuk.com`, `/healthz` (no file yet) | 404: BookSaver unreachable through this door |
| BookSaver public door `/healthz`, from the internet via Funnel | 200 |
| `cloudflared tunnel ingress validate` | OK |
| LaunchDaemon `com.cloudflare.cloudflared` | running; `/ready` → `readyConnections: 4` |
| `scripts/check.sh homeserver` (16 checks + outside ssh check) | all ok, exit 0; no new non-loopback listener |
| `/etc/cloudflared/<UUID>.json` | root:wheel, mode 600; user-side copy removed |

Not yet tested: restart of the server with cloudflared (covered by deploy-and-verify / owner's power-return test).

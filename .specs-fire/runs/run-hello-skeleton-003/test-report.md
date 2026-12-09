# Test Report: deploy-and-verify

Run 2026-12-09 ~01:05Z.

| Check | Result |
|---|---|
| `https://rmarchuk.com/` from the internet | 200, `<h1>Hello from rmarchuk.com</h1>` |
| Certificate | Let's Encrypt (via Cloudflare), CN=rmarchuk.com, valid to 2027-03-08 |
| `https://rmarchuk.com/healthz` and `/connect` (BookSaver paths) | 404: served by the site, BookSaver unreachable |
| Unknown Host at Caddy `:82` | 404 (tested at the door; no second DNS name routed to the tunnel) |
| BookSaver Funnel `/healthz` from the internet | 200 |
| `scripts/check.sh homeserver` | all ok |
| DNS | CNAME `rmarchuk.com` → tunnel (proxied, Cloudflare IPs) |

Not tested: server restart with the new pieces (owner's pending power-return test). The image was
built from the reviewed working tree (tag `wt-<timestamp>`), not yet from a merged commit.

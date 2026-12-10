# Test Report: www-route

| Check | Result |
|---|---|
| `caddy validate` on the server with the new file | Valid configuration |
| `https://www.rmarchuk.com/a?b=1` | 301, `Location: https://rmarchuk.com/a?b=1` |
| `https://www.rmarchuk.com/` | 301, `Location: https://rmarchuk.com/` |
| `https://rmarchuk.com/` | 200 |
| `https://rmarchuk.com/healthz` | 404 (BookSaver unreachable) |
| `https://www.rmarchuk.com/healthz` | 301 → apex, which is 404 (never reaches BookSaver) |
| `dig www.rmarchuk.com @1.1.1.1` | Cloudflare proxy IPs |
| home-server `scripts/check.sh` | all ok (FileVault off and limactl `*:53` are known, reported items) |

Requests were sent with `curl --resolve` to a Cloudflare IP: the admin Mac's home router still had
a cached "no such name" answer for `www` from before the record existed (same as seen for the apex
on 2026-12-09); it clears when that cache entry expires.

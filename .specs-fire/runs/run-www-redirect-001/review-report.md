# Review Report: www-route

| Area | Finding | Action |
|---|---|---|
| Correctness | Matcher `@rmarchuk_www` is unique across the Cloudflare door's imports; host-only match | none |
| Correctness | `{uri}` keeps path and query; target is https so no extra hop | none |
| Security | No new ports, services or secrets; www never proxies to any container | none |
| Reversibility | 301 is cached by browsers; owner chose permanent knowing this | none |

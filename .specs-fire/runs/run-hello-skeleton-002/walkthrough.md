# Walkthrough: hello-site

- `site/index.html`: plain hello page.
- `Dockerfile`: `FROM caddy:2.10-alpine`, copies `site/` to `/usr/share/caddy` (served on :80 by the image's default config).
- `deploy/compose.yml`: container `rmarchuk-site`, external network `edge`, no ports.
- `deploy/rmarchuk.caddy`: Cloudflare-door route, host `rmarchuk.com` → `rmarchuk-site:80`.
- `README.md`: how it's served, where files go, deploy commands.

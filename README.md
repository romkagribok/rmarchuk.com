# rmarchuk.com

Personal website of Roman Marchuk.

- **Hub**: projects, professional history, demos and links in one place.
- **Introduction**: a page to share on screen and talk over in calls and meetings.
- **Log**: occasional articles and notes on professional life.

## How it's served

From a home server set up with [romkagribok/home-server](https://github.com/romkagribok/home-server):
Cloudflare → `cloudflared` → the shared Caddy's Cloudflare door → the `rmarchuk-site` container.
For now the site is static files in `site/`, served by the `caddy` image.

| File | Goes to (on the server) |
|---|---|
| `deploy/compose.yml` | `/opt/srv/rmarchuk-site/compose.yml` |
| `deploy/rmarchuk.caddy` | `/opt/srv/caddy/cloudflare/rmarchuk.caddy` |

## Deploy

From a clean checkout on the admin Mac:

```bash
sha=$(git rev-parse --short HEAD)
git archive HEAD | ssh homeserver "docker build -t rmarchuk-site:$sha - && docker tag rmarchuk-site:$sha rmarchuk-site:latest"
ssh homeserver 'mkdir -p /opt/srv/rmarchuk-site'
scp deploy/compose.yml homeserver:/opt/srv/rmarchuk-site/compose.yml
scp deploy/rmarchuk.caddy homeserver:/opt/srv/caddy/cloudflare/rmarchuk.caddy
ssh homeserver 'docker compose -f /opt/srv/rmarchuk-site/compose.yml up -d && docker compose -f /opt/srv/caddy/compose.yml restart'
```

First time only, point the domain and `www` (which Caddy redirects to `rmarchuk.com`) at the tunnel:
`ssh homeserver 'cloudflared tunnel route dns homeserver rmarchuk.com && cloudflared tunnel route dns homeserver www.rmarchuk.com'`.

Development is tracked with the [FIRE flow](https://github.com/fabriqaai/specs.md) in `.specs-fire/`. Run `npm ci` once per clone: FIRE's scripts need the `yaml` package.

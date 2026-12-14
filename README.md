# rmarchuk.com

Personal website of Roman Marchuk.

- **Hub**: projects, professional history, demos and links in one place.
- **Introduction**: a page to share on screen and talk over in calls and meetings.
- **Log**: occasional articles and notes on professional life.

## Local portfolio

Use Node 24.24.0 and a running Docker engine for the local editor. The public
release below runs independently of Payload and PostgreSQL.

Once per machine, create two private values outside the checkout. Keep them
for later sessions. Changing the database password here will not change an
existing PostgreSQL volume.

```bash
keys="$HOME/.config/rmarchuk-local"
mkdir -p "$keys"
(umask 077
  test -s "$keys/postgres" || openssl rand -hex 32 > "$keys/postgres"
  test -s "$keys/payload" || openssl rand -hex 32 > "$keys/payload"
)
```

In the project root, run the following in the same shell. The first
`nvm install` uses the version pinned in `.nvmrc`. Run `npm ci` on first setup
and when dependencies change.

```bash
nvm install
npm ci
keys="$HOME/.config/rmarchuk-local"
export POSTGRES_PASSWORD="$(cat "$keys/postgres")"
export PAYLOAD_SECRET="$(cat "$keys/payload")"
export DATABASE_URL="postgresql://portfolio:$POSTGRES_PASSWORD@127.0.0.1:55432/portfolio"
docker compose -f compose.local.yaml up -d --wait
npm run payload -- migrate
npm run dev
```

With an existing local PostgreSQL 17 server you can skip Compose and use a
dedicated database via `DATABASE_URL`. Apply migrations before starting Next.js.
Use `docker compose -f compose.local.yaml stop` to stop the local container.

### Publish a project

1. Open [the dashboard](http://127.0.0.1:3000/admin) on this computer and create
   the first owner. This one-time setup is open until the first account exists.
   Keep the server local. Password recovery email delivery is unconfigured.
2. Create a project and save a draft. Supply a title, lowercase URL slug,
   description, architecture diagram with alt text, and engineering decisions
   article before publishing. Upload PNG, JPEG or WebP. Upload a new file for
   each revision so a draft cannot replace a published image.
3. Optionally add an HTTPS repository or demo URL. A direct MP4 or WebM plays
   inline. Other recordings and hosted apps open as links.
4. Publish and visit [Projects](http://127.0.0.1:3000/projects). Published edits
   appear on the next request. Saving a new draft keeps the last publication
   visible. Unpublishing removes the page and its diagram from public access.

PostgreSQL stores documents and revisions in the Compose volume. Keep the
`.local/diagrams` directory with that data when moving or backing up a checkout.
Hosting the editor with persistent storage and private Tailscale access remains
separate deployment work. Keep the admin and API off the public hostname.

### Verify locally

With the same environment, stop the dev server and run `npm run typecheck`,
`npm run build`, then `npm test`. The integration test needs a local PostgreSQL
role with permission to create databases. It creates and removes a disposable
database and upload directory, starts the built app on 127.0.0.1 port 3291, and
restarts it between publishing and reading the project.

After changing a collection, run `npm run payload -- generate:types` and
`npm run payload -- generate:importmap`. Generate schema changes with
`npm run payload -- migrate:create change_name` and review them before applying.

## Public portfolio

Cloudflare Tunnel and the shared Caddy on the [home server](https://github.com/romkagribok/home-server)
route rmarchuk.com to the site container on the private Docker network. Its
Caddy serves the Next.js export, including the navigation data, Three.js
bundle and diagrams. No admin routes, API, database or credentials ship.

For this intermediate release, the public project list and BookSaver copy
come from `deploy/public/projects`. The diagram comes from
`docs/projects/booksaver/booksaver-architecture.png`. Both the local editor
and export use the same page components. Publishing or unpublishing locally
does **not** alter the public snapshot. Change the public content and deploy
again to publish or remove it.

## Deploy

On the admin Mac, use Node 24.24.0 and a clean checkout of the release commit.
Keep each image tagged with the source revision. Build with only the generated
image context. The public build needs no running database or Payload keys.

```bash
set -eo pipefail
npm ci
sha=$(git rev-parse --short HEAD)
mkdir -p .local
npm run build:public | tee .local/build-public.log
context=$(sed -n 's/^Docker build context: //p' .local/build-public.log)
test -s "$context/out/projects/booksaver.html"
COPYFILE_DISABLE=1 tar --format ustar -C "$context" -czf - Dockerfile Caddyfile out |
  ssh homeserver "docker build -t rmarchuk-site:$sha -"
```

Use a temporary loopback port to check the new image before changing the live tag.
Check the pages, project diagram and navigation, plus 404 responses for admin and API.

```bash
ssh homeserver "docker run -d --name rmarchuk-check-$sha -p 127.0.0.1:38009:80 rmarchuk-site:$sha"
ssh homeserver 'curl -fsS http://127.0.0.1:38009/projects -o /dev/null'
ssh homeserver "docker rm -f rmarchuk-check-$sha"
```

The existing service uses `/opt/srv/rmarchuk-site/compose.yml`.
Recreate only this service. Keep the previous image ID for rollback.

```bash
previous=$(ssh homeserver 'docker inspect -f "{{.Image}}" rmarchuk-site')
echo "Previous image $previous"
ssh homeserver "docker tag rmarchuk-site:$sha rmarchuk-site:latest && docker compose -f /opt/srv/rmarchuk-site/compose.yml up -d --no-deps --force-recreate rmarchuk-site"
curl -fsS --retry 5 https://rmarchuk.com/projects/booksaver -o /dev/null
```

To roll back, tag the saved image ID as `rmarchuk-site:latest` on the server
and repeat the Compose command. The shared proxy needs no restart for releases.
On first installation, copy `deploy/compose.yml` to the path above and
`deploy/rmarchuk.caddy` to `/opt/srv/caddy/cloudflare/rmarchuk.caddy`, reload
the shared proxy and route the apex and www hostnames to the existing tunnel.

Development is tracked in `.specs-fire/`.

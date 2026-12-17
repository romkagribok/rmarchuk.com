# rmarchuk.com

Personal website of Roman Marchuk.

- **Hub**: projects, professional history, demos and links in one place.
- **Introduction**: a page to share on screen and talk over in calls and meetings.
- **Log**: occasional articles and notes on professional life.

## Hosted editing

Use the [private editor](https://portfolio-editor.tail13d739.ts.net/admin) over
Tailscale to maintain Projects. The [staging site](https://homeserver.tail13d739.ts.net:8443/projects)
previews saved drafts. During Phase 2 rehearsal, publishing updates a private
candidate. **Visitors still see the Phase 1 static release.** See the
[publishing guide](deploy/publishing.md) and [backup instructions](deploy/backup.md).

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
Development data stays on this Mac. Use the hosted editor for real content.

### Write a Journal entry

After applying the Journal migration locally, open **Journal Entries** in Payload.
Save a draft with a title, a unique lowercase slug and a rich-text body. Publishing
requires readable text. The first publication date is automatic and stays the same
when you edit or republish the entry. The index at `/journal` lists the newest
publications first. Each article has its own `/journal/<slug>` URL.

The local editor's site routes show only publications. The separate hosted
preview can show drafts once the [Journal upgrade](deploy/publishing.md#journal-upgrade)
is installed. The static export displays an empty Journal. Do not enter real content
in a disposable local database expecting it to transfer to the hosted editor.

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

## Phase 1 static release and fallback

These commands describe the original static deployment. The private route now
serves the Phase 2 reader. The old static staging origin check intentionally
cannot promote a build through that route. Never overwrite the installed
private route with the static snippet during ordinary releases. Use the
[private publishing guide](deploy/publishing.md) for current deployments.

| Site | Access | Container | Image tag |
| --- | --- | --- | --- |
| Static staging fallback | Dormant behind the new preview | `rmarchuk-staging` | `rmarchuk-site:staging` |
| [Production](https://rmarchuk.com/) | Public via Cloudflare | `rmarchuk-site` | `rmarchuk-site:latest` |

Both Phase 1 containers serve a static export. The shared proxy adds `X-Portfolio-Environment: staging`
and disables caching and indexing only on the private route. There is no automatic
deployment on push or merge. Each service has its own Compose project. Neither
publishes host ports. Keep the private listener on port 8443 separate from the
public Funnel on port 443.

### Stage a release

From a clean checkout of the candidate on the admin Mac, use Node 24.24.0 and
Bash. Build once and send only the generated Docker context to the home server.
The source revision tag identifies the build. Save the full image ID with the
review request. A later build of the same commit can have a different ID.

```bash
set -eo pipefail
npm ci
sha=$(git rev-parse HEAD)
mkdir -p .local
npm run build:public | tee .local/build-public.log
context=$(sed -n 's/^Docker build context: //p' .local/build-public.log)
test -s "$context/out/projects.html"
image=$(COPYFILE_DISABLE=1 tar --format ustar -C "$context" -czf - Dockerfile Caddyfile out |
  ssh homeserver "docker build -q -t rmarchuk-site:git-$sha -")
ssh homeserver /opt/srv/rmarchuk-staging/release.sh stage "$image"
```

Review staging on a phone and desktop. Check the valley, forest, project
article and diagram. Confirm the private marker on staging, its absence on
production, and 404 responses for `/admin` and `/api/projects` on both sites.

### Promote a reviewed build

After owner approval, Codex review and merge, verify that the merged content
matches the reviewed build. Use the full ID saved during staging. Do not select
an image by reading the current tag at promotion time.

```bash
ssh homeserver /opt/srv/rmarchuk-staging/release.sh status
ssh homeserver /opt/srv/rmarchuk-staging/release.sh promote "$image"
curl -fsS --retry 5 https://rmarchuk.com/projects -o /dev/null
```

Promotion refuses a different staging image. It recreates only the production
service. The script checks the container, public page files, private paths and
origin response through Caddy. A failed switch triggers recovery. Afterward
verify the public site from outside the server. A service restart can briefly
interrupt that environment.

### Roll back

Use the previous production image ID printed by `status`. The script rejects
other targets. A successful rollback makes the displaced image the new previous
release. Staging stays available for investigation.

```bash
ssh homeserver /opt/srv/rmarchuk-staging/release.sh status
ssh homeserver /opt/srv/rmarchuk-staging/release.sh rollback "$previous_image_id"
```

If SSH is interrupted, check the containers and tags before retrying. The
`latest-recovery` and `staging-recovery` tags retain the images from just
before the respective switches. Only clear the empty `.release-lock` directory
under `/opt/srv/rmarchuk-staging` after confirming no release is running.

### Server layout

| Source | Destination on the home server |
| --- | --- |
| `deploy/compose.yml` | `/opt/srv/rmarchuk-site/compose.yml` |
| `deploy/rmarchuk.caddy` | `/opt/srv/caddy/cloudflare/rmarchuk.caddy` |
| `deploy/compose.staging.yml` | `/opt/srv/rmarchuk-staging/compose.yml` |
| `deploy/release.sh` | `/opt/srv/rmarchuk-staging/release.sh` (executable) |
| `deploy/staging.caddy` | `/opt/srv/caddy/sites/rmarchuk-staging.caddy` |

For initial staging setup, tag the running production image ID as
`rmarchuk-site:staging`, start the staging Compose project and verify it
from the shared proxy. Install the private route only in the `sites` directory
on the existing Tailscale Serve listener. Validate the shared Caddyfile and
gracefully reload Caddy for routing changes. Ordinary releases need no reload.

### Test release operations

On a Docker host with two distinct static portfolio images and the plain Caddy
base image, run the following from a checkout. The test uses temporary names
and internal networks. It exercises failed candidates, stale approvals, locking,
promotion and rollback without contacting either live site.

```bash
bash tests/release.sh rmarchuk-site:5dddd0d rmarchuk-site:e57df75 caddy:2.10-alpine
```

Development is tracked in `.specs-fire/`.

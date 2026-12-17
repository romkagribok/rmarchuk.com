# Private portfolio publishing on the home server

The editor, preview and private candidate run from `/opt/srv/rmarchuk-publishing`.
Production continues to use the static Phase 1 container. No command in this
procedure switches the public upstream.

## Working with projects

Connect to Tailscale and [sign in](https://portfolio-editor.tail13d739.ts.net/admin).
Choose Projects, give the project a unique lowercase slug, and save the draft.
Use [Open staging](https://homeserver.tail13d739.ts.net:8443/projects) and refresh
after the next publication check. A project needs a slug for its own URL.
Use full HTTPS links in articles. Upload a new diagram for each revision.

The navigation panel reports the last check and the two revision IDs. The worker
checks committed data every five seconds. **Publish** and **Unpublish** change
only the internal candidate during this rehearsal. Saving a newer draft changes
staging while the candidate keeps the published version. If a refresh fails,
the previous complete snapshot stays available. A delay after a withdrawal
means earlier content may still be readable. Check the status panel and the
affected URLs after recovery.

## Journal upgrade

This is a planned upgrade for an existing Projects installation. It does not
change which service handles public traffic.

1. Rehearse with a restored backup and record the existing editor, publisher
   and reader image IDs. Check the current published project and diagram.
2. Install the updated reader release helper. Stage and promote a reader that
   accepts both snapshot formats while the old publisher still writes version 1.
   Verify both readers, including the empty Journal and an existing diagram.
   Keep a tested version 2 compatible reader for rollback.
3. Pause editing and the old publisher, take a fresh verified backup and apply
   the new editor image's Payload migration. It adds Journal entry and version
   tables and a lock relation to the existing database. It does not seed articles
   or replace project data. Recreating the database or replaying the initial
   project import is unnecessary.
4. Start the updated editor and publisher. Verify that both health responses
   report format 2 and that the old project and diagram still load. Check a
   draft in the private staging Journal, publish it to the private candidate,
   then withdraw it and check the index and direct URL. A slug is required for
   preview. Empty drafts can be saved in the editor without appearing there.
5. After the first version 2 write, a version 1 only reader cannot serve that
   volume. Roll back to a compatible image with the current content. If a
   database restore is needed, reconcile any later edits and withdrawals
   before switching volumes. The down migration drops Journal data.

## Build and install

Run from a reviewed, clean checkout on the admin Mac with SSH access. The
build script sends an allowlist of source files to the ARM64 Docker host. It
does not switch running containers. Record full image IDs for the review.

```bash
bash deploy/build-publishing.sh editor
bash deploy/build-publishing.sh reader
sha=$(git rev-parse HEAD)
ssh homeserver "docker image inspect -f '{{.Id}}' portfolio-editor:$sha portfolio-reader:$sha"
```

For first installation, create the server directory and its `secrets` subdirectory
with mode 0700. Copy these files there from `deploy/`.

- `compose.publishing.yml`, `editor.caddy`, `preview.caddy`
- `install-preview.sh`, `release-reader.sh`
- The backup scripts and job listed in [backup and recovery](backup.md)

Generate independent random 32-byte hex strings in the server's `secrets/postgres`,
`secrets/payload` and `secrets/ingress`. Put the exact owner Tailscale login in
`secrets/owner`. No quotes or variable names. The editor runs as UID 1000.
Make the two files it mounts readable by that UID inside Docker. Keep the
parent directories private. The two proxy files are read by container root.
Never print the rendered Caddy configuration, credentials, or login links.
Preserve the secrets, PostgreSQL volume, uploads and Tailscale state.

On the server, tag the reviewed editor ID as `portfolio-editor:phase2` and the
reader ID as both `portfolio-reader:preview` and `portfolio-reader:candidate`.
Run these steps from the install directory. Check current tags before replacing
anything. For upgrades, take a verified pre-migration backup and rehearse on a
restored copy first.

```bash
compose() { docker compose -f compose.publishing.yml "$@"; }
editor_tailscale() { docker exec portfolio-tunnel tailscale --socket=/tmp/tailscaled.sock "$@"; }
compose config --quiet
compose up -d --wait db tunnel
editor_tailscale up --hostname=portfolio-editor --accept-dns=false
compose run --rm --no-deps editor npm run payload -- migrate
compose run --rm --no-deps editor npm run import:projects
compose run --rm --no-deps editor npm run import:projects -- --apply
```

Enroll only the new editor device. Confirm its assigned DNS name matches the
Compose and Caddy settings. Keep Funnel off for this identity. The import
replays the reviewed BookSaver content and verifies the image. It refuses
overwrites. It is a one-time bootstrap, never a scheduled sync. Provision the
sole owner privately before starting the gateway. For the initial move the
operator verified the local owner's email against Tailscale and transferred
the existing login verifier over SSH without sessions, reset tokens or test
users. For recovery use the verified database backup.

```bash
compose up -d --wait editor publisher
compose up -d --wait preview candidate staging-gateway editor-gateway
editor_tailscale serve --bg --https=443 http://127.0.0.1:7777
./install-preview.sh
./release-reader.sh status
```

The staging installer assumes Phase 1's existing shared proxy. It derives the
Docker edge gateway, installs a host-scoped route and restores the previous
route on validation or origin failure. Re-run if the gateway address changes.
Keep the original static staging snippet in the Phase 1 install for rollback.
Port 8443 stays on the host's private Serve route to 127.0.0.1:8080. No direct
host ports are needed. Test the private URLs on the owner devices. Check
anonymous API denial, stage /health denial and rejection of both private
hostnames on the two public listeners. Verify the login after a service update.
Install and test [daily backups](backup.md) before relying on the hosted editor.

## Release and recovery

Use the exact reader image ID. The private helper refuses stale approvals,
unexpected content mounts and concurrent releases. Test before promoting.

```bash
./release-reader.sh stage "$reader_id"
./release-reader.sh promote "$reader_id"
./release-reader.sh status
./release-reader.sh rollback "$previous_candidate_id"
```

Promotion recreates only the candidate. Rollback keeps the current published
volume, including withdrawals. Check the image, HTTP status and expected
content revision with the release helper. Recovery tags retain prior code
if the connection drops. Never clear a lock until the previous run has ended.
For editor updates, retain its prior ID, retag the tested image, then run
`compose up -d --wait editor publisher`. If a schema change prevents rollback,
restore into new volumes and compare them before any switch.

For the separate public cutover decision, compare the candidate against live
content, verify a new backup and select a compatible rollback image. After
explicit approval, connect only the published reader to the public
proxy, deny internal paths, preserve the www redirect, switch the apex
upstream and clear old HTML and diagram caches. Verify external requests
before changing the dashboard's live indicator. The static fallback expires
as soon as it would restore withdrawn or superseded content.

## Tests

After the local database setup described in the README, run `npm run build`,
`npm run build:reader`, and `node --import tsx --test tests/*.test.mjs`.
The database tests use throwaway databases. With the images on a Docker host,
run `bash tests/restore.sh` and `bash tests/release-reader.sh portfolio-reader:preview`
from a copy of the test and deploy scripts. They create and remove isolated
services. Check the host's private routing separately.

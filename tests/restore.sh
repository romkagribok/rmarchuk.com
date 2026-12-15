#!/bin/bash
# Use --files-only on a Mac without Docker. The full drill needs the two local images.
set -euo pipefail
cd "$(dirname "$0")/.."
PORTFOLIO_BACKUPS=$(mktemp -d)
export PORTFOLIO_BACKUPS
source deploy/restore.sh
network=
cleanup_test() {
  if [[ -n "${network:-}" ]]; then close_drill; fi
  rm -rf "$PORTFOLIO_BACKUPS"
}
trap cleanup_test EXIT
reject() {
  if "$@" >/dev/null 2>&1; then fail "Unexpected success from $1"; fi
}

# Check integrity and freshness on synthetic data without touching an existing set.
reject deploy/check-backup.sh
fixture="$backups/daily-20000101T000000Z"
mkdir -p "$fixture/media"
printf 'fixture dump' > "$fixture/database.dump"
printf 'owners 1\nprojects 1\nversions 2\ndiagrams 1\n1\t5\tmy chart.png\n' > "$fixture/inventory.tsv"
printf 'image' > "$fixture/media/1"
checksums "$fixture" > "$fixture/SHA256SUMS"
reject deploy/check-backup.sh
date +%s > "$fixture/complete"
deploy/check-backup.sh
echo 1 > "$fixture/complete"
reject deploy/check-backup.sh
date +%s > "$fixture/complete"
printf 'other' > "$fixture/media/1"
reject deploy/check-backup.sh
rm "$fixture/media/1"
reject deploy/check-backup.sh
reject deploy/restore.sh
rm -rf "$fixture"
echo 'PASS incomplete, stale, changed and missing files rejected'
if [[ "${1:-}" == --files-only ]]; then exit 0; fi

open_drill
trap cleanup_test EXIT
export PORTFOLIO_DB_CONTAINER="$db" PORTFOLIO_MEDIA_VOLUME="$volume"
run_editor 'npm run payload -- migrate'
docker exec -i "$db" sh -ec 'base64 -d > "/diagrams/test image.png"' <<'PNG'
iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aFskAAAAASUVORK5CYII=
PNG
docker exec -i "$db" psql -Xq -v ON_ERROR_STOP=1 -U portfolio -d portfolio <<'SQL'
INSERT INTO diagrams (alt, filename, filesize, mime_type) VALUES ('Test', 'test image.png', 68, 'image/png');
INSERT INTO projects (slug, title, description, diagram_id, engineering_decisions, _status)
VALUES ('fixture', 'Test', 'Synthetic data', 1, '{"root":{"type":"root","version":1,"direction":null,"format":"","indent":0,"children":[{"type":"paragraph","version":1,"direction":null,"format":"","indent":0,"children":[]}]}}', 'published');
INSERT INTO _projects_v (parent_id, version_slug, version_title, version_diagram_id, version__status, latest)
VALUES (1, 'fixture', 'Private draft', 1, 'draft', true);
SQL
deploy/backup.sh
deploy/check-backup.sh
deploy/restore.sh
docker exec "$db" rm '/diagrams/test image.png'
reject deploy/backup.sh pre-migration
[[ ! -e "$backups/.lock" ]]
if compgen -G "$backups/.pending.*" >/dev/null; then fail "Failed job left a working directory."; fi
deploy/check-backup.sh
echo 'PASS missing source media blocked a new backup and preserved the previous set'

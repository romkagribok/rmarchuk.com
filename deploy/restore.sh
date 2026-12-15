#!/bin/bash
# Disposable restore only. No caller-selected database, network or volume targets.
set -euo pipefail
source "$(dirname "${BASH_SOURCE[0]}")/check-backup.sh"
editor=${PORTFOLIO_EDITOR_IMAGE:-portfolio-editor:phase2}

close_drill() {
  if [[ -n "$db" ]]; then docker rm -fv "$db" >/dev/null; fi
  if [[ -n "$volume" ]]; then docker volume rm "$volume" >/dev/null; fi
  if [[ -n "$network" ]]; then docker network rm "$network" >/dev/null; fi
}

open_drill() {
  local name="portfolio-drill-$(openssl rand -hex 8)" attempt
  network= volume= db=
  trap close_drill EXIT
  network=$(docker network create --internal "$name")
  volume=$(docker volume create)
  POSTGRES_PASSWORD=$(openssl rand -hex 24)
  export POSTGRES_PASSWORD
  db=$(docker run --pull never -d --network "$network" --network-alias db \
    -e POSTGRES_USER=portfolio -e POSTGRES_DB=portfolio -e POSTGRES_PASSWORD \
    --mount "type=volume,src=$volume,dst=/diagrams" "$postgres")
  DATABASE_URL="postgresql://portfolio:$POSTGRES_PASSWORD@db:5432/portfolio"
  PAYLOAD_SECRET=$(openssl rand -hex 32)
  export DATABASE_URL PAYLOAD_SECRET
  for (( attempt=0; attempt < 60; attempt++ )); do
    if docker exec "$db" pg_isready -qh 127.0.0.1 -U portfolio -d portfolio; then return 0; fi
    sleep 1
  done
  fail "Temporary database unavailable."
}

run_editor() {
  docker run --rm -i --pull never --user 1000:1000 --network "$network" \
    --mount "type=volume,src=$volume,dst=/diagrams,readonly" \
    -e DATABASE_URL -e PAYLOAD_SECRET -e DIAGRAM_DIRECTORY=/diagrams \
    -e PREVIEW_ROOT=/tmp/preview -e PUBLISHED_ROOT=/tmp/published -e STATUS_DIRECTORY=/tmp/status \
    --entrypoint sh "$editor" -ec "$1"
}

if [[ "${BASH_SOURCE[0]}" == "$0" ]]; then
  if [[ $# == 0 ]]; then
    selected=$(latest_daily)
  else
    [[ $# == 1 && "$1" =~ ^(daily|pre-migration)-[0-9]{8}T[0-9]{6}Z$ ]] || fail "Supply a backup name."
    selected="$backups/$1"
  fi
  [[ ! -L "$selected" ]] || fail "Invalid backup directory."
  verify_set "$selected"
  open_drill
  docker exec -i "$db" pg_restore --exit-on-error --no-owner --no-privileges -U portfolio -d portfolio \
    < "$selected/database.dump"
  inventory "$db" | cmp -s - "$selected/inventory.tsv" || fail "Restored editorial data differs."

  while IFS=$'\t' read -r id size name; do
    docker exec -i "$db" sh -ec 'cat > "/diagrams/$1" && chmod 644 "/diagrams/$1"' sh "$name" < "$selected/media/$id"
    docker exec "$db" cat "/diagrams/$name" | cmp -s - "$selected/media/$id" || fail "Restored diagram differs."
  done < <(tail -n +5 "$selected/inventory.tsv")
  echo 'Restored project rows, versions, owner count and diagram bytes match.'

  run_editor 'node --import tsx scripts/publisher.ts --once
    node --import tsx --input-type=module' <<'JS'
import { readFileSync } from 'node:fs'
import { parseSnapshot, sha256 } from './src/publishing/manifest.ts'
for (const view of ['preview', 'published']) {
  const root = '/tmp/' + view
  const snapshot = parseSnapshot(JSON.parse(readFileSync(root + '/current.json', 'utf8')), view)
  for (const { diagram } of snapshot.projects) {
    if (diagram && sha256(readFileSync(root + '/' + snapshot.revision + '/' + diagram.hash)) !== diagram.hash) {
      throw Error('Restored snapshot image mismatch')
    }
  }
  console.log(view, 'regenerated and validated', snapshot.projects.length, 'projects')
}
JS
  date +%s > "$selected/restored"
  echo 'PASS disposable portfolio restore'
fi

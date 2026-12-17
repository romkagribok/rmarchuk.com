#!/bin/bash
# Only the two private Next.js readers. The live static site uses release.sh.
set -euo pipefail
root=/opt/srv/rmarchuk-publishing
prefix=portfolio

fail() { echo "$*" >&2; exit 1; }
compose() { docker compose -f "$root/compose.publishing.yml" "$@"; }
image_id() { docker image inspect -f '{{.Id}}' "$prefix-reader:$1"; }

# Validate the actual container before starting it. No mounts other than the
# correct read-only volume and optional temporary filesystems are allowed.
check_reader() {
  local service=$1 image=$2 view=$1
  if [[ "$service" == candidate ]]; then view=published; fi
  local spec='{{.Image}} {{range .Mounts}}{{if ne .Type "tmpfs"}}{{.Type}}:{{.Name}}:{{.Destination}}:{{.RW}}{{end}}{{end}}'
  [[ $(docker inspect -f "$spec" "$prefix-$service") == "$image volume:$prefix-$view:/content:false" ]]
}

probe_reader() {
  local view=$1
  if [[ "$1" == candidate ]]; then view=published; fi
  docker exec -i "$prefix-$1" node --input-type=module - "$view" <<'NODE'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
async function get(path, expected = 200) {
  const response = await fetch('http://127.0.0.1:3000' + path, {
    redirect: 'manual', signal: AbortSignal.timeout(5000)
  })
  assert.equal(response.status, expected, path)
  return response
}
const manifest = JSON.parse(await readFile('/content/current.json', 'utf8'))
const health = await (await get('/health')).json()
assert.equal(manifest.view, process.argv[2])
assert.match(manifest.revision, /^[a-f0-9]{64}$/)
assert.ok(manifest.version === 1 || manifest.version === 2)
assert.deepEqual(health, { view: manifest.view, revision: manifest.revision, format: manifest.version })
await get('/')
await get('/projects')
await get('/journal')
await get('/journal/invalid_slug', 404)
await get('/admin', 404)
await get('/api/projects', 404)
await get('/api/journal-entries', 404)
if (manifest.version === 2 && manifest.journalEntries.length) {
  await get('/journal/' + manifest.journalEntries[0].slug)
}
const sample = manifest.projects.find(p => p.diagram)
if (sample) {
  const path = '/projects/' + sample.slug
  await get(path)
  const response = await get(path + '/diagram')
  const bytes = new Uint8Array(await response.arrayBuffer())
  assert.equal(createHash('sha256').update(bytes).digest('hex'), sample.diagram.hash)
}
console.log(health.view, health.revision)
NODE
}

ready() {
  local service=$1 image=$2 attempt
  check_reader "$service" "$image" || return 1
  for attempt in 1 2 3 4 5; do
    if probe_reader "$service" 2>/dev/null; then return 0; fi
    sleep 1
  done
  probe_reader "$service"
}

recreate() {
  local service=$1 image=$2
  docker tag "$image" "$prefix-reader:$service" &&
    compose up --no-start --no-build --pull never --no-deps --force-recreate "$service" &&
    check_reader "$service" "$image" &&
    docker start "$prefix-$service" &&
    ready "$service" "$image"
}

release_reader() (
  local action=${1:-status} target=${2:-} service=candidate old lock="$root/.reader-lock"
  if [[ "$action" == status ]]; then
    docker inspect -f '{{.Name}} {{.State.Status}} {{.Image}}' "$prefix-preview" "$prefix-candidate"
    echo "Previous candidate: $(image_id previous 2>/dev/null || echo none)"
    return
  fi
  [[ $# == 2 && "$target" =~ ^sha256:[0-9a-f]{64}$ ]] ||
    fail 'Usage: release-reader.sh status | {stage|promote|rollback} sha256:<64 hex digits>'
  mkdir "$lock" 2>/dev/null || fail "Cannot acquire $lock. Check for another release."
  trap 'rmdir "$lock"' EXIT
  [[ $(docker image inspect -f '{{.Id}}' "$target") == "$target" ]] || fail 'Reader image unavailable.'
  case "$action" in
    stage) service=preview ;;
    promote)
      [[ $(image_id preview) == "$target" ]] && ready preview "$target" ||
        fail 'Preview changed or failed validation. Review the current image.'
      ;;
    rollback)
      [[ $(image_id previous) == "$target" ]] || fail 'Expected the previous candidate image.'
      ;;
    *) fail 'Unknown release action.' ;;
  esac
  old=$(image_id "$service") || fail "Missing $service tag."
  check_reader "$service" "$old" || fail "Unexpected $service image or content mount."
  if [[ "$old" == "$target" ]] && ready "$service" "$old"; then return; fi
  docker tag "$old" "$prefix-reader:$service-recovery" || fail 'Could not pin the previous image.'
  if ! recreate "$service" "$target"; then
    recreate "$service" "$old" || fail "Recovery failed. Restore $prefix-reader:$service-recovery manually."
    fail "Restored $service after failed validation."
  fi
  if [[ "$service" == candidate && "$old" != "$target" ]]; then
    docker tag "$old" "$prefix-reader:previous" || fail 'Use candidate-recovery for the previous image.'
  fi
)

if [[ "${BASH_SOURCE[0]:-$0}" == "$0" ]]; then
  release_reader "$@"
fi

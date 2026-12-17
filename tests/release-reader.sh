#!/bin/bash
# Run against any local standalone reader image. All resources are disposable.
set -euo pipefail
cd "$(dirname "$0")/.."
source deploy/release-reader.sh
[[ $# == 1 ]] || fail 'Supply one reader image tag or ID.'
original=$(docker image inspect -f '{{.Id}}' "$1")
root=$(mktemp -d)
prefix="reader-check-$$-$RANDOM"
repo="$prefix-reader"
config="$root/compose.publishing.yml"
cleanup() {
  if [[ -s "$config" ]]; then compose down --timeout 3 --volumes; fi
  docker rm -f "$prefix-fixture" >/dev/null 2>&1 || true
  for tag in preview candidate previous preview-recovery candidate-recovery variant broken; do
    if image_id "$tag" >/dev/null 2>&1; then docker image rm "$repo:$tag"; fi
  done
  rm -f "$config"
  rmdir "$root"
}
trap cleanup EXIT
cat > "$config" <<YAML
name: $prefix
services:
  preview:
    container_name: $prefix-preview
    image: $repo:preview
    environment: {CONTENT_ROOT: /content, CONTENT_VIEW: preview, HOSTNAME: 0.0.0.0, PORT: "3000"}
    volumes: [preview:/content:ro]
  candidate:
    container_name: $prefix-candidate
    image: $repo:candidate
    environment: {CONTENT_ROOT: /content, CONTENT_VIEW: published, HOSTNAME: 0.0.0.0, PORT: "3000"}
    volumes: [published:/content:ro]
volumes:
  preview: {name: $prefix-preview}
  published: {name: $prefix-published}
networks:
  default:
    internal: true
YAML

# Distinct image IDs without a second build, registry access or application writes.
docker create --name "$prefix-fixture" --network none "$original" >/dev/null
docker commit --change "LABEL rehearsal=$prefix" "$prefix-fixture" "$repo:variant" >/dev/null
docker commit --change 'CMD ["node","-e","process.exit(1)"]' "$prefix-fixture" "$repo:broken" >/dev/null
docker rm "$prefix-fixture" >/dev/null
variant=$(image_id variant)
broken=$(image_id broken)

seed() {
  docker run -i --rm --network none --user 0 -v "$prefix-$1:/content" --entrypoint node \
    "$original" --input-type=module - "$1" "${2:-}" "${3:-1}" <<'NODE'
import { createHash } from 'node:crypto'
import { mkdirSync, writeFileSync } from 'node:fs'
const [, , view, state, format] = process.argv
const digest = data => createHash('sha256').update(data).digest('hex')
const bytes = Buffer.from('diagram fixture for ' + view)
const layout = { version: 1, direction: null, format: '', indent: 0 }
const project = {
  slug: 'example', title: view, description: 'Reader test',
  diagram: { hash: digest(bytes), alt: 'Example', width: 1, height: 1, mimeType: 'image/png' },
  engineeringDecisions: { root: { type: 'root', ...layout, children: [
    { type: 'paragraph', ...layout, children: [] },
  ] } },
  demoType: 'none', demoURL: null, repositoryURL: null,
}
const withdrawn = state === 'withdrawn'
const content = { version: Number(format), view, projects: withdrawn ? [] : [project] }
if (content.version === 2) {
  content.journalEntries = withdrawn ? [] : [{
    slug: 'entry', title: 'Journal fixture', publishedAt: '2026-12-15T00:00:00.000Z',
    body: { root: { type: 'root', ...layout, children: [
      { type: 'paragraph', ...layout, children: [
        { type: 'text', version: 1, text: 'Reader test', format: 0 },
      ] },
    ] } },
  }]
}
const revision = digest(JSON.stringify(content))
mkdirSync('/content/' + revision, { recursive: true })
writeFileSync('/content/' + revision + '/' + project.diagram.hash, bytes)
writeFileSync('/content/current.json', JSON.stringify({ ...content, revision }))
NODE
}
reject() {
  if release_reader "$@"; then fail "Unexpected success for $1"; fi
}

docker tag "$original" "$repo:preview"
docker tag "$original" "$repo:candidate"
compose create --pull never --no-build
seed preview
seed published
compose start
ready preview "$original"
ready candidate "$original"
before=$(docker inspect -f '{{.Id}}' "$prefix-candidate")
release_reader stage "$variant"
reject promote "$original"
reject promote latest
mkdir "$root/.reader-lock"
reject promote "$variant"
rmdir "$root/.reader-lock"
[[ $(docker inspect -f '{{.Id}}' "$prefix-candidate") == "$before" ]]
echo 'PASS separate mounts, stale approvals, invalid IDs and release lock'

release_reader promote "$variant"
[[ $(image_id previous) == "$original" ]]
reject rollback "$variant"
seed preview active 2
seed published active 2
ready preview "$variant"
ready candidate "$variant"
docker stop --time 3 "$prefix-candidate" >/dev/null
seed published withdrawn 2
release_reader rollback "$original"
[[ $(image_id previous) == "$variant" ]]
docker exec "$prefix-candidate" node --input-type=module -e '
  for (const route of ["/projects/example", "/projects/example/diagram", "/projects/example/diagram.png", "/journal/entry"]) {
    if ((await fetch("http://127.0.0.1:3000" + route)).status !== 404) process.exit(1)
  }'
ready preview "$variant"
echo 'PASS promotion and stopped-service rollback preserve the current published view'

reject stage "$broken"
ready preview "$variant"
ready candidate "$original"
[[ $(image_id preview) == "$variant" && $(image_id candidate) == "$original" ]]
echo 'PASS failed preview image recovered without touching candidate'

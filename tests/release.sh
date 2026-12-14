#!/bin/bash
# Run with two distinct portfolio images and the unmodified Caddy base image.
# Each service is on its own internal network with no published ports.
set -euo pipefail
cd "$(dirname "$0")/.."
source deploy/release.sh
[[ $# == 3 ]] || fail "Supply two portfolio images followed by a plain Caddy image."
image_a=$(docker image inspect -f '{{.Id}}' "$1")
image_b=$(docker image inspect -f '{{.Id}}' "$2")
bad=$(docker image inspect -f '{{.Id}}' "$3")
[[ "$image_a" != "$image_b" && "$bad" != "$image_a" && "$bad" != "$image_b" ]] ||
  fail "Use three distinct images."

# Override every production name before calling any release function.
root=$(mktemp -d)
repo="portfolio-check-$$-$RANDOM"
prod="$repo-prod"
stage="$repo-stage"

# Test containers have no proxy or host bindings. The real origin is checked
# separately, using the installed script against each running service.
check_origin() {
  [[ "$1" == "$prod" || "$1" == "$stage" ]]
}

cleanup() {
  local service tag
  for service in "$prod" "$stage"; do
    if [[ -s "$root/$service/compose.yml" ]]; then
      docker compose -p "$service" -f "$root/$service/compose.yml" down --timeout 3
      rm "$root/$service/compose.yml"
      rmdir "$root/$service"
    fi
  done
  for tag in latest staging previous latest-recovery staging-recovery; do
    if tag_id "$tag" >/dev/null 2>&1; then docker image rm "$repo:$tag"; fi
  done
  rmdir "$root"
}
trap cleanup EXIT

for service in "$prod" "$stage"; do
  if [[ "$service" == "$prod" ]]; then tag=latest; else tag=staging; fi
  mkdir "$root/$service"
  cat > "$root/$service/compose.yml" <<YAML
services:
  $service:
    container_name: $service
    image: $repo:$tag
networks:
  default:
    internal: true
YAML
  recreate "$service" "$tag" "$image_a"
done

reject() {
  if release "$@"; then fail "Unexpected success for $1"; fi
}

original=$(docker inspect -f '{{.Id}}' "$prod")
release stage "$image_b"
[[ $(running_image "$stage") == "$image_b" ]]
reject promote "$image_a"
reject promote latest
mkdir "$root/$stage/.release-lock"
reject promote "$image_b"
rmdir "$root/$stage/.release-lock"
[[ $(docker inspect -f '{{.Id}}' "$prod") == "$original" ]]
echo 'PASS staging isolation, stale approvals, invalid IDs and locking'

release promote "$image_b"
[[ $(running_image "$prod") == "$image_b" && $(tag_id previous) == "$image_a" ]]
reject rollback "$image_b"
docker stop --time 3 "$prod" >/dev/null
release rollback "$image_a"
[[ $(running_image "$prod") == "$image_a" && $(tag_id previous) == "$image_b" ]]
[[ $(running_image "$stage") == "$image_b" ]]
echo 'PASS promotion and rollback of a stopped service by exact ID'

# Simulate a private page accidentally included in the export.
docker exec "$stage" sh -c 'echo test > /srv/admin.html'
reject promote "$image_b"
[[ $(running_image "$prod") == "$image_a" ]]
echo 'PASS unexpected admin export blocked before promotion'

reject stage "$bad"
[[ $(running_image "$stage") == "$image_b" && $(tag_id staging) == "$image_b" ]]
[[ $(running_image "$prod") == "$image_a" ]]
healthy "$stage" "$image_b"
echo 'PASS automatic recovery after failed candidate'

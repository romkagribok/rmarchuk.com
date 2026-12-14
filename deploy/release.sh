#!/bin/bash
# Run on the home server. Only a full local Docker image ID may move a service.
set -euo pipefail

root=/opt/srv
prod=rmarchuk-site
stage=rmarchuk-staging
repo=rmarchuk-site

fail() {
  echo "$*" >&2
  exit 1
}

running_image() {
  docker container inspect -f '{{if .State.Running}}{{.Image}}{{end}}' "$1"
}

tag_id() {
  docker image inspect -f '{{.Id}}' "$repo:$1"
}

report() {
  local previous
  previous=$(tag_id previous 2>/dev/null) || previous=none
  docker container inspect -f '{{.Name}} {{.State.Status}} {{.Image}}' "$stage" "$prod"
  echo "Previous production image: $previous"
}

# Verify the shared proxy serves this container's export on the correct listener.
check_origin() {
  local service=$1 host port digest
  if [[ "$service" == "$stage" ]]; then
    host=homeserver.tail13d739.ts.net:8443
    port=8080
  else
    host=rmarchuk.com
    port=8082
  fi
  digest=$(docker exec "$service" sha256sum /srv/projects.html | cut -d ' ' -f1) || return 1
  curl -fsS --max-time 5 -H "Host: $host" "http://127.0.0.1:$port/projects" |
    shasum -a 256 | grep -q "^$digest "
}

# Probe the server inside the new container, without publishing a port.
healthy() {
  local service=$1 expected=$2 attempt
  for attempt in 1 2 3 4 5; do
    if [[ $(running_image "$service") == "$expected" ]] &&
      docker exec "$service" sh -ec '
        for path in / /projects /projects.txt; do
          wget -T 5 -qO /dev/null "http://127.0.0.1$path"
        done
        test -s /srv/index.html
        test -s /srv/projects.html
        for private in admin api; do
          test ! -e "/srv/$private"
          test ! -e "/srv/$private.html"
          if result=$(wget -T 5 -qO /dev/null "http://127.0.0.1/$private" 2>&1); then exit 1; fi
          case "$result" in *" 404 "*) ;; *) echo "$result" >&2; exit 1 ;; esac
        done
      ' && check_origin "$service"; then
      return 0
    fi
    sleep 1
  done
  return 1
}

recreate() {
  local service=$1 tag=$2 image=$3
  docker tag "$image" "$repo:$tag" &&
    docker compose -p "$service" -f "$root/$service/compose.yml" up -d \
      --pull never --no-deps --force-recreate "$service" &&
    healthy "$service" "$image"
}

replace_service() {
  local service=$1 tag=$2 target=$3 old
  # A stopped service must still be recoverable. Only the promotion source
  # has to be running before replacement.
  old=$(docker container inspect -f '{{.Image}}' "$service")
  [[ -n "$old" && $(tag_id "$tag") == "$old" ]] || fail "Unexpected $service state. Check the active tag."
  if [[ "$old" == "$target" && $(running_image "$service") == "$target" ]]; then
    healthy "$service" "$target" || fail "$service is unhealthy."
    return
  fi

  # Pin the working image before moving its tag, even if the session is interrupted.
  docker tag "$old" "$repo:$tag-recovery"
  if recreate "$service" "$tag" "$target"; then
    if [[ "$service" == "$prod" && "$old" != "$target" ]]; then docker tag "$old" "$repo:previous"; fi
  else
    echo "Deployment failed. Restoring $service to $old." >&2
    recreate "$service" "$tag" "$old" || fail "Recovery failed. Restore $repo:$tag-recovery manually."
    fail "The previous image is running again."
  fi
}

release() (
  local action=${1:-status} target=${2:-} lock="$root/$stage/.release-lock"
  if [[ "$action" == status ]]; then report; return; fi
  [[ $# == 2 && "$target" =~ ^sha256:[0-9a-f]{64}$ ]] ||
    fail "Usage: release.sh status | {stage|promote|rollback} sha256:<64 hex digits>"
  mkdir "$lock" 2>/dev/null || fail "Cannot acquire $lock. Check for another release."
  trap 'rmdir "$lock"' EXIT
  [[ $(docker image inspect -f '{{.Id}}' "$target") == "$target" ]] || fail "Image missing."
  case "$action" in
    stage)
      replace_service "$stage" staging "$target"
      ;;
    promote)
      [[ $(tag_id staging) == "$target" && $(running_image "$stage") == "$target" ]] ||
        fail "Staging changed. Review the current image before promotion."
      healthy "$stage" "$target" || fail "Staging is unhealthy."
      replace_service "$prod" latest "$target"
      ;;
    rollback)
      [[ $(tag_id previous) == "$target" ]] || fail "That is not the previous production image."
      replace_service "$prod" latest "$target"
      ;;
    *) fail "Unknown action: $action" ;;
  esac
  report
)

if [[ "${BASH_SOURCE[0]:-$0}" == "$0" ]]; then
  release "$@"
fi

#!/bin/sh
set -eu
# Compose mounts these files only for the private editor and its background worker.
export DATABASE_URL="postgresql://portfolio:$(cat /run/secrets/postgres)@db:5432/portfolio"
export PAYLOAD_SECRET="$(cat /run/secrets/payload)"
test -n "$PAYLOAD_SECRET"
exec "$@"

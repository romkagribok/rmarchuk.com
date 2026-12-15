#!/bin/bash
# Run as the macOS account that owns Colima. Uploads are immutable.
set -euo pipefail
source "$(dirname "$0")/check-backup.sh"

kind=${1:-daily}
[[ $# -le 1 && ( "$kind" == daily || "$kind" == pre-migration ) ]] || fail "Usage: backup.sh [daily|pre-migration]"
db=${PORTFOLIO_DB_CONTAINER:-portfolio-db}
volume=${PORTFOLIO_MEDIA_VOLUME:-portfolio-diagrams}

mkdir -p "$backups"
chmod 700 "$backups"
mkdir "$backups/.lock" 2>/dev/null || fail "Another backup is running or its lock needs inspection."
pending=
cleanup() {
  if [[ -n "$pending" ]]; then rm -rf "$pending"; fi
  rmdir "$backups/.lock"
}
trap cleanup EXIT
pending=$(mktemp -d "$backups/.pending.XXXXXXXX")
mkdir "$pending/media"
docker volume inspect "$volume" >/dev/null
inventory "$db" > "$pending/inventory.tsv"
docker exec "$db" pg_dump -Fc -U portfolio -d portfolio --exclude-table-data=public.users_sessions > "$pending/database.dump"
inventory "$db" | cmp -s - "$pending/inventory.tsv" || fail "Content changed during the dump. Retry."
docker exec -i "$db" pg_restore -f /dev/null < "$pending/database.dump"

# Read only files referenced by this dump, including every historical diagram.
while IFS=$'\t' read -r id size name; do
  [[ "$id" =~ ^[0-9]+$ ]] || fail "Invalid diagram ID."
  docker run --rm --pull never --network none --mount "type=volume,src=$volume,dst=/media,readonly" \
    --entrypoint sh "$postgres" -ec '
      test -f "/media/$1" && test ! -L "/media/$1" || exit 1
      cat "/media/$1"
    ' sh "$name" > "$pending/media/$id"
done < <(tail -n +5 "$pending/inventory.tsv")
checksums "$pending" > "$pending/SHA256SUMS"
checksums "$pending" | cmp -s - "$pending/SHA256SUMS" || fail "Backup validation failed."
date +%s > "$pending/complete"
destination="$backups/$kind-$(date -u +%Y%m%dT%H%M%SZ)"
[[ ! -e "$destination" ]] || fail "A backup already exists with this timestamp."
mv "$pending" "$destination"
pending=
echo "Verified ${destination##*/}"

# Retain seven distinct UTC days plus the last successful restore drill.
# Pre-migration sets are kept until manually retired.
if [[ "$kind" == daily ]]; then
  sets=("$backups"/daily-????????T??????Z)
  restored=
  for path in "${sets[@]}"; do
    if [[ -f "$path/restored" && ! -L "$path" ]]; then restored=$path; fi
  done
  days=0
  previous=
  for (( i=${#sets[@]}-1; i>=0; i-- )); do
    path=${sets[i]}
    [[ -d "$path" && ! -L "$path" && -f "$path/complete" && -f "$path/SHA256SUMS" ]] || continue
    day=${path##*/daily-}
    [[ "$day" =~ ^[0-9]{8}T[0-9]{6}Z$ ]] || continue
    day=${day:0:8}
    if [[ "$day" != "$previous" && "$days" -lt 7 ]]; then
      previous=$day
      days=$((days+1))
    elif [[ "$path" != "$restored" ]]; then
      rm -rf "$path"
    fi
  done
fi

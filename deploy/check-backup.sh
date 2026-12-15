#!/bin/bash
# Shared by the macOS backup job and its isolated restore drill.
set -euo pipefail
umask 077
export LC_ALL=C
backups=${PORTFOLIO_BACKUPS:-"$HOME/Library/Application Support/rmarchuk-publishing/backups"}
postgres=postgres:17.12-alpine

fail() {
  echo "Portfolio backup: $*" >&2
  exit 1
}

[[ "$backups" == /* && "$backups" != / && ! -L "$backups" ]] || fail "Unsafe backup directory."

# A change to the editorial tables during pg_dump invalidates this attempt.
# Only counts, hashes and the upload inventory leave psql on stdout.
inventory() {
  docker exec -i "$1" psql -XqAt -v ON_ERROR_STOP=1 -U portfolio -d portfolio <<'SQL'
BEGIN TRANSACTION ISOLATION LEVEL REPEATABLE READ READ ONLY;
SET LOCAL TIME ZONE 'UTC';
SELECT 'owners ' || count(*) FROM users;
SELECT 'projects ' || count(*) || ' ' ||
  encode(sha256(convert_to(coalesce(string_agg(to_jsonb(p)::text, E'\n' ORDER BY id), ''), 'UTF8')), 'hex') FROM projects p;
SELECT 'versions ' || count(*) || ' ' ||
  encode(sha256(convert_to(coalesce(string_agg(to_jsonb(v)::text, E'\n' ORDER BY id), ''), 'UTF8')), 'hex') FROM _projects_v v;
SELECT 'diagrams ' || count(*) || ' ' ||
  encode(sha256(convert_to(coalesce(string_agg(to_jsonb(d)::text, E'\n' ORDER BY id), ''), 'UTF8')), 'hex') FROM diagrams d;
DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM diagrams WHERE filename IS NULL OR filename = '' OR
             filename ~ '(^\.|[[:cntrl:]/])' OR filesize IS NULL OR filesize <= 0)
  THEN RAISE EXCEPTION 'Invalid diagram metadata'; END IF;
END $$;
SELECT id || chr(9) || filesize::bigint || chr(9) || filename FROM diagrams ORDER BY id;
COMMIT;
SQL
}

latest_daily() {
  local path newest=
  for path in "$backups"/daily-????????T??????Z; do
    if [[ -f "$path/complete" && ! -L "$path" ]]; then newest=$path; fi
  done
  [[ -n "$newest" ]] || fail "No completed daily backup."
  printf '%s\n' "$newest"
}

# Use numeric IDs for files on the host. Uploaded names remain inside the inventory.
checksums() (
  cd "$1" || fail "Missing backup directory."
  local id size name count=0 expected
  expected=$(awk 'NR == 4 && $1 == "diagrams" {print $2}' inventory.tsv)
  [[ "$expected" =~ ^[0-9]+$ ]] || fail "Missing diagram count."
  shasum -a 256 database.dump inventory.tsv || fail "Cannot hash backup."
  while IFS=$'\t' read -r id size name; do
    [[ "$id" =~ ^[0-9]+$ && "$size" =~ ^[0-9]+$ && -n "$name" && "$name" != .* && "$name" != */* ]] ||
      fail "Invalid file inventory."
    [[ -f "media/$id" && ! -L "media/$id" && $(wc -c < "media/$id") -eq "$size" ]] ||
      fail "Missing or truncated diagram."
    shasum -a 256 "media/$id" || fail "Cannot hash diagram."
    count=$((count+1))
  done < <(tail -n +5 inventory.tsv)
  [[ "$expected" == "$count" ]] || fail "Incomplete diagram inventory."
)

verify_set() {
  [[ -f "$1/complete" && -s "$1/database.dump" && -s "$1/inventory.tsv" && -s "$1/SHA256SUMS" ]] ||
    fail "Incomplete backup."
  checksums "$1" | cmp -s - "$1/SHA256SUMS" || fail "Checksum verification failed."
}

if [[ "${BASH_SOURCE[0]}" == "$0" ]]; then
  latest=$(latest_daily)
  verify_set "$latest"
  completed=$(cat "$latest/complete")
  [[ "$completed" =~ ^[0-9]+$ ]] || fail "Missing completion time."
  age=$(($(date +%s) - completed))
  (( age >= 0 && age <= 36 * 3600 )) || fail "Daily backup stale or timestamp in the future."
  echo "Latest daily backup verified, $((age / 3600)) hours old."
fi

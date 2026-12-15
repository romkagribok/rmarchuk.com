# Project backups and restore drills

Run the scripts on the home server as the account that owns Colima. Install
`backup.sh`, `check-backup.sh`, `restore.sh` and the plist alongside one another
in `/opt/srv/rmarchuk-publishing`. The scripts need execute permission. The
expected container and volume are `portfolio-db` and `portfolio-diagrams`.

## Schedule and check

Install the per-user job once in a logged-in macOS session.

```bash
cd /opt/srv/rmarchuk-publishing
label=com.rmarchuk.portfolio-backup
domain="gui/$(id -u)"
mkdir -p "$HOME/Library/LaunchAgents"
install -m 600 "$label.plist" "$HOME/Library/LaunchAgents/$label.plist"
launchctl bootstrap "$domain" "$HOME/Library/LaunchAgents/$label.plist"
launchctl kickstart "$domain/$label"
```

After the job exits, check `launchctl print "$domain/$label"` for exit code
zero, then run `./check-backup.sh`. The job runs daily at 03:15 local time
while the account's launchd session exists. After a restart or logout, verify
that session and Colima before relying on the schedule. The job logs to
`backup.log` in the install directory. The checker returns a failure for a
missing, incomplete or corrupted daily set, or a completed set over 36 hours
old. It does not send alerts externally. Run it during server health checks.

Before each migration, run `./backup.sh pre-migration`. If the database
changes during the dump or a file is missing, the script fails before marking
the set complete. Resolve the issue and repeat. If interrupted, first confirm
no job is running before removing an empty `.lock` in the backup directory.

## Storage and retention

The owner-only folder `$HOME/Library/Application Support/rmarchuk-publishing/backups`
lives outside the VM on the same Mac. Keep these files private. The database
dump contains drafts and password hashes. Do not commit or share it.
Losing this Mac can destroy both live data and backups. A separate, protected
off-host copy and separate secure storage for service secrets are still needed.

Each set holds a PostgreSQL custom dump excluding active session rows, an
inventory of project and version hashes with upload metadata, immutable media
by diagram ID, SHA-256 checksums and a completion timestamp. The scheduler
keeps seven distinct UTC days, the newest daily set that passed a restore
drill and any pre-migration sets. Retire pre-migration sets manually after
verifying recovery on the new release.

## Rehearse recovery

```bash
cd /opt/srv/rmarchuk-publishing
./check-backup.sh
./restore.sh
```

By default the drill uses the latest daily set. To rehearse a specific
pre-migration set, pass its directory name as the sole argument. Set
`PORTFOLIO_EDITOR_IMAGE` to the compatible local editor image if it differs
from `portfolio-editor:phase2`. Use the same schema version as the backup.

The drill creates a temporary database, internal network and separate upload
volume. It compares restored counts, row hashes and every diagram byte, then
regenerates the two views with temporary secrets. It validates the manifests
and image hashes and marks success in `restored`. All scratch services and
volumes are disposable. No live database, service or route is switched.
An actual recovery requires separately approved replacement volumes, owner
login checks and a review of content that may have been withdrawn since backup.

For a synthetic end-to-end drill, run `bash tests/restore.sh` at the repo
root with the PostgreSQL and editor images available. The `--files-only`
option runs corruption and freshness checks without Docker.

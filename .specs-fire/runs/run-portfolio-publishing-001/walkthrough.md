---
run: run-portfolio-publishing-001
work_item: hosted-publishing
intent: portfolio
generated: 2026-12-15
mode: validate
---

# Review the private Projects rollout

Roman confirmed his existing login works and BookSaver appears. The hosted
editor is now the place to enter project content. Future local edits do
not sync automatically. The public site still serves the Phase 1 release.

## Try an edit

1. Connect to Tailscale and open the [private editor](https://portfolio-editor.tail13d739.ts.net/admin).
2. Open Projects → BookSaver Agent. Save a draft. Use full HTTPS links and upload a new image for any diagram revision.
3. Wait about five seconds, then refresh [staging](https://homeserver.tail13d739.ts.net:8443/projects). The editor sidebar shows when each view refreshed and warns about delays.
4. During private testing, Publish updates only the internal copy of the published site. Unpublish removes it from that copy. Visitors still see [Phase 1](https://rmarchuk.com). Confirm the intended published version before approving a public switch.

## Architecture and key decisions

One owner account writes to Payload, PostgreSQL and persistent diagram storage.
A single worker checks committed content and replaces each manifest only after
verifying its data and media. Staging reads the latest saved projects. A
separate reader sees published data only. Neither reader needs a database
connection or editor credentials. A failed refresh leaves the last good
revision available, so verify any delayed withdrawal in the editor.

The import preserved the live BookSaver copy, correct diagram label and image.
Engineering decisions are still pending and there is no demo yet. The owner
login was transferred without sessions or reset tokens. The initial migration
created the schema in an empty hosted database. Publishing content requires
neither migration nor rebuild.

## Implementation and deviations from the plan

- The import and worker are in `scripts/`. The contract and reader are in `src/publishing/`. Payload displays private status and checks article links on publication.
- A single Dockerfile builds two targets. A separate release helper keeps Phase 1 available. The shared staging proxy remains on its original loopback port, with an owner check at the private gateway. The editor has its own HTTPS hostname.
- The only new direct runtime tool is the pinned `tsx` dependency. No new schema migration or diagram collection change was needed.
- See the [file list](run.md), [verification results](test-report.md), [review findings](review-report.md) and [operating guide](../../../deploy/publishing.md).

## Evidence at private deployment

| Service | Docker image ID |
| --- | --- |
| Editor and publisher | `sha256:b14ef4b12323ebd91b4b1be3fab4d4ef698d34ada283895cf60df0b11918fd68` |
| Staging and candidate | `sha256:c0055eb48a13de0911bad5c65ccc30231b2a262299aeae178c9e5da3d0ef66c5` |
| Unchanged public site | `sha256:dd9df634a83462feeec7863e7e93eb94ffe6d784d1a21c8c031eed0dcbbcaebf` |

The [backup and restore guide](../../../deploy/backup.md) covers daily backups
at 03:15 server time and pre-migration copies. The tested job relies on the
logged-in server account and Colima. The sets are outside the VM on the same
Mac. No off-host backup or external failure notification is configured.

## Release boundary

Owner review comes before a commit and draft PR. Codex review precedes merge.
Public cutover needs separate approval. Recheck the published revision, both
diagram URLs, current backup, compatible rollback image and device behavior
before changing the public proxy. After approval, route only the published
reader, preserve redirects, clear stale caches and verify externally. Roll back
the reader with the current published content. The original static release
is only a safe fallback while its content remains approved.

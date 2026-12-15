---
id: run-portfolio-publishing-001
scope: single
work_items:
  - id: hosted-publishing
    intent: portfolio
    mode: validate
    status: completed
    current_phase: review
    checkpoint_state: approved
    current_checkpoint: plan
current_item: null
status: completed
started: 2026-12-15T23:12:21.860Z
completed: 2026-12-15T23:33:57.263Z
---

# Run: run-portfolio-publishing-001

## Scope
single (1 work item)

## Work Items
1. **hosted-publishing** (validate) — completed


## Current Item
(all completed)

## Files Created
- `deploy/Dockerfile.publishing`: Build separate editor and reader image targets
- `deploy/backup.md`: Pair database and media backups and verify isolated recovery
- `deploy/backup.sh`: Pair database and media backups and verify isolated recovery
- `deploy/build-publishing.sh`: Build separate editor and reader image targets
- `deploy/build-reader.sh`: Build a standalone site from a restricted source tree
- `deploy/check-backup.sh`: Pair database and media backups and verify isolated recovery
- `deploy/com.rmarchuk.portfolio-backup.plist`: Pair database and media backups and verify isolated recovery
- `deploy/compose.publishing.yml`: Isolate the editor, publisher, gateways and two readers
- `deploy/editor-entrypoint.sh`: Load credentials from private mounts at startup
- `deploy/editor.caddy`: Restrict the private HTTPS endpoint to trusted owner requests
- `deploy/install-preview.sh`: Restrict the private HTTPS endpoint to trusted owner requests
- `deploy/preview.caddy`: Restrict the private HTTPS endpoint to trusted owner requests
- `deploy/publishing.md`: Document private publishing, operating limits and recovery
- `deploy/reader/diagram.ts`: Serve diagrams from the active project revision
- `deploy/reader/health.ts`: Expose the internal reader revision and readiness
- `deploy/reader/next.config.mjs`: Build a standalone site from a restricted source tree
- `deploy/release-reader.sh`: Promote and roll back reader images against current content
- `deploy/restore.sh`: Pair database and media backups and verify isolated recovery
- `scripts/import-projects.ts`: Import the approved BookSaver project and guard against overwrites
- `scripts/import.ts`: Import the approved BookSaver project and guard against overwrites
- `scripts/publisher.ts`: Reconcile both snapshots on a five-second interval
- `src/app/(payload)/api/publication-status/route.ts`: Provide private publication status and staging access
- `src/app/(site)/projects/[slug]/diagram.png/route.ts`: Serve diagrams from the active project revision
- `src/components/PublicationStatus.tsx`: Provide private publication status and staging access
- `src/publishing/manifest.ts`: Define the validated rendering contract
- `src/publishing/publish.ts`: Rebuild each view independently with verified media
- `src/publishing/read.ts`: Read a single mounted snapshot per request
- `tests/import-projects.test.mjs`: Exercise project import, publication, access or recovery in isolation
- `tests/publication-flow.test.mjs`: Exercise project import, publication, access or recovery in isolation
- `tests/readers.test.mjs`: Exercise project import, publication, access or recovery in isolation
- `tests/release-reader.sh`: Promote and roll back reader images against current content
- `tests/restore.sh`: Pair database and media backups and verify isolated recovery
- `tests/run-reader.mjs`: Exercise project import, publication, access or recovery in isolation
- `tests/snapshots.test.mjs`: Exercise project import, publication, access or recovery in isolation

## Files Modified
- `.specs-fire/standards/system-architecture.md`: Document private publishing, operating limits and recovery
- `.specs-fire/standards/tech-stack.md`: Document private publishing, operating limits and recovery
- `README.md`: Document private publishing, operating limits and recovery
- `package-lock.json`: Pin the TypeScript runtime for the publisher and import commands
- `package.json`: Pin the TypeScript runtime for the publisher and import commands
- `src/app/(payload)/admin/importMap.js`: Provide private publication status and staging access
- `src/app/(site)/projects/[slug]/page.tsx`: Handle incomplete project previews
- `src/collections/projects.ts`: Validate publishable article nodes and links
- `src/payload.config.ts`: Configure private owner sessions and status navigation
- `tests/publishing.mjs`: Exercise project import, publication, access or recovery in isolation
- `tests/publishing.test.mjs`: Exercise project import, publication, access or recovery in isolation
- `tsconfig.json`: Support separate build targets

## Decisions
- **Author once**: One private Payload editor and two read-only snapshots (Preview drafts without exposing them to the published reader)
- **Keep public traffic unchanged**: Rehearse on an isolated candidate (The owner approves public cutover separately)
- **Schema**: Reuse the foundation migration on an empty database (No new fields require a migration)
- **Recovery**: Pair database and uploads outside the Docker VM (Restore verified records and images together on the same Mac)


## Summary

- Work items completed: 1
- Files created: 34
- Files modified: 12
- Tests added: 18
- Coverage: 79.93%
- Completed: 2026-12-15T23:33:57.263Z

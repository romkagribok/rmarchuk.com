---
id: hosted-publishing
title: Host private project editing and publish reviewed content
status: completed
complexity: high
mode: validate
depends_on:
  - static-environments
  - project-editor
  - public-projects
checkpoint_1: approved
intent: portfolio
created: 2026-12-15T23:12:21.810Z
run_id: run-portfolio-publishing-001
completed_at: 2026-12-15T23:33:57.263Z
---

# Host private project editing and publish reviewed content

## Description

Give Roman one private project editor. Preview drafts on staging and publish
individual projects without rebuilding the site. Prove the complete workflow
privately before requesting a switch of public traffic.

## Acceptance criteria

- [x] Restrict the HTTPS dashboard to the owner and persist projects, versions and uploads across replacement.
- [x] Import BookSaver twice without duplicates, preserve its current public content and retain local edits privately.
- [x] Preview incomplete drafts on owner-only staging. Keep the last published article and diagram in the public view until publication.
- [x] Publish, edit and unpublish without a build. Verify the list, metadata, navigation, article and both diagram URLs.
- [x] Survive a failed snapshot or CMS outage. Report stale content and recover without reverting to an older revision.
- [x] Restore a scheduled backup into isolated storage and verify records and media.
- [x] Rehearse promotion and rollback without mixing preview and published data. Present the private candidate and a separate cutover decision.

## Technical notes

Use the [approved design](hosted-publishing-design.md). The live site remains
on the Phase 1 release during implementation. Other sections stay separate.

## Dependencies

- static-environments
- project-editor
- public-projects

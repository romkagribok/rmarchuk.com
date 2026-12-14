---
id: public-release
title: Release the public portfolio
status: completed
complexity: medium
mode: confirm
depends_on:
  - quiet-return
intent: portfolio
created: 2026-12-13T22:53:39.835Z
run_id: run-portfolio-plan-009
completed_at: 2026-12-13T22:57:00.416Z
---

# Release the public portfolio

## Description

Ship the reviewed valley and forest, with clear labels for unfinished work and the published BookSaver overview.

## Acceptance Criteria

- [x] Identify upcoming sections without dummy content.
- [x] Export only public routes and assets.
- [x] Test routing, interactions and the rollback path before switching production.

## Technical Notes

Owner requested an intermediate production release. Serve the public portfolio on the existing static origin and keep the editor local.

## Dependencies

- quiet-return

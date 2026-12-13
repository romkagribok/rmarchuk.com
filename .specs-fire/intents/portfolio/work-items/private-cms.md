---
id: private-cms
title: Provide local owner editing and persistent storage
intent: portfolio
complexity: high
mode: confirm
status: completed
depends_on:
  - app-foundation
created: 2026-12-13T16:51:12.848Z
run_id: run-portfolio-plan-001
completed_at: 2026-12-13T17:01:54.836Z
---

# Work Item: Provide local owner editing and persistent storage

## Description

Connect Payload to PostgreSQL in the same application.

## Acceptance Criteria

- [x] Verify owner login and deny unauthenticated changes.
- [x] Apply migrations to an empty database and retain data across restarts.
- [x] Keep local listeners private and uploaded files outside the public directory.

## Technical Notes

Owner approved this local milestone in Confirm mode. No deployment.

## Dependencies

- app-foundation

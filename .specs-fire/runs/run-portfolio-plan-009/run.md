---
id: run-portfolio-plan-009
scope: single
work_items:
  - id: public-release
    intent: portfolio
    mode: confirm
    status: completed
    current_phase: review
    checkpoint_state: approved
    current_checkpoint: plan
current_item: null
status: completed
started: 2026-12-13T22:53:39.883Z
completed: 2026-12-13T22:57:00.416Z
---

# Run: run-portfolio-plan-009

## Scope
single (1 work item)

## Work Items
1. **public-release** (confirm) — completed


## Current Item
(all completed)

## Files Created
- `deploy/build-public.sh`: Build only public pages and assets.
- `deploy/Caddyfile`: Serve the exported routes and error pages.
- `src/app/(site)/projects/ProjectIndex.tsx`: Shared index.
- `src/app/(site)/projects/ProjectArticle.tsx`: Shared project presentation.
- `deploy/public/projects/booksaver.ts`: Reviewed project snapshot.
- `deploy/public/projects/page.tsx`: Public index.
- `deploy/public/projects/booksaver/page.tsx`: Public project.

## Files Modified
- `Dockerfile`: Serve the Next export.
- `README.md`: Document the release and rollback.
- `src/app/(site)/projects/tree/scene.ts`: Keep shorter captions visible above taller ones.

## Decisions
- **Public serving**: Static Next.js export (Allow public access to the reviewed artwork and content while keeping the dashboard local.)


## Summary

- Work items completed: 1
- Files created: 7
- Files modified: 3
- Tests added: 0
- Coverage: 0%
- Completed: 2026-12-13T22:57:00.416Z

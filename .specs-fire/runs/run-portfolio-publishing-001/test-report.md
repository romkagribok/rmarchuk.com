---
run: run-portfolio-publishing-001
work_item: hosted-publishing
intent: portfolio
generated: 2026-12-15
status: passed
---

# Phase 2 project publishing tests

## Summary

| Check | Passed | Failed |
| --- | ---: | ---: |
| Node unit tests | 10 | 0 |
| Node integration tests | 3 | 0 |
| Docker reader release scenarios | 3 | 0 |
| Docker backup and restore scenarios | 3 | 0 |
| Existing static release scenarios | 4 | 0 |
| Home server checks | 17 | 0 |

The 13 application tests include 12 new cases and an expanded owner workflow.
The six new Docker scenarios bring the total added to 18. No Node tests skipped.

## Acceptance criteria validation

- **Private access and persistence.** Roman signed in with his existing account and saw BookSaver. The hosted database retained one owner, one project and one diagram after service replacement. Missing or incorrect identity and a forged identity without trusted ingress were denied. Both public listeners rejected the private hostnames. The public site continued using its original image.
- **Import.** Dry run, initial load and replay preserved the existing article, diagram and pending engineering decisions. No extra versions or uploads appeared. Local inventory had no newer draft. Retained the correct live diagram description over the misspelled local label.
- **Drafts and publication.** A real disposable Payload database and two built readers exercised edits, replacement media, publication and withdrawal. Checked metadata, links, navigation responses, articles, both diagram URLs, cache controls and private route denial. Readers continued serving files independently of editor access.
- **Failure recovery.** Tested overlapping updates, stale manifests, invalid drafts, missing and corrupt images, failed generation and retries. The previous complete snapshot remained available. Verified repair on unchanged input and withdrawal with missing old media.
- **Backups.** Ran the installed daily launchd job manually. It exited successfully. Restored `daily-20261215T232328Z` in isolation and verified counts, row hashes, image bytes and both regenerated revisions, including a repeat with the final editor image. Rejected stale, incomplete and damaged fixtures.
- **Promotion and rollback.** Disposable services exercised exact IDs, stale approval, locking, failure recovery and stopped-service rollback with current content. The old static release suite also rejected an unexpected admin export.
- **Candidate parity.** Compared the hosted candidate with production. BookSaver article text matched after normalization. Both image routes returned the same bytes as the public diagram. SHA-256 was `c8a2c1db03626091a35a68a7ec6841a7f4bfd1a0ab283962427026ae7581012f`.
- **Browser checks.** Chromium at 390 and 1280 CSS pixels verified the private login form, direct routes and home → forest → BookSaver → home. These were simulated viewports. Physical iPhone behavior remains unverified.

## Tests written and commands

`tests/import-projects.test.mjs` covers import conflicts and interrupted replay.
`tests/snapshots.test.mjs` covers publication and recovery. The integration
cases live in `tests/publication-flow.test.mjs`, `tests/readers.test.mjs` and
`tests/publishing.test.mjs`. Use a local PostgreSQL 17 instance for these tests.

```sh
npm run typecheck
npm run build
npm run build:reader
node --import tsx --test tests/*.test.mjs
node --import tsx --experimental-test-coverage --test-coverage-include='src/publishing/*.ts' --test tests/snapshots.test.mjs tests/publication-flow.test.mjs tests/readers.test.mjs
```

On the Docker host with the tested images available, run these isolated checks.

```sh
bash tests/restore.sh
bash tests/release-reader.sh portfolio-reader:preview
bash tests/release.sh rmarchuk-site:5dddd0d rmarchuk-site:e57df75 caddy:2.10-alpine
```

Both ARM64 image builds, Compose validation, Caddy validation, shell syntax,
launchd plist lint and whitespace checks passed. Eight private services ran
with no additional published Docker ports. The latest daily backup check passed.

## Coverage and limits

Node measured 79.93% lines and 87.33% branches across the instrumented
`manifest.ts` and `publish.ts` modules. This is the scope of the FIRE metric.
It excludes the separate Next.js reader processes, Docker and the rest of the site.

## Issues found

Fixed unsupported published links and damaged snapshot repair during review.
The staging gateway now uses the existing 8080 private proxy after a separate
listener conflicted with the home server checks. No public route was switched.

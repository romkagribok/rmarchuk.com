---
run: run-portfolio-publishing-001
work_item: hosted-publishing
intent: portfolio
mode: validate
checkpoint: plan
approved_at: 2026-12-15T23:14:36.604Z
---

# Phase 2 implementation plan for Projects

## Approach

Use one FIRE run with four reviewable increments. Roman writes once in Payload.
Save Draft updates private staging. Publish and Unpublish update a separate
published view. **During this run only a private candidate serves that published
view.** Mark it clearly in the editor until the owner authorizes public cutover.

### 1. Preserve BookSaver and rehearse the import

- [ ] Record the live article, URL, diagram checksum and current release IDs.
      Read the local project versions and upload inventory without changing them.
      Compare again before transfer. Flag conflicts for review and never overwrite
      a newer edit. Use an isolated PostgreSQL 17 database and upload directory.
- [ ] Keep the approved BookSaver copy, diagram, alt text, planned recording
      and pending decisions. Represent the existing pending text with the
      editor's empty paragraph form if it validates and renders unchanged.
      Otherwise use an explicit import-only pending state. Keep required-field
      checks for new projects. Do not invent an article.
- [ ] Map source IDs and file checksums. Import the public version first,
      then preserve any later local changes as drafts. Skip placeholder entries,
      test accounts and sessions. Re-run against the same target and confirm
      no duplicate uploads, versions or overwritten owner edits.
- [ ] Generate and review any required schema migration. Apply it to an empty
      database and to a disposable restore. Keep automatic schema changes off.

### 2. Connect the editor to both readers locally

- [ ] Give only the editor write access to content. Define a versioned manifest
      with a revision, ordered project summaries, article data and referenced
      media. Allow only display fields and supported rich-text nodes. Keep
      filenames internal. Use separate roots for previews and publications.
- [ ] Reconcile committed changes through a single publisher on startup, after
      saves, publishing, withdrawal and deletion, and on retry. Read a consistent
      database view. For previews use the latest draft or published version.
      For publication select only published records with draft reads disabled.
      Skip invalid preview links and guide the owner to complete missing fields.
- [ ] Build each view independently in a fresh directory. Validate media,
      checksums, slugs and references before atomically replacing its active
      manifest on the same filesystem. Read a single revision per request.
      Reject stale work. Keep the old view on failure and report the last
      successful revision, failure and retry status separately for each view.
      A failed withdrawal must visibly warn that the previous article may remain available.
- [ ] Build a Next.js reader containing the site routes only. It runs with
      one read-only view, no database access, editor credentials or raw uploads.
      Keep the illustrated pages and navigation. Resolve metadata, list, detail,
      navigation responses and both diagram URLs from the active view.
      Return 404 for withdrawn articles and media. Keep mutable responses
      uncached and allow caching of fingerprinted assets.
- [ ] Demonstrate a complete edit cycle with disposable projects. Confirm
      no code build or restart is needed and a draft never changes public data.

### 3. Deploy privately and prove recovery

- [ ] Build pinned ARM64 images sequentially. Use a separate Compose project,
      private database network and persistent volumes for PostgreSQL, diagrams,
      previews and publications. Keep secrets in restricted server storage and
      out of build contexts, Git, logs and reader images. Publish no host ports.
- [ ] Provision a dedicated Tailscale identity for the editor, proposed name
      `portfolio-editor`. Verify the assigned private HTTPS name during enrollment.
      Use Tailscale Serve with no Funnel. Restrict the private gateway to the owner
      and require Payload sign-in. Bootstrap the sole account in isolation before
      routing traffic. Keep the editor session scoped to that hostname.
- [ ] Keep staging on the existing HTTPS port 8443. Accept owner identity only
      from the trusted Serve proxy. Prevent access through other containers or
      public listeners. Test missing, incorrect and forged identity with fixtures
      before providing real preview content. Validate Caddy and reload gracefully.
      Keep the old staging service available until the replacement passes.
- [ ] Transfer approved data over SSH, rerun the import checks, then schedule
      daily and pre-migration backups. Pair a PostgreSQL dump with all referenced
      immutable media and checksums. Write a completion marker only after
      validation. Restrict backups to the server owner outside the Docker VM.
      Start with seven daily copies and retain the last verified good set.
- [ ] Exercise the scheduled job and restore a completed set into isolated
      volumes. Compare versions, counts and file hashes. Regenerate both views.
      Test a missing file and stale backup alert. A backup on the same Mac
      protects against VM loss only. Off-host storage needs a separate destination.
- [ ] Verify container health, dependencies, logs, restart persistence, ports
      and peak memory on the 4 GB VM. Review the dashboard and staging on
      desktop and phone. Restore the previous staging route on failure.

### 4. Rehearse release and stop for cutover review

- [ ] Run the production reader privately with published data only. Compare
      BookSaver, both diagram paths, redirects, titles and navigation to the
      current site. Test a new draft and replacement diagram using isolated
      fixtures. Confirm the preview and public views diverge as expected.
- [ ] Extend the release checks for dynamic routes, revision compatibility,
      correct volume mounts and isolation. Keep the Phase 1 static checks
      available during transition. Rehearse promotion by reviewed image ID,
      stale approvals, concurrent releases, failure recovery and rollback
      against disposable services. Roll back code with current content.
- [ ] Supply verification evidence, restore instructions, exact image IDs,
      owner review and the proposed Caddy change. Keep Git publication subject
      to owner review and require Codex review before merge.

**Separate public decision.** Leave rmarchuk.com, its Cloudflare routing and
the running production container unchanged. After separate cutover approval,
recheck content parity and backup freshness, change only the public upstream,
clear stale page and diagram caches, and verify externally. Restore the original
static route only while its contents remain approved. Once editorial changes
go live, use a compatible reader with the current published data for rollback.

## Files to create

| Proposed file | Purpose |
| --- | --- |
| `scripts/import-projects.ts` | Dry run, repeatable import and comparison report |
| `src/publishing/{manifest,publish,read}.ts` | Contract, serialized generation and read-only access |
| `src/app/(site)/projects/[slug]/diagram.png/route.ts` | Preserve the existing public image link |
| `src/components/PublicationStatus.tsx` | Show preview and published state in the private editor |
| `deploy/{Dockerfile.editor,Dockerfile.reader,compose.publishing.yml}` | Isolated build targets, networks and mounts |
| `deploy/{editor.caddy,editor-serve.json}` | Private editor gateway and HTTPS routing |
| `deploy/{backup,restore,check-backup}.sh` and a launchd job | Paired backups, freshness checks and restore drill |

## Files to modify

| File | Changes |
| --- | --- |
| `src/payload.config.ts`, `src/collections/projects.ts`, `src/collections/diagrams.ts` | Owner controls, committed changes and validation |
| `src/projects.ts`, `src/app/(site)/projects/` | Reader selection at build time, incomplete previews and media lookup |
| `package.json`, `next.config.mjs`, `deploy/build-public.sh` | Separate build commands and retain the static fallback |
| `src/migrations/`, `src/payload-types.ts`, admin import map | Regenerate only as required by reviewed editor changes |
| `deploy/staging.caddy`, `deploy/release.sh`, Compose definitions | Private identity checks and reader deployment validation |
| `README.md` and FIRE standards | Editing, recovery, diagnostics and the separate cutover procedure |

## Tests

| Test file or check | Evidence required |
| --- | --- |
| Existing `tests/publishing.test.mjs` and `tests/publishing.mjs` | Owner setup, access control, validation and private upload regression checks |
| New `tests/import-projects.test.mjs` | Fresh and repeated imports, conflicts, preserved drafts and byte-identical images |
| New `tests/snapshots.test.mjs` | Race between saves, failed generation, restart recovery, one invalid draft, stale job and unpublish |
| New `tests/readers.test.mjs` | Anonymous, owner and unknown peer access, direct links, metadata, navigation data, both media paths, CMS outage and cache headers |
| `tests/release.sh` and new `tests/restore.sh` | Existing static cases plus dynamic promotion, rollback, restore and missing media |
| Integration checks | Typecheck, both builds, isolated PostgreSQL tests, Compose and Caddy validation, home-server checks, phone and desktop review |

## Based on design doc

[Approved Phase 2 design](../../intents/portfolio/work-items/hosted-publishing-design.md)
and [acceptance criteria](../../intents/portfolio/work-items/hosted-publishing.md).

FIRE Builder checkpoint 2 of 2 was approved by Roman. The public cutover remains separate.

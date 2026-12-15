---
work_item: hosted-publishing
intent: portfolio
created: 2026-12-14
mode: validate
checkpoint_1: approved
approved_at: 2026-12-15T23:12:21.810Z
---

# Write once, preview privately and publish to rmarchuk.com

## Summary

Roman edits a project in one private Payload dashboard on the home server.
Save Draft refreshes the owner's staging preview. Publish updates that project
on the public site without a build or a Git operation. Unpublish removes the
listing, article and diagram from public access. Public visitors have no accounts.

## Scope

One high-complexity FIRE work item, reviewed in increments. Start with Projects
and the existing BookSaver content. Include the private editor, persistence,
automated backups, a restore drill, staging preview and a reversible cutover.
Keep Experience, Journal, About, cross-links, video hosting and analytics in
their own work. Preserve the current artwork and routes.

## Key decisions

| Decision | Choice | Rationale |
| --- | --- | --- |
| Content ownership | One private Payload service, one writable PostgreSQL 17 database and persistent uploads | Enter content once. A staging code experiment cannot change editorial records. |
| Site delivery | Two Next.js readers using separate read-only content directories | A public process never receives drafts, database credentials or admin routes. The last successful publication survives a CMS outage. |
| Preview | Keep HTTPS staging on port 8443. Require the owner's verified Tailscale identity before serving the draft view. | Preview the actual candidate UI on the phone. Deny missing or unknown identity. |
| Dashboard | Dedicated private Tailscale hostname with HTTPS, owner sign-in and no Funnel | Separate the editor session from staging and the public Funnel, which share a hostname. A second port alone would share cookies. |
| Releases | Promote the reviewed reader image by ID. Each environment keeps its own content mount. | Publishing one entry cannot deploy experimental code. Promoting code cannot publish a draft. |
| Schema changes | Rehearse migrations against a disposable restore before applying them to the editor | Keep test writes isolated. Local development can use a published snapshot or fixtures. |

## Data models affected

Retain Payload projects, version history, diagram uploads and one verified owner.
Export only display fields and referenced media. Each snapshot has a format
version and a revision, with an index, articles and diagram references keyed by
slug. Record the last successful revision and errors separately for each view.

## Technical approach

### Architecture

    Owner via Tailscale HTTPS → Payload admin → PostgreSQL + private uploads
                                     │
                           after committed changes
                                     │
                     ┌───────────────┴───────────────┐
               preview snapshot               published snapshot
                  read only                        read only
                     ↓                                ↓
               staging Next.js                  public Next.js
            owner on Tailscale                  rmarchuk.com

Use the same repository with separate editor and reader build targets.
Only the editor writes snapshots. A single serialized publisher reconciles
committed revisions after changes and on startup. Write a complete new
directory, verify its contents, then atomically switch the active reference.
Keep the previous good revision if generation fails, show the failed state in
the dashboard and retry. Ensure a delayed job cannot restore an older revision.
Report what is live separately from what was saved in Payload.

### Content and API boundaries

- Preview reads the latest saved versions, including incomplete drafts. Handle
  missing diagrams, slugs and articles without broken links. A draft requiring
  a slug should show guidance in the editor until a preview URL exists.
- Production always selects published records, including the last published
  version of a project being edited. Resolve diagrams only through the current
  view. Serve both /projects/booksaver/diagram.png and /projects/booksaver/diagram.
  No public query flag, cookie, metadata, navigation payload or asset path may
  select drafts. Bypass shared caches for mutable responses and clear old copies
  on cutover. Keep fingerprinted code assets cacheable.
- Restrict CMS APIs to the private editor. Bootstrap the owner before routing
  traffic. Keep secrets off Git. Expose no database or app host ports.
  Verify the private proxy's identity boundary before mounting any preview data.

### Database and recovery

Inventory the local database and media read-only. Rehearse on a copy. Preserve
the current public BookSaver text, pending decisions, planned recording and
diagram. Keep unpublished local changes private. Verify a second import creates
no duplicates and never overwrites edits. Keep the source intact. Do not import
placeholder entries, sessions or test accounts.

Schedule daily paired database and media backups to a restricted location
outside the VM, with a pre-migration backup. Check freshness, restore into an
isolated database and media directory, and compare rows and image checksums.
A copy on the same Mac cannot protect against loss of that Mac. Select a
separate backup destination before relying on disaster recovery.

## Dependencies

Completed work items are static-environments, project-editor and public-projects.
The dashboard needs a private HTTPS identity and device enrollment. Verify
memory and restart behavior on the existing 4 GB Docker VM before cutover.

## Affected files

| Area | Action | Purpose |
| --- | --- | --- |
| src/payload.config.ts and src/collections | Adapt | Private editor, validation, publishing state |
| src/projects.ts and src/app | Separate | Serve dynamic routes from the correct read-only content |
| deploy and Docker build targets | Extend | Services, routing, volume separation, release checks and rollback |
| tests and README.md | Extend | End-to-end publishing, restore and operating instructions |

## Risks and mitigations

| Risk | Impact | Mitigation |
| --- | --- | --- |
| A draft or upload leaks | High | Separate mounts, deny anonymous preview and test public HTML, navigation data, both image URLs and direct API paths |
| Publish or unpublish fails | High | Retain the last good view, surface stale status, retry and verify actual HTTP responses |
| Code and data diverge | High | Version the format and test compatibility with both active readers and the rollback build |
| A rollback restores withdrawn material | High | Roll back code against current published content. Use the original static fallback only while its content is still approved. |
| Existing release checks assume static HTML | Medium | Replace file probes with route, content revision and isolation checks before switching either site |

## Implementation checklist

- [ ] Run an isolated import and prove owner access, persistence, backup and restore.
- [ ] Test draft, publish, edit, unpublish, failed refresh and recovery with synthetic data.
- [ ] Deploy the private editor and preview after the implementation checkpoint. Verify phone and desktop behavior.
- [ ] Compare the published reader privately against production. Test code promotion and rollback with different content mounts.
- [ ] Review the public cutover with the owner. Keep the live site unchanged until authorized.

Roman approved the design at FIRE checkpoint 1. Implementation and the public cutover require separate decisions.

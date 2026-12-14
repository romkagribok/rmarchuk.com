# Review

Reviewed the local application, schema migration, generated types and import
map, tests, dependency pins, local storage, setup and static deployment boundary.

- Privileged public queries select published rows explicitly. The project
  index selects only summary data. Anonymous REST reads and writes are denied.
- A public image URL resolves the current published project's diagram. Private
  uploads live outside the public folder. Images are immutable so work in
  progress can never overwrite an existing publication through the editor.
- Adjusted the upload location to avoid tracing the entire checkout in a build.
  Rebuilt and reran the tests. Disabled Next.js edits to repository agent
  instructions and verified a clean development startup.
- No change to the static Dockerfile, deployment files or placeholder.
- Keep first-owner creation local. Before deployment, configure private routing,
  upload persistence and backups. Image cleanup and outbound email are deferred.

No blocking findings for local use. Roman tested the foundation locally and requested incremental review in one draft PR.

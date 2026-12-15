---
run: run-portfolio-publishing-001
work_item: hosted-publishing
intent: portfolio
generated: 2026-12-15
status: passed
---

# Code review report for hosted publishing

## Summary

Implementation review and an independent code review found two publication
issues. Both fixes are in the deployed private build and covered by regression
tests. This review covers the private rollout. Owner review of the changes,
GitHub Codex review before merge and public traffic approval remain separate.

## Files reviewed

| Area | Review focus |
| --- | --- |
| Payload configuration, project collection, status API and admin navigation | Owner checks, session scope, editor feedback, publish validation |
| Import scripts and publishing modules | Source conflicts, version selection, article validation, atomic replacement, stale work and image integrity |
| Site routes, reader build and Docker targets | Layout preservation, diagram aliases, only one snapshot mount and no CMS connection in readers |
| Caddy, Compose, release, backup and restore scripts | Trusted ingress, service isolation, failure recovery, backup consistency and preservation of withdrawn content |
| Test fixtures, README, deployment guides and standards | Disposable resources, operating instructions, limitations and cutover boundary |

## Applied fixes

1. The editor could accept a link that the publication worker would reject.
   Publication now validates supported article nodes and full HTTPS links.
   Drafts may remain incomplete. Tested rejection through the editor and the worker.
2. Unchanged content could leave a damaged image in place. The worker now
   checks active bytes, repairs damaged files and tolerates an absent prior
   directory on withdrawal. The regression exercises all three cases.

## Remaining considerations

- A failed withdrawal may leave the last good article visible. Check editor
  status and both media paths after recovery. The publisher retries automatically.
- Daily backup storage shares the server Mac. The freshness checker returns
  an exit code and has no external alert delivery. No email provider is configured.
- Keep the original public upstream until Roman approves switching it. A future
  rollback must respect the current publication state.
- Check a physical phone before relying on mobile behavior. The browser checks
  used emulated widths. Recheck memory headroom under live load at cutover.

## Verification

See the [test report](test-report.md) for the application, ARM64 deployment,
browser, home server, promotion and restore evidence.

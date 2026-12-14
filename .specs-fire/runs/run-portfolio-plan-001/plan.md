---
run: run-portfolio-plan-001
intent: portfolio
mode: confirm
checkpoint: plan
---

# Local Foundation and Projects

Roman approved the four steps together on 2026-12-13. Run in dependency order.

1. Pin compatible Node, Next.js, React and TypeScript. Keep the static Dockerfile intact.
2. Add the Payload admin and local PostgreSQL with persistent storage. Test isolated owner setup.
3. Configure projects with rich text, private diagram uploads and conditional demo URLs.
4. Query published content at /projects and /projects/[slug]. Verify public and owner
   behavior against temporary data, a production build, and desktop and phone layouts.

No live routing, server configuration, deployments or public registrations.

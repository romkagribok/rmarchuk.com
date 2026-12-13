# Foundation and Projects

Follow the local setup in the README. Start at /admin and create the local owner.
Save a project draft, upload an architecture diagram, write the engineering
article and publish. Visit /projects and follow the title to its detail page.
Save a revision as a draft, check the original in a private browser window,
then publish the revision or unpublish the project.

## Implementation

- Next.js App Router separates the public site and Payload layouts. The public
  layout uses the engraving from valley-v1.html, replacing the initial
  foothills sketch. Its SVG layers, mist and bird flight are implemented in
  src/app/(site)/valley. The study controls and sample content are omitted.
- Payload stores versions and owner records in PostgreSQL. Migrations are
  explicit. Diagram uploads have their own persistent directory.
- Project pages query published rows per request. The demo may be absent,
  a recording URL or a hosted application. Direct MP4 and WebM use native video.
- The integration test drives REST and reads public HTML and image bytes
  before and after drafts, publication, a process restart and withdrawal.

See the test and review reports alongside this file. Experience, Journal,
About, cross-links, final artwork and home server deployment remain separate.

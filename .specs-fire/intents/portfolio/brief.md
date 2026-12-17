---
id: portfolio
title: Publish and maintain Roman’s portfolio
status: completed
created: 2026-12-13T15:01:48Z
completed_at: 2026-12-17T01:07:19.355Z
---

# Intent: Publish and maintain Roman’s portfolio

## Goal

Give Roman a lasting public home for his work, a way to introduce himself during
calls, and a place to publish occasional articles and reflections.

## Users

- Visitors exploring Roman’s work independently on phones and larger screens.
- Roman presenting his background and demonstrating projects over screen share.
- Roman maintaining published content through a private dashboard.

## Problem

The current site demonstrates that the home server can serve the domain. It has
no portfolio content yet. Routine updates to career history and journal entries
should be possible without changing code or deploying a new build.

## Success Criteria

- Visitors can find projects, demos, professional history, links, and journal
  entries without registering or signing in.
- Roman can move directly to relevant work while introducing himself on a call.
- Every published project has a dedicated page with a description, an
  architecture diagram supplied by Roman, and an engineering decisions section
  that Roman can write and edit as one free-form article in the dashboard.
- Roman can choose a demo format per project. Visitors can watch a recording
  or follow a link to a separately hosted app, depending on the project.
- A project without a demo displays no empty demo section or inactive control.
- Roman can add a role, edit it, and publish a journal entry from the dashboard.
  Visitors see the published changes without a code deployment.
- Roman can publish projects, roles, and journal entries independently. Adding
  or removing a relationship leaves both entries and their URLs intact.
- Related sections show only published entries and disappear when empty.
- Unpublished edits stay private. Anonymous requests cannot read drafts or
  change content, including through direct API requests.
- Published content survives replacement of the application container.

## Constraints

- Use Next.js, TypeScript, Payload CMS, and PostgreSQL on the existing home server.
- Keep public hostname routing in Caddy behind Cloudflare Tunnel. Keep the
  dashboard private through Tailscale and require owner authentication.
- Keep navigation, layout, and the illustrated landscape in code. Treat each
  project's architecture diagram as editorial content that Roman can supply later.

## Notes

### Agreed information architecture

Home, Projects, Experience, Journal, and About are separate public pages.
Admin is a separate private dashboard.

| Area | Purpose | Content |
|---|---|---|
| Home | Introduce Roman and orient visitors | Illustrated introduction and navigation |
| Projects | Browse Roman’s work and open individual projects | Project summaries and links to detail pages |
| Project detail | Explain what Roman built and how it works | Description, architecture diagram, engineering decisions, optional demo and repository link |
| Experience | Trace Roman’s professional and educational background | Roles, organizations, education, and dates |
| Journal | Share writing and reflections | Articles and notes |
| About | Get to know Roman and reach him | Personal background, interests, and contact information |
| Admin | Maintain content privately | Editing and publishing controls |

### Project content

Roman will create the diagrams when populating the portfolio. A draft can start
with a description and receive its diagram later. The diagram should be legible
both on a phone and when Roman shares his screen.

BookSaver will likely use a recorded walkthrough. Video hosting remains open.
Recordings and external apps are the first examples of demo formats. Other
formats can be considered as projects need them.

For the first version, the engineering write-up lives on the project page.
Roman can organize the reasoning and tradeoffs differently for each project.

### Optional relationships

Try linking projects with journal entries and professional roles. A journal
entry about deploying BookSaver could point to the project, and BookSaver
could surface the article automatically. An experience entry can also show
projects associated with that role.

Keep the links separate from the written content so Roman can drop related
sections later without rewriting articles or reorganizing the site.

### Release order

Start with the application and publishing foundation. Build Projects as the
first complete feature, from entering a draft in the dashboard to viewing the
published project on its own public page. Verify that a published update appears
without rebuilding and that unpublishing removes the project from both the
listing and its direct URL.

Experience, Journal, About, and relationships to those sections follow this
first milestone. A project can stand alone while those areas are pending.

The artwork can evolve independently. Visitor analytics are optional.

### Local design review

Roman requested a continuous path to a larger storybook cottage without nearby
trees, the remaining routes with placeholder content, and a scrollable Three.js
tree for Projects. Each increment gets its own commit in the same draft PR.
Real career and journal editing and optional cross-links remain future work.

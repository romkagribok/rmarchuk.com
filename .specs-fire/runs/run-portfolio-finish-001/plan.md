---
run: run-portfolio-finish-001
work_item: remaining-sections
intent: portfolio
mode: confirm
checkpoint: plan
approved_at: 2026-12-16T00:00:18.253914+00:00
---

# Finish the portfolio interface and open the Journal

## Approach

One FIRE run with separate owner reviews. Use the existing summit and traveler
from design/experience-visuals at d79c539 alongside the publisher on main at
0b2f958. The local integration preserves both histories. The only conflict was
the FIRE registry. Include the summit component and stylesheet in the standalone reader build.
Verify both builds before committing the integration.

The owner’s December 15 request supersedes the separate About page in the brief.
Keep the existing introduction and real content. Remove invented sample roles,
teaser articles and pretend projects from visitor pages. Leave the trail, oak,
and book complete when empty. No content entry, career CMS, related-entry
features, deployment, live migration or public reader cutover in this run.
Track the deferred backlog separately.

### 1. Navigation and footer

Use locally hosted, upright Instrument Sans Semibold for navigation and social
links. The saved Emayne artwork has no lettering to identify. Preserve the
serif monogram, name and landscape character. Reduce desktop header insets
from 6% to about 3%, and make all three markers about 70% of the role size
without shrinking hit areas. Check narrow screens separately.

Make About me point to /#about from every route. Smoothly reach the home
introduction, bypassing competing return animations. Keep an accessible path
for old /about URLs and update the cottage and old project links. Use labeled
icons for GitHub (romkagribok), LinkedIn (in/rmarchuk/) and X (romkagribok)
in both existing footers. Remove Reset view and Back to the valley wherever
shown. Retain keyboard oak rotation, the home mark and useful article indexes.

### 2. Journal journey and book

Both Journal links on the home page approach the buckle of the traveler's
backpack, measured from the current drawing. A brief soft blur and warm shadow
mask the switch to an original SVG walnut desk, one candle and a stitched
oxblood journal. Keep the outgoing art covered at its lower edge. Aim for
roughly 900 ms of travel, then a 500 ms automatic cover opening. No forced wait
on deep links. A decorative leaf turns for about 300 ms on entry selection.

Keep index links and article text in server-rendered HTML on the paper.
Use a desktop spread and one readable page on phones, with natural document
scroll. Support keyboard navigation, history, direct URLs and instant reduced
motion. No fabricated entries. Review the empty book and a separate, temporary
test fixture for the page turn. Remove old links into the sample article.

### 3. Journal editing and publishing

Add a private Payload collection with title, unique slug and rich text. Order
entries newest first by first publication. Save incomplete drafts privately.
Use the existing projection and validation for published rich text and check
that the article has a readable body. Render /journal and /journal/[slug].
Keep draft and published views separate. Withdrawn and unknown entries return
404 on the published reader. Existing project URLs and content stay intact.

Use an additive migration and read legacy snapshots as an empty Journal.
Support the new snapshot format in readers and probes before enabling a new
publisher. Document rollout and rollback order. Retain a static export with
an empty Journal until a separate public cutover. Test on disposable data only.

## Files to create

- Local licensed font and license, shared social links component.
- Journal desk and book components, styles, layout and [slug]/page.tsx.
- Journal collection, migration, queries, static fallback and focused tests.

## Files to modify

- Site navigation, home, About compatibility route, site styles, Experience,
  Projects index and oak controls, Valley transition and Journal index.
- Payload configuration and generated types, publishing manifest, writer and
  reader, status panel, build allowlists, release probes and operator guide.
- FIRE work item, run log, state via scripts, test and review reports, walkthrough.

## Tests and review

- Run baseline tests, typecheck and both builds. Check allowed assets, direct
  routes, anchor destinations and visual hierarchy at phone and desktop sizes.
- Exercise motion, interruptions, Back, keyboard, reduced motion, empty and
  long content in Chromium and WebKit. Record simulated device limits.
- Rehearse migration and draft, publish, replacement draft, withdrawal and
  deletion. Check anonymous access, legacy snapshots, corrupt data and BookSaver.
- Each track returns its own review request with evidence. Present the actual
  work to Roman before each scoped commit and push. Keep merge and deployment
  separate. No approval is implied by this plan.

## Journal review revision

Extend the desk under the header on both the index and article routes. Keep
the mark and menu in their usual positions with light lettering over walnut.
Keep a gentle shadow in the wood for contrast. Increase the backpack journey
from 920 to 1,100 ms and cover opening from 500 to 560 ms. Keep direct visits
and reduced motion immediate. Check the empty book, populated fixture, keyboard
focus, reading layout and animation timing at desktop and phone widths.

## Long articles and publishing review

Roman approved committing and pushing the publishing piece independently.
Keep unapproved artwork and navigation out of that branch. Change the article
return to Contents and demonstrate multiple readable pages with temporary
prose. Keep an unpaginated fallback for readers without scripts. Verify the
last page, resize, keyboard and reduced-motion behavior.

## Section navigation

Roman approved one short, roughly 1.8 second journey between sections after
the active work check found no duplicate implementation. Reveal the valley
as a visual waypoint, without adding a history entry. Keep About scrolling,
direct URLs and reduced motion independent. Exercise all six ordered pairs.

## Home mark and valley readiness

Roman approved the illustrated Journal for a separate commit and push on
the publishing baseline. Keep the menu work local for review. Reproduce the
return via rm. from all three sections, ensure the full landscape is ready
before zooming, and verify reduced motion, About scrolling and direct visits.

## About me return

Roman paused the commit to revise About me. Reuse each section's home
animation, then scroll to the introduction only after the valley settles.
Preserve direct home anchors, reduced motion, bookmarks and single-step Back.
Verify in Chromium and WebKit before asking for acceptance of this revision.

## Menu type trial

Use the upright serif from Roman's name for the four main menu links.
Leave the monogram and footer unchanged. Check narrow screens and both
light and dark backgrounds before submitting the trial for review.

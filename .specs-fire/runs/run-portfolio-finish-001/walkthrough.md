---
run: run-portfolio-finish-001
work_item: remaining-sections
intent: portfolio
generated: 2026-12-17T01:07:19.349Z
mode: confirm
---

# Portfolio walkthrough

## Summary

The valley links to an empty project index, the mountain trail and an
illustrated Journal. The home introduction is the only About section.
The Journal can display articles published from the private editor.

## Structure and files changed

The shared layout keeps the landscape and Journal motion mounted across
client navigation. Navigation and the valley modules coordinate transitions.
The new menuJourney module holds the outgoing page until the destination
is ready. SocialLinks supplies both footers. JournalArt, JournalBook and
JournalReader draw the desk, lay out the spread and paginate the article.

The journal-entries collection and additive migration support drafts and
versions. Publication builds separate preview and public snapshots. The
reader loads those snapshots without connecting to the editor. The static
export renders an empty book. The run log lists the individual files.

## Decisions and deviations

The owner selected an upright serif matching the home heading after trying
Instrument Sans. Social links keep the semibold sans. About me zooms out
before scrolling when opened from another section. The original design
grew to include travel between sections and multiple pages for long articles.
The first publication time stays fixed through later edits.

## Security and performance

Owner access protects editing. Public snapshots exclude private drafts.
A legacy snapshot still displays its projects with an empty Journal.
The valley reuses one SVG and pauses secondary motion during the zoom.
Some frame gaps remain around expensive scene changes. Reduced motion
bypasses the camera and page turns.

## Dependencies added

No new packages. The site serves the bundled Instrument Sans font and its
license locally. The heading and menu use installed serif fonts.

## How to verify

1. Follow the local setup in the README with disposable PostgreSQL. Run
   `npm run typecheck`, `npm run build:reader`, `npm run build:public`,
   `npm run build` and `node --import tsx --test tests/*.test.mjs`.
2. Run `npm run dev` and visit the home page. Try all section pairs, the
   home mark and About me. Check that Back takes one step and that the
   home page scrolls only after the return finishes.
3. Publish a temporary long article locally. Check Contents, page turns,
   keyboard navigation, resizing, reduced motion and the last line.
   Withdraw the article and verify its public URL stops resolving.

## Test coverage and review

- [x] All 16 tests passed, including three new Journal and snapshot tests.
- [x] Chromium and WebKit covered desktop and simulated phone layouts.
- [x] Roman approved all three pieces for commit and push.

The test report records the limits of browser and Docker verification.
The local demo text is excluded from the branch.

## Developer notes

Install compatible readers and health checks before enabling the new
snapshot writer. See the publishing guide for the rollout sequence.
Merging into main, applying the live migration and deploying remain separate.

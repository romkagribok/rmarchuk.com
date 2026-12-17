---
run: run-portfolio-finish-001
work_item: remaining-sections
intent: portfolio
status: passed
---

# Local verification

Node 24.24.0, isolated PostgreSQL 17.12, generated test data only.

- Type generation and TypeScript passed. The editor, standalone reader and
  static export built successfully. The static export includes the empty
  Journal and existing BookSaver page, with no dynamic article route.
- All 16 tests passed with `node --import tsx --test tests/*.test.mjs`.
  Covered private drafts, publishing, replacement drafts, first publication,
  history restore, withdrawal, deletion, HTML and RSC responses, failed writes,
  version 1 compatibility, version 2 integrity and BookSaver preservation.
- Verified the owner create form and anonymous API denial (403). The database
  track also upgraded, rolled back and reapplied the migration on a disposable
  database with an existing project. No live data was accessed or migrated.
- Chromium 149 and WebKit 26.5 checked desktop and simulated phone layouts
  at 1366×820, 320×640, 390×844 and 844×390. Marker font sizes measured
  70% of the role. Navigation and labels fit. About scrolled over multiple
  frames from all four sections. Old About bookmarks reached the introduction.
- Checked the backpack approach, auto-open, empty spread, keyboard selection,
  page turn and Back, direct visits and reduced motion. Used separate fixtures
  for the two-entry reading review and a 24-entry stress test with 30 long
  paragraphs. Both engines opened the selected article at the top with no
  horizontal overflow and recovered from Back during the arrival.
- Both build scripts and the reader release and test scripts passed syntax
  checks. The Docker daemon was unavailable, so the Docker release rehearsal
  was not run. No physical phone, deployment or public traffic change.

## December 16 review revisions

- Publishing was isolated against main at 0b2f958. The plain reader on that
  branch passed type checking, the editor, reader and static builds, all
  16 tests and a second focused migration and Journal publication check.
  Remote branch feat/journal-publishing matched commit aca581b.
- The local visual revision passed type checking, the three builds and all 16
  tests. The empty reader and isolated long-article fixture are separate.
- In Chromium 149 and WebKit 26.5 all six menu directions crossed the actual
  valley with one history entry each. Checked Back, rapid repeated navigation,
  reduced motion, the article-to-Projects route, and interrupted arrivals.
- The temporary sample produced 4 pages at 1366×820 and 5 at 390×844. Also
  tested 320×640 and 844×390. Verified the final line, arrow buttons, keyboard,
  simulated swipes, resize alignment, reduced motion and the Contents link.
  With scripts disabled the full article remains readable in normal flow.

## Home mark and valley readiness

- The approved book on the publishing branch passed TypeScript, the editor,
  reader and static builds, all 16 tests, and a standalone Chromium check of
  the automatic opening and full-height empty desk. Verified the remote
  feat/journal-book head at 16aa6c9. The demo text remains local.
- Both integrated reader builds, TypeScript, the editor, static export and 16
  tests passed. The isolated database was stopped after validation.
- Tested the home mark from Projects, Experience, the Journal and page two
  of the long article in desktop Chromium and phone-sized WebKit. The same
  scene nodes survived each zoom. Checked cleanup, no replay of a page turn,
  reduced motion, smooth About scrolling, all six menu directions, Back and
  rapid navigation. Delaying the WebGL bundle 2250ms still allowed rotation.
- Before and after probes measured requestAnimationFrame callbacks where the
  valley scale was at most 1.01 during the same three crossings. In Chromium
  at 1440×900 the counts rose from 6, 7 and 5 to 29, 27 and 27. In WebKit at
  390×844 they rose from 14, 12 and 13 to 18, 19 and 19. The wider rest at
  the midpoint contributes to this. Neither engine replaced the SVG children
  during those crossings. Inspected the midpoint and return screenshots.
  Some frame gaps over 100ms remain near heavy section changes. These are
  local samples, not a frame-rate guarantee or a physical phone test.

## About me after the return

Both reader builds passed. In desktop Chromium and phone-sized WebKit, the
first downward scroll event came after the return animation ended from
Projects, Experience, Journal and page two of the sample article. Each click
added one history entry. Back returned to the source route. The home anchor
scrolled directly and a direct bookmark opened without a zoom. Reduced
motion reached the introduction in a single scroll event with no journey.

## Menu type trial

Both readers built. Chromium and WebKit checked the home page, Projects,
Experience, Journal and the sample article at seven widths from 320 to 1366
pixels. Menu links shared the heading family and regular weight, stayed on
one line and retained 44px minimum target heights. Inspected light and dark
headers. Social links retained Instrument Sans.

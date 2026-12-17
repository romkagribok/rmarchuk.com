---
run: run-portfolio-footers-001
work_item: social-footers
intent: portfolio
mode: autopilot
---

# Portfolio footer walkthrough

## Summary and structure

SocialLinks renders Roman Marchuk and three SVG links. Home places the
introduction above it. Projects places it after the index. Experience
layers it over the clouds. The Journal keeps the full-height book and
extends the existing walnut illustration beneath the footer.

## Decisions and changes

Roman added his name and the Projects index during review. The surname
uses the heading italic. Each icon has an accessible name and a 44px
target. No dependencies were added. See the run log for the changed files.

## Verification

1. Start the site following the README and visit each section.
2. Use About me and Project index to check the anchors. Scroll to the end
   of the mountain, the Journal contents and a published article.
3. Confirm one name and three icons on each page. Tab through GitHub,
   LinkedIn and X. Check focus indicators on light and dark backgrounds.

## Review and developer notes

- [x] Owner approved the four sections.
- [x] Both reader builds, static export, editor build and type checking passed.
- [x] All 16 tests passed. Chromium and WebKit covered four viewport sizes.

Phone layouts were simulated. Coverage was not measured. Keep the Journal
footer outside the paginated content so it never occupies an article page.

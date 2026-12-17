---
run: run-experience-visuals-001
work_item: summit
intent: experience-visuals
mode: confirm
checkpoint: plan
---

# Local Experience implementation plan

Roman approved the visual plan and explicitly asked to build and test it
locally. This covers a single prototype only. No publication or CMS changes.

## Approach

Reuse the Projects marker, approach the right peak, blur through white at
55–65% of the 1.45 second crossing and reveal a detailed SVG summit. Place
sample roles along switchbacks ending in a cloud footer.

## Files to create

- Experience SVG drawing and its scoped styles.

## Files to modify

- Home page and site styles for the paired markers.
- Shared Valley component and styles for navigation and timing.
- Experience route for the accessible timeline and footer.

## Tests

Check the public export with Chromium and WebKit at desktop and phone sizes.
Inspect transition frames, scrolling, history, reduced motion, keyboard and
Projects. Typecheck the site. No deployment.

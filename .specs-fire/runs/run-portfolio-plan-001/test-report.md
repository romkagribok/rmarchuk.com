# Local verification

Ran on 2026-12-13 with Node 24.24.0 and an isolated PostgreSQL 17.12 instance
bound to 127.0.0.1. No home server or live data was involved.

| Check | Result |
|---|---|
| Fresh install with npm ci, type checking and production build | Passed |
| Empty database migration and application restart | Published project and uploaded bytes persisted |
| Payload first-user setup and subsequent login | Passed in Chrome and through REST |
| Anonymous REST read, create, edit, draft file and second registration | Denied with 403 |
| Save incomplete project, then attempt an invalid publication | Draft saved. Invalid fields rejected with 400 |
| Publishing, private revisions, replacement image and withdrawal | Published data stayed visible during drafts. Withdrawal gave 404 for both detail and image |
| Demo choices and source link | Direct video, recording link, hosted app and no demo rendered as expected |
| Admin form | Saved a draft, attached a PNG with alt text, entered an article, published and followed the listing |
| Chrome desktop and phone layouts | 1280 and 375 CSS pixels. No horizontal overflow. Diagram loaded and article was readable |
| Development server | Home, listing and owner setup returned 200. Missing project returned 404. Anonymous project API returned 403 |
| docker compose config | Passed syntax and interpolation checks. Docker engine was offline |

Repeat with the README setup and `npm test`. The automated test uses a new
database and upload directory each time. Browser checks were separate. No
external media playback, production routing, email delivery or deployment tested.

Code coverage was not measured. The generated run summary uses zero as its default.

## Valley integration

After replacing the provisional illustration with the side chat's valley-v1
engraving, reran type checking, production build and the publishing test.
Chrome checks against both development and production builds matched the
original SVG paths, tree instances and mist ellipses for desktop and phone.
Tested 320×568, 390×844, 568×320, 844×390, 1280×800 and 1440×900. Verified
meadow interaction, reduced motion and navigation to Projects and back.

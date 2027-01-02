# Proposal: Persistent Today Header Across All Large-Screen Routes (#889)

## Why

On large screens (iPad and desktop browsers in Frosted Light), the Today header previously disappeared whenever the owner switched to Projects, a project page, Spheres, Menu, Calendar, or secondary screens, replacing the top sky band with per-screen titles and back controls. Per the owner's decision on 2 January 2027 (#889), the full Today header — day title and date chevron, day summary (`+ Photo`, `+ Mood` / `+ Energy`, facts, tracked time with bar of light and popover), week day strip, and Settings gear — must remain consistently at the top of every route, with each route's own header controls housed inside the top of its working-surface glass panel. In addition, `+ Mood` in the Today header needs slightly more top-edge clearance in landscape so it never touches or clips the viewport top on iPad.

## What Changes

Implements `docs/design-spec.md` §2.4 ("Large screens") and `docs/design-reference.md` ("Large screens" → "Header", "Calendar on the surface"):

- Mount a persistent `LargeHeader` inside `LargeShell` (lazy-loaded only on large screens in Frosted Light) fixed at the top of the viewport across all routes without remounting or scroll-container clipping.
- Introduce a reactive shared day and calendar-open store (`src/lib/selected-day.ts`) so Today, `LargeHeader`, Calendar, and `showToday()` stay in sync across routes and large-screen ↔ phone resizes.
- Enable in-place header actions (`+ Photo`, `+ Mood` / `+ Energy`, time breakdown popover, Settings gear, Calendar overlay) from any route, and navigate to Today when tapping a day in the strip or the day title away from Today.
- Move every other screen's own header controls inside the top of the working-surface glass panel on large screens (`Projects` + years, `Spheres` + period switcher, `Menu` + Search without duplicate Settings gear, `Calendar` + `Week | Month` + `Today` + `Close`, and all `[data-sec-page]` screens via `SecondarySurface`).
- Adjust `--ls-sum-y` (landscape `20px`, low landscape `16px`) and `--ls-sum-slot-lift` (`-2px`) so `+ Mood` stays clear of the top viewport edge.

## Out of Scope

- Phone viewports (`< 744 px` wide or `< 600 px` tall) and Celestial Atlas (`[data-skin="atlas"]`), which remain untouched.
- Database schema changes, backup export/import format changes, and MCP agent access changes.
- Reordering or redesigning the sidebar project list or the working-surface bodies of individual routes.

## Impact

- **Specs updated:** `docs/design-spec.md` (§2.4), `docs/design-reference.md` ("Decisions after the approval", "Large screens" → "Header" and "Calendar on the surface"), `docs/design-system.md` (shell component map).
- **Database schema:** none.
- **Backup file (download and upload):** none.
- **Agent access over MCP:** none.

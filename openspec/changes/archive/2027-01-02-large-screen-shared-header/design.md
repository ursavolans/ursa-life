# Design: Persistent Today Header Across All Large-Screen Routes (#889)

## Context

On large screens (`>= 744 × 600 px` in Frosted Light), `LargeShell` is lazy-loaded as a sibling of `<main data-slot="app">` in `src/routes/_app.tsx`, so its DOM persists across route transitions without unmounting. Previously, `TodayHeader`, `DayStrip`, and `DaySummary` lived inside `Pulldown`'s `sky` slot in `src/routes/_app/index.tsx`, while every other route placed its own header in the `0 .. --ls-top` sky band.

## Decisions

1. **Host the shared Today header in `LargeShell` (`src/components/shell/large-header.tsx`):**
   - Rendered as a fixed top `<header data-slot="ls-head">` (`position: fixed; top: env(safe-area-inset-top); left: 0; right: 0; height: var(--ls-top); z-index: 7; pointer-events: none;` with `pointer-events: auto` on interactive children).
   - Sits outside `<main data-slot="app">` and outside every `overflow: scroll` / `overflow-y: clip` ancestor, avoiding Safari iPadOS fixed-element clipping (#875).
   - Phones and Celestial Atlas never load `LargeShell` / `LargeHeader`.
   - When `useLargeScreen()` is true, `Today` (`index.tsx`) omits its duplicate `head`, `SettingsSheet`, `DayPhoto`, and `Calendar`.

2. **Shared reactive day and Calendar state (`src/lib/selected-day.ts` + `useSelectedDay`):**
   - Holds `{ day: Day | null, nonce: number, calendarOpen: boolean }` via `useSyncExternalStore` (`null` means follow current `today()` so 04:00 Finland rollovers advance naturally).
   - `showToday()` resets the day to `null` and closes Calendar; `wantDay(day)` selects that day.
   - `TodayHeader` renders `<h1 data-slot="today-title">` when on Today (and Calendar is closed) and `<button type="button" data-slot="today-title">` away from Today so other screens keep a single `<h1>` while tapping the day title returns to Today.
   - Tapping a day in `DayStrip` updates the selected day, closes Calendar if open, and navigates to `/` when away from Today.
   - Hosting `Calendar` in `LargeHeader` lets it open from any route; syncing `calendarOpen` with `useCalendarSlide` in `Today` hands an open Calendar cleanly to phone mode when the window narrows on `/`. While Calendar is open on large screens, `html[data-cal-open]` hides `[data-slot="app"]` so glass panels never stack.

3. **In-panel screen headers on large screens:**
   - **Main screens (`Projects`, `Spheres`, `Menu`):** move their title and controls into `[data-slot="ls-panel-head"]` inside the working-surface panel (`Pulldown` `bar` for Projects and Spheres; top of `[data-slot="menu-sections"]` for Menu, omitting Menu's duplicate Settings gear).
   - **Secondary screens (`Project`, `Sphere`, `All habits`, `Goals`, `Notes`, `Ideas`, `Shopping`, `Subscriptions`, `Search`, `Agents`, `Friends`, `Data`):** wrap header + panel in `SecondarySurface` (`src/components/shell/secondary-sky.tsx`). On phones (`!large`), DOM is unchanged; on large screens, `[data-slot="sec-head"]` renders as the first flex child of `[data-slot="sec-panel"]` above `[data-slot="sec-scroll"]`. On `All habits`, Back, `<h1>All habits</h1>`, grouping `Segmented`, and `+` share one row inside `[data-slot="sec-head"]`.
   - **Calendar:** renders `[data-slot="cal-panel-head"]` (`Calendar`, `Week | Month`, `Today`, `Close`) inside the top of `[data-slot="cal-col"] > [data-slot="sec-panel"]`, with Month (`cal-wd` + `cal-scroll` + `DayPreview`) or Week (`WeekOverview inPanel`) below it.
   - **SSR safety:** pre-hydration sibling sky headers on non-Today routes are hidden via `large-screen.css` so they never flash into the sky band before hydration.

4. **Top clearance for `+ Mood`:**
   - Raise `--ls-sum-y` in landscape from `16px` to `20px` (centering the `62px` photo in the `100px` sky band) while keeping `16px` in low landscape (`max-height: 711px`, `88px` top band), and use `--ls-sum-slot-lift: -2px` instead of `-4px` on `sum-slot:first-child`.

## Layering & Risks

- `z-index: 7` keeps `[data-slot="ls-head"]` above panels (`3`/`4`), dock (`5`), and Calendar (`6`), while staying below sheet scrims (`8`), sheets/windows (`9`), popovers/menus (`10`), and toasts (`11`).
- Phone layout (`!large`) and Celestial Atlas (`data-skin="atlas"`) are excluded from all large-screen rules and components.

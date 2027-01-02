## 1. Shared Day State & Persistent Header

- [x] 1.1 Add reactive selected-day and calendar-open store (`platform/src/lib/selected-day.ts`) with unit tests (`selected-day.test.ts`), wire `showToday()` / `wantDay()` in `lib/show-today.ts`, and add `useSelectedDay` hook.
- [x] 1.2 Add `onOpenToday` support to `TodayHeader` so the day title is `<h1>` on Today and a button returning to Today on other routes.
- [x] 1.3 Build `LargeHeader` (`platform/src/components/shell/large-header.tsx`) hosted inside `LargeShell` with `TodayHeader`, `DayStrip`, `DaySummary`, `SettingsSheet`, `DayPhoto`, and `Calendar`.
- [x] 1.4 Update `Today` (`platform/src/routes/_app/index.tsx`) to consume `useSelectedDay` and omit duplicate header/sheets/calendar on large screens while leaving phone and Celestial Atlas behavior untouched.

## 2. In-Panel Headers for All Other Screens

- [x] 2.1 Add `SecondarySurface` to `platform/src/components/shell/secondary-sky.tsx` and adopt it across all secondary screens (`project`, `sphere`, `habits`, `habit`, `goals`, `notes`, `ideas`, `shopping`, `subscriptions`, `search`, `agents`, `friends`, `data`).
- [x] 2.2 Move `Projects` (`h1` + `ProjectYears`), `Spheres` (`h1` + `SpherePeriod`), and `Menu` (`h1` + Search, hiding duplicate Settings gear) headers inside the top of their working-surface panels on large screens.
- [x] 2.3 Move `Calendar` header controls (`Calendar`, `Week | Month`, `Today`, `Close`) inside the top of `[data-slot="cal-col"] > [data-slot="sec-panel"]` on large screens and support `inPanel` in `WeekOverview`.
- [x] 2.4 Update `tokens.css` and `large-screen.css` with scoped `data-slot` rules, token-only spacing/colors, and landscape top-edge clearance for `+ Mood` (`--ls-sum-y`, `--ls-sum-slot-lift`).

## 3. Specifications & Verification

- [x] 3.1 Update `docs/design-spec.md` (§2.4), `docs/design-reference.md` ("Decisions after the approval", "Large screens"), and `docs/design-system.md` in place.
- [x] 3.2 Update `platform/e2e/large-screen.webkit.test.ts` and `platform/e2e/large-screen-calendar.webkit.test.ts` for the persistent Today header, in-panel route headers, cross-route interactions, and `+ Mood` top clearance.
- [x] 3.3 Run `bun run check` (`lint`, `format --check`, `typecheck`, `check:specs`, unit tests) and verify all checks pass.
- [x] 3.4 Run WebKit touch E2E (`large-screen*.webkit.test.ts`) and perform Visual acceptance checks (landscape, short landscape, portrait, and 390 px phone in both themes) before archiving.

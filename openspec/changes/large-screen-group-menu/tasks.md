# Tasks

Fixtures are fictitious. Screen tests run in WebKit with touch at 1180 × 820, 820 × 1180, 744 × 600, and 390 × 844.

## 1. Tab-bar grouping menu on large screens

- [x] 1.1 Update `DayTabs` (`platform/src/components/today/day-tabs.tsx`) to keep `role="group" aria-label="Show"` on `[data-slot="day-tab-group"]` and render an optional trailing `end` slot inside `[data-slot="day-tabs"]`
- [x] 1.2 Update `platform/src/routes/_app/index.tsx` to render `<GroupMenu>` in `DayTabs` on large screens whenever `mode === "timeline" || filter !== "notes"` and omit it from `TodayGroups` and `[data-slot="tl-menu"]`
- [x] 1.3 Update `platform/src/styles/main-screens.css` and `platform/src/styles/large-screen.css` to scope tab-button styles to `[data-slot="day-tab-group"]`, align `[data-slot="group-menu"]` to the right end of `[data-slot="day-tabs"]` with >= 44 px touch target, and scope the Timeline corner dissolve mask to `[data-slot="tl-menu"] + [data-slot="panel-scroll"]`

## 2. Documentation & tests

- [x] 2.1 Update `docs/design-spec.md` (§2.4) and `docs/design-reference.md` (Decisions after the approval, Today on the surface)
- [x] 2.2 Add WebKit E2E coverage in `platform/e2e/large-screen.webkit.test.ts` and `platform/e2e/large-screen-today.webkit.test.ts` verifying large-screen tab-bar placement, no duplication across `All`/`Tasks`/`Habits`/`Notes`/Timeline/empty states, narrowest 744 × 600 layout, and unchanged 390 px phone layout
- [ ] 2.3 Run WebKit E2E tests and visual acceptance in WebKit and Chromium (1180 × 820, 744 × 600, and 390 × 844) before archiving

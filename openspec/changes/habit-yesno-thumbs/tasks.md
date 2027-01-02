# Tasks

## 1. Icons, logic, and persistence

- [x] 1.1 Add delicate line-art `thumbsUp` and `thumbsDown` icons to `UI_ICONS` in `platform/src/components/icons/paths.ts` and validate SVG shape geometry in `platform/src/components/icons/icons.test.ts`
- [x] 1.2 Add `habitYesNoState` to `platform/src/lib/habits.ts` with unit tests in `platform/src/lib/habits.test.ts`
- [x] 1.3 Support clearing (`remove`) and reviving (`deletedAt: null`) `habitMarks` records in `platform/src/data/use-today-board.ts`, `platform/src/data/use-data.ts`, and `platform/src/server/records.ts`, with Postgres revive test in `platform/src/server/records.test.ts`

## 2. UI and styles

- [x] 2.1 Update `HabitDayRow` in `platform/src/components/today/habit-day-row.tsx`, `TodayGroups`/`DayHabits` in `platform/src/components/today/today-groups.tsx`, `Today` route in `platform/src/routes/_app/index.tsx`, and `NOT_A_HANDLE` in `platform/src/components/today/use-task-drag.ts`
- [x] 2.2 Style `[data-slot="habit-thumbs"]` in `platform/src/styles/rows.css` and offline dimming in `platform/src/styles/settings-pages.css` using design-system tokens only for both Frosted Light and Celestial Atlas

## 3. Documentation and tests

- [x] 3.1 Update `docs/design-spec.md` §6.1 and `docs/design-reference.md` (Decisions table and Today section)
- [x] 3.2 Update E2E tests in `platform/e2e/support/copy.ts`, `platform/e2e/habits.webkit.test.ts`, `platform/e2e/large-screen-today.webkit.test.ts`, and `platform/e2e/today-skin.webkit.test.ts`
- [x] 3.3 Run `bun run check` (`lint`, `format --check`, `typecheck`, `check:specs`, unit tests)
- [ ] 3.4 Run touch-mode E2E (`habits.webkit.test.ts`, `large-screen-today.webkit.test.ts`, `today-skin.webkit.test.ts`, `today-timeline.webkit.test.ts`) and verify 390 px and 1180 × 820 screenshots in Frosted Light and Celestial Atlas before archiving

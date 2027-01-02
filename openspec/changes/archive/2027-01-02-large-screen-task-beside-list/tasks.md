# Tasks

Fixtures are fictitious. Screen tests run in WebKit with touch at 1180 × 820, 820 × 1180 and 390 × 844.

## 1. Inline task editor and selection logic

- [x] 1.1 Make `FormHead` and `ScopeChoice` dialog-aware (`InDialog` context) so shared task forms render inline without a Radix Dialog, and give `TimeSpent` a unique `useId()` control id
- [x] 1.2 Add `inline` mode to `TaskSheetForm` (dirty-gated `Save` and `Cancel`, draft preservation across task switches, inline reset after save, split-series selection via `onSaved`)
- [x] 1.3 Add `shownTask` to `lib/large-screen.ts` and unit tests in `lib/large-screen.test.ts`

## 2. Large-screen Tasks two-column layout

- [x] 2.1 Create `components/today/task-side.tsx` (`TaskPair` / `TaskSide` with `TurnInto` support)
- [x] 2.2 Wire `TaskRow` (`chosen` / `aria-current="true"`), `TodayGroups`, and Today route (`index.tsx`) for large-screen `Tasks` tab outside Timeline while keeping `All` and phone unchanged
- [x] 2.3 Add scoped `task-pair` and `task-side` styles in `styles/large-screen.css` using tokens only, and scope `day-cols` part-column rules to `All`

## 3. Tests and documentation

- [x] 3.1 Update `e2e/large-screen-today.webkit.test.ts` and add `e2e/large-screen-tasks.webkit.test.ts` covering landscape, portrait, inline edit/cancel/save, draft retention, delete fallback, empty day, `All` sheet, and 390 px phone sheet
- [x] 3.2 Update `docs/design-spec.md` 2.4, `docs/design-reference.md`, and `AGENTS.md`
- [x] 3.3 Run WebKit E2E tests and visual acceptance checks at 1180 × 820, 820 × 1180 and 390 px before archiving

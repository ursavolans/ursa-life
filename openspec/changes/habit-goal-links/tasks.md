# Tasks

- [x] Add `habitIds` to `goals` schema and generate Drizzle migration
- [x] Update Zod schema in `collections.ts` and add validation tests
- [x] Add `goalHabits`, `goalsOfHabit`, `goalLinksText`, and `habitGoalChanges` in `lib/goals.ts` (+ unit tests)
- [x] Export and import `habitIds` on goals in snapshots with `[]` fallback (+ round-trip test)
- [x] Expose goal/habit links and `list_goals` / `add_goal` / `update_goal` over MCP (+ unit tests)
- [x] Add Habits picker in `GoalForm` and clickable habit links on `GoalsScreen`
- [x] Add Goals picker in `HabitForm` and `HabitGoals` cards on `HabitPage` and `HabitSide`
- [x] Update `docs/design-spec.md`, `docs/design-reference.md`, and `docs/tech-spec.md`
- [ ] Run WebKit E2E tests (`goals.webkit.test.ts`, `habits.webkit.test.ts`, `habit-page.webkit.test.ts`, `mcp.webkit.test.ts`)

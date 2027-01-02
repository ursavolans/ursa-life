# Design

## Context

On a large screen (`useLargeScreen()`, `styles/large-screen.css`), Today's `Habits` tab pairs the list with `HabitSide` inside `HabitPair` (#878), using a 1 : 1 two-column grid separated by a vertical hairline (`--ls-rule`) and highlighting the chosen row with `aria-current="true"`. Today's `Tasks` tab previously gave tasks the full surface width and opened `TaskSheet` as a modal bottom sheet on tap.

## Goals / Non-Goals

**Goals:** reuse `TaskSheetForm` inline in the right column with zero duplication of task-editing logic, drafts, repeat settings, series-scope prompts, or `TurnInto`; keep `All` tab and phone layout unchanged; handle empty days, deletion, and series splits cleanly.

**Non-Goals:** new persisted preferences or database fields; inline editing inside Timeline, `All`, Projects, or Inbox; Celestial Atlas large-screen layout.

## Decisions

- **Dialog-aware shared form primitives.** `sheet.tsx` provides an internal `InDialog` context (set by `SheetFrame` and `WindowFrame`). `FormHead` and `ScopeChoice` use `Dialog.Title` / `Dialog.Close` only inside a dialog and render plain semantic headings/buttons when inline. `FormHead` also accepts `cancel={null}` to hide `Cancel` when there are no unsaved edits.
- **Inline mode on `TaskSheetForm`.** Passing `inline` reuses all task fields, drafts (`drafts.ts`), repeat picker, scope choice, and `useTaskSheetActions`. When clean (`!dirty`), `Cancel` is hidden and `Save` is disabled; editing enables `Save` and reveals `Cancel` (which discards unsaved edits without unmounting). Saving resets local changes after `refreshBoard()` and notifies `onSaved(savedId)` so split recurring tasks stay selected. Switching rows unmounts the previous `TaskSide` while preserving its draft in `drafts.ts`.
- **Symmetric `TaskPair` / `TaskSide` wrapper.** `components/today/task-side.tsx` mirrors `HabitPair` / `HabitSide` in `habit-view.tsx`: renders `<div data-slot="task-pair">` with the task list (plus `DoneFold` in Parts of the day and `From Inbox ›`) on the left and sticky `<section data-slot="task-side" data-id={taskId}>` on the right, including `TurnInto` support. When no tasks exist for the day, `TaskPair` renders the empty list at full width.
- **Selection state in history entry.** `Today` stores `chosenTask` via `useKeptState<string | null>("task", null)` (exact parallel to `chosenHabit`). `shownTask` in `lib/large-screen.ts` keeps a valid selection and otherwise picks the first open task in display order (or the first task if all are done).
- **Layout scoping.** In `large-screen.css`, the 104 px left part-name column and current-part card fill stay scoped to `[data-slot="day-cols"]` (`All` tab), while `[data-slot="task-pair"]` uses vertical part headings like `habit-pair` so task rows use the full width of the left column and `aria-current="true"` highlights only the selected row. In `Now and Later`, `Tasks` stacks `Now` above `Later` inside the left column (matching `Habits`).

## Risks / Trade-offs

- [Tall inline editor when month picker or all spheres expand] -> `task-side` keeps `overflow: visible` on `sheet-body` and scrolls naturally with `panel-scroll`, matching `habit-side` and avoiding nested-scroll issues on iPad Safari.
- [Turning a task into another kind or deleting/moving it inline] -> once the task leaves `tasksForDay`, `shownTask` immediately selects the next remaining task (or collapses to the empty state if none remain).

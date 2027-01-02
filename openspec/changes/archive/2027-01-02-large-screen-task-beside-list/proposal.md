# Proposal

## Why

On a large screen Today's `Tasks` tab spreads a single list of tasks across the whole working surface, while tapping a task opens a narrow modal sheet over it. Following the two-column pattern already approved for Today's `Habits` tab (#878), the owner decided on 2 January 2027 to split Today's `Tasks` tab into two columns: the task list on the left and the selected task's full editor body inline on the right beside a vertical hairline, with no modal sheet over the surface. Issue: #895.

## What Changes

- **`Tasks` of Today, large screen (outside Timeline):** the tasks of the day stand on the left with the chosen task highlighted (`aria-current="true"`), and the chosen task's full editor stands inline on the right behind the vertical hairline without a modal sheet, grab handle or backdrop.
- **Selection and defaults:** the first open task (or the first task if all are done) is chosen when `Tasks` opens. Tapping another task updates the inline editor in place, keeping unsaved drafts per task; deleting or moving a task falls back to the next remaining task. On a day without tasks the empty state spans the full width with no editor column.
- **`All` of Today and phone layout:** tapping a task under `All` still opens the task sheet so habits and day notes remain visible; the phone layout (`< 744 px` or `< 600 px` height) is unchanged.

Implements `docs/design-spec.md` 2.4 and `docs/design-reference.md`, Large screens (Today on the surface, Tasks beside the list).

**Out of scope:** Celestial Atlas on a large screen; Timeline mode, which keeps its chronological thread; project screen task sheets and Inbox sheets; new data or preferences.

## Capabilities

### Modified Capabilities

- `large-screen`: Today's `Tasks` tab pairs the task list with the inline task editor beside it instead of giving tasks the full width.

## Impact

- **Documents:** `docs/design-reference.md` (Decisions after the approval, Large screens: Today on the surface, Tasks beside the list), `docs/design-spec.md` (2.4), and the code map of `AGENTS.md`.
- **Code:** shared dialog context for `FormHead` and `ScopeChoice` so task forms render cleanly outside a Radix Dialog; inline mode on `TaskSheetForm` and `useTaskSheetActions`; new `components/today/task-side.tsx` (`TaskPair` / `TaskSide`); `shownTask` in `lib/large-screen.ts`; `TaskRow`, `TodayGroups`, Today route, and `styles/large-screen.css`.
- **Database schema, backup file, agent access over MCP:** not touched.

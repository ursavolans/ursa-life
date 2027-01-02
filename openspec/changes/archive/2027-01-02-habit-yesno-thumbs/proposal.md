# Yes/no habits on Today: left icon and right thumbs-up / thumbs-down

## Why

Yes/no habits on Today previously placed a checkbox square on the left and repeated a smaller habit icon before the week dots, while count and time habits placed the habit icon on the left and their marking control on the right. On 2 January 2027 the owner decided to unify the left slot with the habit icon and move yes/no marking to the right as a thumbs-up / thumbs-down pair so a day can be marked done, marked explicitly not done, or cleared directly from the row. Issue #906.

## What Changes

- In `HabitDayRow` (on Today and in the habit form preview), yes/no habits show the habit icon in the left slot and omit the duplicate icon before the seven week dots (`docs/design-spec.md` 6.1, `docs/design-reference.md` Today).
- On the right side of the row, yes/no habits show a thumbs-up / thumbs-down pair of icon buttons (`thumbsUp` and `thumbsDown` in `UI_ICONS`):
  - Tapping thumbs-up marks the day as done (`value >= goal`), or clears the mark if already done.
  - Tapping thumbs-down marks the day as explicitly not done (`value: 0` live mark), or clears the mark if already not done.
- Clearing a mark removes the `habitMarks` record (`deletedAt` set), and re-marking the same habit and day revives the record (`deletedAt: null`) cleanly in both client optimistic state and server persistence.

## Out of scope

- Project and sphere habit rows (`HabitWeekRow`) and Today Timeline compact rows (`TodayTimeline` keeps its round check mark for quick completion/clearing).
- The Habit page calendar and `HabitDaySheet` (`Done` / `Not done` buttons).
- Count and time habit controls.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `habits`: yes/no habit rows on Today display the habit icon on the left and a thumbs-up / thumbs-down marking control on the right (`done`, `not done`, and unmarked).

## Impact

- **Documents:** `docs/design-spec.md` 6.1, `docs/design-reference.md` Today (and Decisions table).
- **Database schema, backup file (download and upload), agent access over MCP:** not touched.

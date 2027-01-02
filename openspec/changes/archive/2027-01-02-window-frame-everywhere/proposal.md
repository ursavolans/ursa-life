# Eliminate sheet-over-sheet overlays

## Why

Opening compact pickers, confirmations, short-text editors, and modal forms as bottom sheets over an existing glass panel or another sheet creates a sheet-over-sheet appearance. On 2 January 2027 the owner decided to move all remaining compact, short-text, and nested overlays into the small centered window (`WindowFrame`) across both phones and large screens, and to present remaining tall modal forms (`SheetFrame`) on large screens as centered floating windows without grab handles or bottom-edge anchoring (#900).

## What Changes

- Convert all remaining compact, short-text, and nested overlays to `WindowFrame` / `Window` without a grab handle across phone and large screens: `ConfirmHost`, `DayStateSheet`, `DayLogSheet` (day note editor alongside `IdeaWindow`), `ProjectNoteSheet`, `LinkSheet`, `StageSheet`, `HabitDaySheet`, `Timers` switcher, Compact Stars `Reflection`, and `ShoppingPasteSheet`.
- On large screens (Frosted Light), present `SphereMenu` and all remaining tall `SheetFrame` forms (`SettingsSheet`, `TaskSheet`, `HabitSheet`, `ProjectEdit`, `ProjectRolloverSheet`, `SphereForm`, `GoalSheet`, `ShoppingItemSheet`, `SubscriptionSheet`, `DataSheets`, `AgentsScreen`, `FriendsScreen`, and Menu `InboxSheet`) as centered floating dialogs rounded on all four corners, centered above the keyboard, with no grab handle and no bottom-edge pull-to-dismiss gesture.
- Cap `SettingsSheet` height on large screens inside `var(--window-max-h)`.
- Keep all tall `SheetFrame` forms on phones (`390 px` / `!large`) unchanged as bottom sheets with grab handles and swipe-to-dismiss.

## Out of scope

- Today's `FromInbox` / `index.tsx` Inbox wiring (excluded because #891 makes it inline on iPad).
- `QuickAddSheet` (already converted in #893).
- Database schema, backup files, and MCP agent access.

## Impact

- docs/design-reference.md (Decisions after the approval, Large screens, Menu of a sphere, Project links, Project note, Stages, Bottom sheet and controls, Floating timer, Shopping, Note editor, Habit page, Settings); docs/design-spec.md (§2.4, §3.4, §3.5, §4.2); docs/design-system.md (Components)
- Does not touch the database schema, the backup file (download and upload), or agent access over MCP.

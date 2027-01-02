# Design

## Context

`HabitDayRow` (`platform/src/components/today/habit-day-row.tsx`) renders habits on Today (both phone and large screen, including `DayHabits` and `TodayGroups`) and in the `"In Today"` preview of `HabitSheet`. Previously, `kind === "yesno"` rendered `<HabitSquare>` on the left, a duplicate `icon(17)` before `<WeekDots>`, and nothing on the right. Meanwhile, `habitMarks` stores `"done"` (`value: goal`), explicitly `"not done"` (`value: 0`), and `"unmarked"` (no live `habitMarks` row).

## Goals / Non-Goals

**Goals:**
- Align yes/no habit rows with count and time habit rows: habit icon (`size 22`) on the left, week dots directly under the title without a duplicate icon, and the marking control on the right.
- Provide two `44 × 44` touch-target icon buttons (`thumbsUp`, `thumbsDown`) inside `[data-slot="habit-thumbs"]` using design-system tokens only, clear in both Frosted Light and Celestial Atlas.
- Support 3-state toggling (`done` ↔ `none` via thumbs-up, `skip` ↔ `none` via thumbs-down, and direct switching between `done` and `skip`) with reliable revive when a cleared `habitMarks` record is saved again.

**Non-Goals:**
- Changing `HabitWeekRow` on project/sphere screens or `TodayTimeline` thread rows.
- Adding new schema columns or changing backup/MCP formats.

## Decisions

- **Line-art UI icons (`paths.ts`):** add `thumbsUp` and `thumbsDown` to `UI_ICONS` on the standard `24 × 24` viewBox with delicate stroke paths matching the rest of `UI_ICONS`, rendered at `size 17`, `stroke 1.55`.
- **Three-state helper (`habitYesNoState` in `src/lib/habits.ts`):** derives `"done"` (`mark.value >= goal`), `"skip"` (`mark && mark.value < goal`), or `"none"` (`!mark`, ignoring `deletedAt` rows).
- **Clear via soft-delete + revive (`use-today-board.ts`, `use-data.ts`, `server/records.ts`):** clearing an active mark calls `habitMarks.remove(id)` (consistent with `HabitDaySheet`'s `!mark` check), while `fullRow` in `use-data.ts` and `revive` in `server/records.ts` reset `deletedAt: null` when the deterministic `${habitId}_${day}` mark is saved again.
- **Native 44 px hit targets (`rows.css`):** `[data-slot="habit-thumbs"]` uses a `var(--step-h)` pill track (`var(--seg-track)` / `var(--seg-edge)`) while each `<button>` is `var(--btn-l) × var(--btn-l)` (`44 × 44` px) centered vertically, containing a `var(--btn-m) × var(--step-btn)` visual pill (`<i>`) so buttons never overlap and always meet the 44 px touch target. Active thumbs-up uses `var(--hc)` / `var(--habit-on)`; active thumbs-down uses `var(--seg-on)` / `var(--warn)`; inactive uses `var(--ink3)`.

## Risks / Trade-offs

- [Re-marking a cleared mark on the same day] → Fixed in both `fullRow` (client optimistic cache) and `saveRecord` `revive` (server upsert) by clearing `deletedAt: null`.
- [Tight width in `day-habits` on 744 px iPad portrait] → `[data-slot="habit-thumbs"]` is narrower than `[data-slot="habit-step"]` (`92–94 px` vs `~116 px`), preserving title and week-dot space.

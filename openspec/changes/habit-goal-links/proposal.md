# Link habits to goals

## Why

Goals of a year (#804) could only link projects, even though recurring habits often support a goal alongside or instead of projects. On 2 January 2027 the owner decided to add linking between habits and goals across the full stack, mirroring project-goal links (#904).

## What Changes

- `goals.habit_ids` stores linked habit IDs without foreign keys; readers skip deleted habits so `Undo` restores the link.
- The Goal sheet links and unlinks active habits and navigates to each linked habit; the Goals screen shows linked habit counts alongside projects and displays clickable habit links on each goal row.
- The Habit form picks open goals and updates affected goals' `habitIds` on save; the Habit page (and large-screen side detail) displays linked goal cards above the year heatmap.
- Backup JSON export/import carries `habitIds` with `[]` fallback for older files.
- MCP agent access reads goals with linked habits/projects (and shows linked goals on `get_day` habits and `get_project`) and creates/updates goals with `habitIds`.

## Out of scope

- Deleting goals over MCP or adding goals to Search.
- Showing goal links in Today habit rows or All habits list rows.

## Impact

- `docs/design-spec.md` 4.1 and 6.1; `docs/design-reference.md` Goal sheet, Habit form, Habit page; `docs/tech-spec.md` 3.2, 6.2 and 6.3
- Database: `habit_ids` column on `goals` with Drizzle migration. Backup file: `habitIds` field on goals, defaulting to `[]` on older files. MCP: `list_goals`, `add_goal`, `update_goal` and goal summaries on `get_day` habits and `get_project`.

# Design

- **`habit_ids` list on `goals`:** Mirrors `project_ids` as `text[] NOT NULL DEFAULT '{}'`, without a join table or foreign keys. Readers skip deleted habits so `Undo` of a deleted habit restores its goal link automatically.
- **Bidirectional editing:** `GoalForm` edits `habitIds` directly on the goal; `HabitForm` computes minimal `habitGoalChanges` across live goals on save, adding or removing only the habit's own ID while preserving all other IDs (including deleted habits).
- **Shared goal cards:** `HabitGoals` shares the same `GoalCards` component and `GoalSheet` opener as `ProjectGoals`, placed above the year heatmap on both phone (`HabitPage`) and large-screen side detail (`HabitSide`).
- **MCP access:** `list_goals`, `add_goal`, and `update_goal` expose and mutate goals (without permanent deletion) and validate referenced `habitIds`, `projectIds`, and `sphereIds` against live owner records.

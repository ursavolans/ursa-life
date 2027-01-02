// The goals a project leads to or a habit supports (#804, #904). Nothing without a goal:
// neither needs one. Look: styles/goals.css.
import { useState } from "react";
import type { GoalTarget } from "~/components/goals/goal-form";
import { GoalSheet } from "~/components/goals/goal-sheet";
import { Icon } from "~/components/icons/icon";
import type { Row } from "~/data/collections";
import { useCollection } from "~/data/use-data";
import { goalOutcome, goalsOfHabit, goalsOfProject, goalYear } from "~/lib/goals";

function GoalCards({ goals }: { goals: Row<"goals">[] }) {
  const projects = useCollection("projects").data ?? [];
  const habits = useCollection("habits").data ?? [];
  const spheres = useCollection("spheres").data ?? [];
  const [target, setTarget] = useState<GoalTarget | null>(null);
  return (
    <>
      {goals.length ? (
        <div data-slot="pj-goals">
          {goals.map((goal) => (
            <button
              key={goal.id}
              type="button"
              aria-label={`Goal: ${goal.title}`}
              onClick={() => setTarget({ mode: "edit", id: goal.id })}
            >
              <Icon name="flag" size={17} stroke={1.6} />
              <span>
                <b>{goal.title}</b>
                <small>
                  {["Goal", goalYear(goal), goalOutcome(goal)].filter(Boolean).join(" · ")}
                </small>
              </span>
              <i aria-hidden="true">›</i>
            </button>
          ))}
        </div>
      ) : null}
      <GoalSheet
        target={target}
        onClose={() => setTarget(null)}
        projects={projects}
        habits={habits}
        spheres={spheres}
      />
    </>
  );
}

export function ProjectGoals({ projectId }: { projectId: string }) {
  const goals = goalsOfProject(useCollection("goals").data ?? [], projectId);
  return <GoalCards goals={goals} />;
}

export function HabitGoals({ habitId }: { habitId: string }) {
  const goals = goalsOfHabit(useCollection("goals").data ?? [], habitId);
  return <GoalCards goals={goals} />;
}

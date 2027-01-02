// Selected task beside the list on Today's Tasks tab on a large screen (#895).
// Renders the same task form inline without a sheet frame, and supports turning the task
// into another kind in place. Target: docs/design-reference.md, "Large screens".
// Look: styles/large-screen.css over styles/sheets.css.
import { type ReactNode, useState } from "react";
import { IdeaForm } from "~/components/ideas/idea-form";
import { DayLogForm } from "~/components/today/day-logs";
import { HabitForm, type HabitFormState } from "~/components/today/habit-sheet";
import { TaskSheetForm } from "~/components/today/task-sheet";
import type { TurnProps, TurnSource } from "~/components/today/turn-into";
import { useCollection } from "~/data/use-data";
import { type Day, today } from "~/lib/dates";
import type { EntryKind, EntrySeed } from "~/lib/turn-into";

type Turned = {
  n: number;
  kind: EntryKind;
  seed: EntrySeed;
  source: TurnSource;
};

/** The chosen task beside Today's task list, on a large screen (#895). */
function TaskSide({
  taskId,
  day,
  onSelect,
}: {
  taskId: string;
  day: Day;
  onSelect?: (id: string) => void;
}) {
  const tasksQ = useCollection("tasks");
  const found = (tasksQ.data ?? []).find((t) => t.id === taskId && !t.deletedAt);
  const [known, setKnown] = useState(found);
  if (found && found !== known) setKnown(found);
  const task = found ?? (known?.id === taskId ? known : undefined);

  const [turned, setTurned] = useState<Turned | null>(null);
  const [kept, setKept] = useState<HabitFormState | undefined>(undefined);
  const [turnNonce, setTurnNonce] = useState(0);

  if (!task) return null;

  const onTurn: TurnProps["onTurn"] = (kind, seed, source) => {
    if (!source) return;
    const next = turnNonce + 1;
    setTurnNonce(next);
    if (kind === source.kind) {
      setKept(source.kept);
      setTurned(null);
    } else {
      setKept(undefined);
      setTurned({ n: next, kind, seed, source });
    }
  };

  const resetTurn = () => {
    setKept(undefined);
    setTurned(null);
  };

  const turn: TurnProps = {
    source: turned?.source,
    seed: turned?.seed,
    kept,
    onTurn,
  };

  const now = today();
  const content = () => {
    if (!turned) {
      return (
        <TaskSheetForm
          key={`task:${turnNonce}`}
          target={{ mode: "edit", taskId, day }}
          inline
          turn={turn}
          onSaved={(savedId) => {
            if (savedId && savedId !== taskId) onSelect?.(savedId);
          }}
          onClose={resetTurn}
        />
      );
    }
    if (turned.kind === "habit") {
      return (
        <HabitForm
          key={turned.n}
          target={{ mode: "new", day: now }}
          turn={turn}
          onClose={resetTurn}
        />
      );
    }
    if (turned.kind === "idea") {
      return <IdeaForm key={turned.n} target={{ mode: "new" }} turn={turn} onClose={resetTurn} />;
    }
    return (
      <DayLogForm
        key={turned.n}
        target={{ mode: "new", day: now }}
        turn={turn}
        onClose={resetTurn}
      />
    );
  };

  return (
    <section data-slot="task-side" data-id={taskId} aria-label={task.title.trim() || "Untitled"}>
      {content()}
    </section>
  );
}

/** Keep the list at full width when there is no selection. */
export function TaskPair({
  id,
  day,
  onSelect,
  children,
}: {
  id: string | null;
  day: Day;
  onSelect?: (id: string) => void;
  children: ReactNode;
}) {
  if (!id) return <>{children}</>;
  return (
    <div data-slot="task-pair">
      <div>{children}</div>
      <TaskSide key={`${day}:${id}`} taskId={id} day={day} onSelect={onSelect} />
    </div>
  );
}

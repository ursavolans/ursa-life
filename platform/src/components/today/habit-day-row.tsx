// Row of a habit in the list of a day (docs/design-reference.md, Today): habit icon on the left,
// thumbs-up / thumbs-down for yes/no, "− 3/6 +" for a count, "12 / 20 min" with the timer for time,
// and seven dots of the week.
import type { ReactNode } from "react";
import { Icon, PickIcon } from "~/components/icons/icon";
import { RowTimerButton, useTimedMinutes } from "~/components/shell/timer";
import { popOnce } from "~/components/today/task-row";
import { WeekDots } from "~/components/today/week-dots";
import { type Day, today } from "~/lib/dates";
import { fmtNum } from "~/lib/format";
import {
  habitAmount,
  habitDone,
  type HabitMarkRecord,
  habitValue,
  habitYesNoState,
} from "~/lib/habits";
import { type BoardHabit, habitRecord } from "~/lib/today-board";
import { cn } from "~/lib/utils";

export function HabitDayRow({
  habit,
  chosen,
  day,
  marks,
  end,
  onOpen,
  onTap,
  onStep,
  onOpenMark,
}: {
  habit: BoardHabit;
  chosen?: boolean;
  day: Day;
  marks: ReadonlyMap<string, HabitMarkRecord>;
  /** Stands at the right edge in place of the timer button */
  end?: ReactNode;
  onOpen: () => void;
  /** Yes/no: mark done, mark not done, or clear the active mark */
  onTap: (choice?: "done" | "skip") => void;
  /** Count: one unit less or more */
  onStep: (delta: 1 | -1) => void;
  /** The exact amount */
  onOpenMark: () => void;
}) {
  const kind = habit.habitKind;
  const limit = habit.dir === "quit";
  const record = habitRecord(habit);
  const met = habitDone(record, day, marks);
  const yesno = kind === "yesno" ? habitYesNoState(record, day, marks) : "none";
  const isToday = day === today();
  const timed = useTimedMinutes("habit", habit.id);
  const live = isToday ? timed : null;
  const title = habit.title.trim() || "Untitled";
  const value = habitValue(marks, habit.id, day);
  const amount = habitAmount(record, day, marks);
  const icon = (size: number) =>
    habit.icon ? (
      <PickIcon name={habit.icon} size={size} stroke={1.55} />
    ) : (
      <Icon name="repeat" size={size} stroke={1.55} />
    );

  return (
    <div
      data-slot="twrap"
      data-habit={kind}
      aria-current={chosen ? "true" : undefined}
      data-id={habit.id}
      className={cn(met && "met")}
      style={{ ["--hc" as string]: habit.color }}
    >
      <span data-slot="habit-ic" aria-hidden="true">
        {icon(22)}
      </span>
      <div data-slot="tbody" onClick={onOpen}>
        <button type="button" data-slot="tt">
          <span>{title}</span>
        </button>
        <span data-slot="habit-week">
          <WeekDots habit={record} day={day} marks={marks} />
        </span>
      </div>
      {kind === "yesno" ? (
        <span data-slot="habit-thumbs" role="group" aria-label={`Mark “${title}”`}>
          <button
            type="button"
            data-thumb="up"
            aria-label={yesno === "done" ? "Clear mark" : "Mark done"}
            aria-pressed={yesno === "done"}
            onClick={(e) => {
              if (yesno !== "done") popOnce(e.currentTarget);
              onTap("done");
            }}
          >
            <i aria-hidden="true">
              <Icon name="thumbsUp" size={17} stroke={1.55} />
            </i>
          </button>
          <button
            type="button"
            data-thumb="down"
            aria-label={yesno === "skip" ? "Clear not done" : "Mark not done"}
            aria-pressed={yesno === "skip"}
            onClick={() => onTap("skip")}
          >
            <i aria-hidden="true">
              <Icon name="thumbsDown" size={17} stroke={1.55} />
            </i>
          </button>
        </span>
      ) : null}
      {kind === "count" ? (
        <span data-slot="habit-step" role="group" aria-label={`Progress of “${title}”`}>
          <button
            type="button"
            aria-label="One less"
            disabled={value <= 0}
            onClick={() => onStep(-1)}
          >
            <Icon name="minus" size={17} stroke={1.6} />
          </button>
          <HabitValue text={amount} onOpen={onOpenMark} />
          <button type="button" aria-label="One more" onClick={() => onStep(1)}>
            <Icon name="plus" size={17} stroke={1.6} />
          </button>
        </span>
      ) : null}
      {kind === "time" ? (
        <HabitValue
          text={
            live === null ? `${amount} min` : `${fmtNum(value + live)} / ${fmtNum(habit.goal || 0)}`
          }
          onOpen={onOpenMark}
        />
      ) : null}
      {kind === "time" && isToday && (live !== null || (!met && end === undefined)) ? (
        <RowTimerButton
          item={{
            kind: "habit",
            id: habit.id,
            title,
            color: habit.color,
            day,
            // A limit has nothing to reach, so the timer counts without an end
            leftMin: limit ? undefined : Math.max(0, habit.goal - value),
          }}
        />
      ) : (
        end
      )}
    </div>
  );
}

/** Progress of the day; a tap opens the exact amount. */
function HabitValue({ text, onOpen }: { text: string; onOpen: () => void }) {
  return (
    <button
      type="button"
      data-slot="habit-value"
      aria-label={`${text}, enter the exact amount`}
      onClick={onOpen}
    >
      {text}
    </button>
  );
}

export function HabitSquare({
  on,
  off,
  onTap,
}: {
  on: boolean;
  /** Not planned for the day */
  off?: boolean;
  onTap: () => void;
}) {
  return (
    <button
      type="button"
      data-slot="habit-box"
      aria-label={on ? "Clear mark" : "Mark done"}
      aria-pressed={on}
      disabled={off}
      onClick={(e) => {
        if (!on) popOnce(e.currentTarget);
        onTap();
      }}
    >
      <i aria-hidden="true">{on ? <Icon name="check" size={13} stroke={2.4} /> : null}</i>
    </button>
  );
}

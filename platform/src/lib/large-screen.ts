// Large screen (#525): when it applies and what its list says. The layout is styles/large-screen.css, the
// parts are components/shell/large-shell.tsx. Behavior: docs/design-spec.md, 2.4.
import type { ProjectRow } from "~/data/collections";
import { clockTime, type Day, diffDays, today } from "./dates";
import { emptyDayText } from "./day-filter";
import {
  activeProjects,
  currentYear,
  liveProjects,
  projectDeadlineText,
  reorderWithin,
} from "./projects";
import { type DashTask, nextTask } from "./projects-dash";
import { partOfTime } from "./task-time";
import {
  type BoardProject,
  type BoardTask,
  cardDone,
  type PartKey,
  prepareGroups,
  tasksForDay,
} from "./today-board";

/** From 744 × 600 px; the same condition as in styles/large-screen.css */
export const LARGE_SCREEN = "(min-width: 46.5em) and (min-height: 37.5em)";

/** A window tall enough for a longer list of tasks */
export const TALL_SCREEN = "(orientation: portrait) and (min-height: 1000px)";

/** Open tasks a project shows before "Show N more", in an ordinary and in a tall window. */
export const OPEN_TASKS = 5;
export const OPEN_TASKS_TALL = 7;

const nameOf = (title: string) => title.trim() || "Untitled";

/** Second line of Today: "4 left · Water seedlings", in the order of the parts of the day; a day without
 *  tasks is not a finished one. */
export function todayCaption(
  tasks: readonly BoardTask[],
  projects: ReadonlyMap<string, BoardProject>,
  day: Day,
): string {
  const all = tasksForDay(tasks, projects, day);
  if (!all.length) return emptyDayText("tasks", day, day).text;
  const open = all.filter((t) => t.status !== "done");
  if (!open.length) return "All done";
  const next = prepareGroups("parts", open, day, [], projects).flatMap((g) => g.items)[0]!;
  return `${open.length} left · ${nameOf(next.title)}`;
}

/** The part of the day it is now; none on any day but today. */
export function currentPart(day: Day, now: number): PartKey | null {
  return today(now) === day ? partOfTime(clockTime(now)) : null;
}

/** A deadline at most this many days away stands in the place of the next step. */
const NEAR_DAYS = 7;

/** Line of a project: a near or passed deadline, "Next · Water seedlings", or what is missing for it. */
export function projectLine(
  project: Pick<ProjectRow, "id" | "nextTaskId" | "deadline" | "status">,
  tasks: readonly (DashTask & { title: string })[],
  day: Day,
): { text: string; late: boolean } {
  const deadline = projectDeadlineText(project, day);
  if (deadline && diffDays(day, project.deadline!) <= NEAR_DAYS)
    return { text: deadline.text, late: deadline.overdue };
  const next = nextTask(project, tasks);
  if (next) return { text: `Next · ${nameOf(next.title)}`, late: false };
  const open = tasks.some((t) => t.projectId === project.id && !t.deletedAt && t.status === "open");
  return { text: open ? "Choose the next step" : "Add a task", late: false };
}

/**
 * The task beside the list on Today's Tasks tab (#895): keeps the chosen task while the list has it,
 * otherwise picks the first open task, or the first task if all are done.
 */
export function shownTask(
  tasks: readonly Pick<BoardTask, "id" | "status" | "repeatDay" | "repeatDone">[],
  chosen: string | null | undefined,
): string | null {
  if (chosen && tasks.some((t) => t.id === chosen)) return chosen;
  return (tasks.find((t) => !cardDone(t)) ?? tasks[0])?.id ?? null;
}

/**
 * The page of a project: what is open and what was finished today. A finished next step stands among
 * the finished tasks, and nothing takes its place.
 */
export function openAndDone<T extends { status: string }>(
  next: T | null,
  rows: readonly T[],
): { next: T | null; open: T[]; done: T[] } {
  const finished = (task: T) => task.status === "done";
  return {
    next: next && !finished(next) ? next : null,
    open: rows.filter((task) => !finished(task)),
    done: [...(next && finished(next) ? [next] : []), ...rows.filter(finished)],
  };
}

export type CardGroup = "focus" | "rest";

export type CardSlot = { pos: number; size: number; center: number };

/**
 * Closest slot index along one axis (vertical in landscape, horizontal on the portrait shelf)
 * given the lifted card's original index, all slot bounds at drag start, and its content-space
 * displacement `delta = (pointer - pointer0) + (scroll - scroll0)`.
 */
export function cardSlotTarget(slots: readonly CardSlot[], from: number, delta: number): number {
  const origin = slots[from];
  if (!origin || slots.length < 2) return from;
  const center = origin.center + delta;
  let to = from;
  let best = Math.abs(center - origin.center);
  for (let i = 0; i < slots.length; i++) {
    const dist = Math.abs(center - slots[i]!.center);
    if (dist < best) {
      best = dist;
      to = i;
    }
  }
  return to;
}

/**
 * Pixel shift for sibling card `index` when card `from` hovers over slot `to`.
 * Returns 0 for the dragged card itself and for cards outside the `[from, to]` span.
 */
export function cardSlotShift(
  slots: readonly CardSlot[],
  from: number,
  to: number,
  index: number,
): number {
  if (index === from || from === to) return 0;
  let at = index;
  if (to > from && index > from && index <= to) at = index - 1;
  else if (to < from && index < from && index >= to) at = index + 1;
  if (at === index) return 0;
  const a = slots[index];
  const b = slots[at];
  return a && b ? b.pos - a.pos : 0;
}

/**
 * Reorders one group of active projects shown in the large-screen list (`focus` or `rest`) after a
 * long-press drag (#892). Each group stays within its own slots so Focus membership is never silently
 * altered, and projects outside the dragged group keep their places.
 */
export function reorderLargeCards(
  projects: ProjectRow[] | undefined,
  year: number,
  group: CardGroup,
  orderedIds: readonly string[],
  cy = currentYear(),
): { id: string; order: number }[] {
  const { inFocus, rest } = activeProjects(projects, year, cy);
  const current = (group === "focus" ? inFocus : rest).map((p) => p.id);
  const allowed = new Set(current);
  const unique = orderedIds.filter((id, i) => allowed.has(id) && orderedIds.indexOf(id) === i);
  const next = [...unique, ...current.filter((id) => !unique.includes(id))];
  if (next.length === current.length && next.every((id, i) => id === current[i])) return [];
  return reorderWithin(liveProjects(projects), next);
}

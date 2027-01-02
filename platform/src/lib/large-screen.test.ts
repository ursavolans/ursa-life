import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { ProjectRow } from "~/data/collections";
import {
  cardSlotShift,
  cardSlotTarget,
  currentPart,
  LARGE_SCREEN,
  openAndDone,
  projectLine,
  reorderLargeCards,
  shownTask,
  todayCaption,
} from "./large-screen";
import type { BoardProject, BoardTask } from "./today-board";

const DAY = "2026-12-30";
const task = (over: Partial<BoardTask> & Pick<BoardTask, "id">): BoardTask => ({
  title: over.id,
  note: "",
  date: DAY,
  dayPart: "any",
  status: "open",
  order: 0,
  projectId: null,
  deletedAt: null,
  createdAt: "2026-12-01T10:00:00Z",
  sphereIds: [],
  ...over,
});
const none: ReadonlyMap<string, BoardProject> = new Map();

test("the script and the styles agree on what a large screen is", () => {
  const css = readFileSync(join(import.meta.dir, "../styles/large-screen.css"), "utf8");
  expect(css).toContain(`@media ${LARGE_SCREEN} {`);
});

test("Today tells how many tasks are left and names the first of them by the parts of the day", () => {
  const tasks = [
    task({ id: "a", title: "Call a friend", dayPart: "evening", order: 1 }),
    task({ id: "b", title: "Water seedlings", dayPart: "morning", order: 5 }),
    task({ id: "c", title: "Pay the bill", dayPart: "morning", order: 1, status: "done" }),
    task({ id: "d", title: "Another day", date: "2026-12-31" }),
  ];
  expect(todayCaption(tasks, none, DAY)).toBe("2 left · Water seedlings");
});

test("a repeating task counts by the mark of the day", () => {
  const series = {
    repeat: { unit: "day", every: 1 },
    date: "2026-12-01",
  } satisfies Partial<BoardTask>;
  const open = task({ id: "a", title: "Stretch", ...series, repeatDone: ["2026-12-29"] });
  expect(todayCaption([open], none, DAY)).toBe("1 left · Stretch");
  expect(todayCaption([{ ...open, repeatDone: [DAY] }], none, DAY)).toBe("All done");
});

test("nothing left, and tasks of a frozen project", () => {
  expect(todayCaption([], none, DAY)).toBe("Nothing planned for this day.");
  const frozen = new Map([["p", { id: "p", title: "Later", status: "frozen", deletedAt: null }]]);
  expect(todayCaption([task({ id: "a", projectId: "p" })], frozen, DAY)).toBe(
    "Nothing planned for this day.",
  );
});

test("the current part of the day belongs to today, and the night to the evening before it", () => {
  // Finland is two hours ahead of UTC in winter
  const at = (iso: string) => currentPart(DAY, Date.parse(iso));
  expect(at("2026-12-30T01:59:00Z")).toBeNull();
  expect(at("2026-12-30T02:00:00Z")).toBe("morning");
  expect(at("2026-12-30T10:00:00Z")).toBe("day");
  expect(at("2026-12-30T16:00:00Z")).toBe("evening");
  expect(at("2026-12-31T01:59:00Z")).toBe("evening");
  expect(at("2026-12-31T12:00:00Z")).toBeNull();
});

const project = { id: "p", nextTaskId: null, deadline: null, status: "active" } as const;

test("a project names its next step or asks for what is missing", () => {
  const tasks = [
    task({ id: "a", title: "Water seedlings", projectId: "p" }),
    task({ id: "b", projectId: "p", status: "done" }),
  ];
  const line = (nextTaskId: string | null, rows = tasks) =>
    projectLine({ ...project, nextTaskId }, rows, DAY).text;
  expect(line("a")).toBe("Next · Water seedlings");
  expect(line("b")).toBe("Choose the next step");
  expect(line(null)).toBe("Choose the next step");
  // Finished, removed and other projects' tasks are not open tasks of this one
  const gone = task({ id: "c", projectId: "p", deletedAt: "2026-12-29T10:00:00Z" });
  expect(line(null, [tasks[1]!, gone, task({ id: "d", projectId: "q" })])).toBe("Add a task");
});

test("a deadline takes the place of the next step when it has passed or is a week away", () => {
  const tasks = [task({ id: "a", title: "Water seedlings", projectId: "p" })];
  const line = (deadline: string) =>
    projectLine({ ...project, nextTaskId: "a", deadline }, tasks, "2027-01-10");
  expect(line("2027-01-09")).toEqual({ text: "Was due 9 Jan", late: true });
  expect(line("2027-01-10")).toEqual({ text: "Due today", late: false });
  expect(line("2027-01-15")).toEqual({ text: "5 d left · 15 Jan", late: false });
  expect(line("2027-01-17")).toEqual({ text: "7 d left · 17 Jan", late: false });
  expect(line("2027-01-18")).toEqual({ text: "Next · Water seedlings", late: false });
  expect(line("2027-03-01")).toEqual({ text: "Next · Water seedlings", late: false });
});

test("a finished next step stands among the finished tasks, and nothing takes its place", () => {
  const rows = [
    task({ id: "a" }),
    task({ id: "b", status: "done" }),
    task({ id: "c" }),
    task({ id: "d", status: "done" }),
  ];
  const ids = (next: BoardTask | null) => {
    const found = openAndDone(next, rows);
    return [found.next?.id ?? null, found.open.map((t) => t.id), found.done.map((t) => t.id)];
  };
  expect(ids(task({ id: "n" }))).toEqual(["n", ["a", "c"], ["b", "d"]]);
  expect(ids(task({ id: "n", status: "done" }))).toEqual([null, ["a", "c"], ["n", "b", "d"]]);
  expect(ids(null)).toEqual([null, ["a", "c"], ["b", "d"]]);
});

test("shownTask keeps a valid selection, otherwise picks the first open task or first done task", () => {
  const doneFirst = [
    task({ id: "done-1", status: "done" }),
    task({ id: "open-1", status: "open" }),
    task({ id: "open-2", status: "open" }),
  ];
  expect(shownTask(doneFirst, null)).toBe("open-1");
  expect(shownTask(doneFirst, "missing")).toBe("open-1");
  expect(shownTask(doneFirst, "open-2")).toBe("open-2");
  expect(shownTask(doneFirst, "done-1")).toBe("done-1");

  const allDone = [task({ id: "done-1", status: "done" }), task({ id: "done-2", status: "done" })];
  expect(shownTask(allDone, null)).toBe("done-1");
  expect(shownTask([], "done-1")).toBeNull();

  const repeating = [
    task({ id: "rep-done", repeatDay: DAY, repeatDone: [DAY] }),
    task({ id: "rep-open", repeatDay: DAY, repeatDone: [] }),
  ];
  expect(shownTask(repeating, null)).toBe("rep-open");
});

test("cardSlotTarget and cardSlotShift find the closest slot and sibling offsets on either axis", () => {
  // Three 100 px cards separated by 8 px gap (vertical in landscape or horizontal on the shelf)
  const slots = [0, 108, 216].map((pos) => ({ pos, size: 100, center: pos + 50 }));
  expect(cardSlotTarget(slots, 0, 0)).toBe(0);
  expect(cardSlotTarget(slots, 0, 53)).toBe(0);
  expect(cardSlotTarget(slots, 0, 55)).toBe(1);
  expect(cardSlotTarget(slots, 0, 165)).toBe(2);
  expect(cardSlotTarget(slots, 2, -110)).toBe(1);
  expect(cardSlotTarget(slots, 2, -220)).toBe(0);
  // Single card never moves
  expect(cardSlotTarget([slots[0]!], 0, 200)).toBe(0);

  // Dragging 0 -> 2 shifts cards 1 and 2 back by one slot (-108 px)
  expect([0, 1, 2].map((i) => cardSlotShift(slots, 0, 2, i))).toEqual([0, -108, -108]);
  // Dragging 2 -> 0 shifts cards 0 and 1 forward by one slot (+108 px)
  expect([0, 1, 2].map((i) => cardSlotShift(slots, 2, 0, i))).toEqual([108, 108, 0]);
  // No-op drag shifts nothing
  expect([0, 1, 2].map((i) => cardSlotShift(slots, 1, 1, i))).toEqual([0, 0, 0]);
});

test("reorderLargeCards reorders within focus or rest without altering Focus or hidden projects", () => {
  const row = (id: string, order: number, over: Partial<ProjectRow> = {}) =>
    ({
      id,
      order,
      year: 2027,
      years: [2027],
      status: "active",
      starred: false,
      focusYears: [],
      deletedAt: null,
      ...over,
    }) as ProjectRow;
  const all = [
    row("r1", 1),
    row("f1", 2, { starred: true, focusYears: [2027] }),
    row("frozen", 3, { status: "frozen" }),
    row("r2", 4),
    row("f2", 5, { starred: true, focusYears: [2027] }),
    row("r3", 6),
    row("other-year", 7, { year: 2026, years: [2026] }),
  ];

  // Reordering focus swaps f1 and f2 in their own slots; rest, frozen and other-year stay untouched
  expect(reorderLargeCards(all, 2027, "focus", ["f2", "f1"], 2027)).toEqual([
    { id: "f2", order: 2 },
    { id: "f1", order: 5 },
  ]);

  // Reordering rest moves r3 ahead of r1 and r2; focus, frozen and other-year keep their slots
  expect(reorderLargeCards(all, 2027, "rest", ["r3", "r1", "r2"], 2027)).toEqual([
    { id: "r3", order: 1 },
    { id: "r1", order: 4 },
    { id: "r2", order: 6 },
  ]);

  // Unchanged order returns no patches
  expect(reorderLargeCards(all, 2027, "rest", ["r1", "r2", "r3"], 2027)).toEqual([]);

  // Stray ids from the other group or duplicates are ignored safely
  expect(reorderLargeCards(all, 2027, "focus", ["r1", "f2", "f2", "f1"], 2027)).toEqual([
    { id: "f2", order: 2 },
    { id: "f1", order: 5 },
  ]);

  // Tied zero orders normalize cleanly so the new order persists across reloads
  const tied = [row("a", 0), row("b", 0), row("c", 0)];
  expect(reorderLargeCards(tied, 2027, "rest", ["c", "a", "b"], 2027)).toEqual([
    { id: "c", order: 1 },
    { id: "a", order: 2 },
    { id: "b", order: 3 },
  ]);
});

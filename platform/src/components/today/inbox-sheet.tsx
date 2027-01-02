// Inbox (#195, #655, #891): a list for deciding, shown as a modal sheet on phones and from Menu, or
// expanded inline below "From Inbox" on Today on large screens. A row opens in place and is sent to
// today, finished or edited; the footer names the last action. What is listed: lib/inbox.ts.
// Look: styles/sheets.css, styles/large-screen.css.
import { useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { Icon } from "~/components/icons/icon";
import { Button } from "~/components/ui/button";
import { Sheet } from "~/components/ui/sheet";
import { useCollection, useRecords } from "~/data/use-data";
import { useTodayActions, useTodayBoard } from "~/data/use-today-board";
import { type Day, today } from "~/lib/dates";
import { dayMonth } from "~/lib/format";
import { hasLiveSphere, inboxDate, inboxGroups, inInboxSheet } from "~/lib/inbox";
import { showToday } from "~/lib/show-today";
import { todayPatch } from "~/lib/task-save";
import { type BoardTask, cardDone, listCard } from "~/lib/today-board";

/** A row opens, closes and leaves in this time */
const MOVE_MS = 180;
/** The last rows of a surface fade: inline Inbox scrolls to end this much above its edge */
const BELOW = 32;

/** The last action, named in the footer */
type Last = { kind: "today"; count: number } | { kind: "done"; undo: () => void };

/** Rows of Inbox: a repeating task stands for its current day until that day is marked. */
function useInboxItems(day: Day) {
  const board = useTodayBoard(day);
  const spheresQ = useCollection("spheres");
  const spheres = useMemo(
    () => new Map((spheresQ.data ?? []).map((s) => [s.id, { deletedAt: s.deletedAt }])),
    [spheresQ.data],
  );
  const items = useMemo(
    () =>
      board.tasks
        .filter((t) => inInboxSheet(t, spheres))
        .map((t) => listCard(t, day))
        .filter((t) => !cardDone(t)),
    [board.tasks, spheres, day],
  );
  return { tasks: board.tasks, items, spheres };
}

/** Shared state and actions for InboxSheet and InlineInbox. */
function useInboxState(day: Day, open: boolean) {
  const { tasks, items, spheres } = useInboxItems(day);
  const actions = useTodayActions(day);
  const rows = useCollection("tasks").data ?? [];
  const records = useRecords("tasks");
  const [row, setRow] = useState<string | null>(null);
  const [folded, setFolded] = useState(false);
  const [last, setLast] = useState<Last | null>(null);
  const closing = useLinger(row);
  // A task that has just left the list keeps its row while the list closes up
  const [gone, setGone] = useState<BoardTask | null>(null);
  useEffect(() => {
    if (!gone) return;
    const t = window.setTimeout(() => setGone(null), MOVE_MS);
    return () => window.clearTimeout(t);
  }, [gone]);

  // Every opening starts with closed rows and an empty footer
  const [wasOpen, setWasOpen] = useState(open);
  if (wasOpen !== open) {
    setWasOpen(open);
    if (open) {
      setRow(null);
      setFolded(false);
      setLast(null);
    }
  }

  const listed = gone && !items.some((t) => t.id === gone.id) ? [...items, gone] : items;
  const { added, earlier } = inboxGroups(listed, day);

  const toToday = (task: BoardTask) => {
    records.save(todayPatch(task, tasks, day));
    if (hasLiveSphere(task, spheres)) setGone(task);
    setRow(null);
    setLast((l) => ({ kind: "today", count: l?.kind === "today" ? l.count + 1 : 1 }));
  };
  const finish = (task: BoardTask) => {
    const was = rows.find((t) => t.id === task.id);
    actions.toggleDone(task);
    setGone(task);
    setRow(null);
    setLast({
      kind: "done",
      undo: () => {
        if (was) {
          const { id, status, doneAt, repeatDone } = was;
          records.save({ id, status, doneAt, repeatDone });
        }
        setGone(null);
        setLast(null);
      },
    });
  };

  return {
    listed,
    added,
    earlier,
    row,
    setRow,
    folded,
    setFolded,
    last,
    closing,
    gone,
    toToday,
    finish,
  };
}

function InboxList({
  day,
  state,
  onOpenTask,
}: {
  day: Day;
  state: ReturnType<typeof useInboxState>;
  onOpenTask: (task: BoardTask) => void;
}) {
  const { listed, added, earlier, row, setRow, folded, setFolded, closing, gone, toToday, finish } =
    state;

  const line = (task: BoardTask) => {
    const opened = row === task.id;
    const shown = opened || closing === task.id;
    const date = task.date as Day | null;
    return (
      <div
        key={task.id}
        data-slot="ib-row"
        data-id={task.id}
        data-open={opened ? "" : undefined}
        data-leaving={task === gone ? "" : undefined}
        inert={task === gone}
      >
        <div>
          <button
            type="button"
            data-slot="ib-title"
            aria-expanded={opened}
            onClick={() => setRow(opened ? null : task.id)}
          >
            <span>{task.title.trim() || "Untitled"}</span>
            {opened ? (
              <Icon name="chevronUp" size={16} stroke={1.55} />
            ) : date ? (
              <em>{inboxDate(date, day)}</em>
            ) : (
              <i aria-hidden="true">›</i>
            )}
          </button>
          {shown ? (
            <div data-slot="ib-acts" data-state={opened ? "open" : "closed"} inert={!opened}>
              <div>
                <Button
                  variant="ghost"
                  disabled={date === day || !!task.repeat}
                  onClick={() => toToday(task)}
                >
                  + Today
                </Button>
                <Button variant="ghost" onClick={() => finish(task)}>
                  ✓ Done
                </Button>
                <Button variant="ghost" onClick={() => onOpenTask(task)}>
                  Edit
                </Button>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    );
  };

  return (
    <>
      {added.length ? (
        <section aria-label="Added today">
          <button
            type="button"
            data-slot="ib-group"
            aria-expanded={!folded}
            onClick={() => setFolded((f) => !f)}
          >
            <span>Added {dayMonth(day)}</span>
            <span>{folded ? `Show ${added.length} ›` : "Hide"}</span>
          </button>
          {folded ? null : added.map(line)}
        </section>
      ) : null}
      {earlier.length ? (
        <section aria-label="Earlier">
          <h4 data-slot="ib-group">Earlier</h4>
          {earlier.map(line)}
        </section>
      ) : null}
      {listed.length ? null : (
        <div data-slot="ib-empty">
          <p>No open tasks</p>
          <small>What you save with + lands here.</small>
        </div>
      )}
    </>
  );
}

function InboxFoot({ last, onViewToday }: { last: Last | null; onViewToday?: () => void }) {
  return (
    <div data-slot="ib-foot">
      <p aria-live="polite">
        {last?.kind === "today" ? `${last.count} added to Today` : null}
        {last?.kind === "done" ? "Completed" : null}
      </p>
      {last?.kind === "done" ? (
        <button type="button" data-slot="ib-undo" onClick={last.undo}>
          Undo
        </button>
      ) : null}
      {onViewToday ? (
        <button type="button" data-slot="ib-view" onClick={onViewToday}>
          View Today →
        </button>
      ) : null}
    </div>
  );
}

/** The way into Inbox at the end of the day on phones (#706), while something waits there. */
export function FromInbox({ onOpen }: { onOpen: () => void }) {
  const { items } = useInboxItems(today());
  if (!items.length) return null;
  return (
    <button type="button" data-slot="from-inbox" onClick={onOpen}>
      <Icon name="tray" size={16} stroke={1.55} />
      From Inbox ›
    </button>
  );
}

/** Inline Inbox on Today for large screens (#891): expands directly below "From Inbox". */
export function InlineInbox({
  open,
  onOpenChange,
  onOpenTask,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onOpenTask: (task: BoardTask) => void;
}) {
  const day = today();
  const state = useInboxState(day, open);
  const bodyRef = useRef<HTMLDivElement>(null);
  const tapped = useRef(false);

  // Rows opened by a tap at the end of the surface would lie below its edge
  useEffect(() => {
    const el = bodyRef.current;
    const scroller = el?.closest<HTMLElement>(
      '[data-slot="sec-scroll"], [data-slot="panel-scroll"]',
    );
    if (!tapped.current || !el || !scroller) return;
    tapped.current = false;
    const head = el.previousElementSibling as HTMLElement | null;
    if (!head) return;
    const { top, bottom } = scroller.getBoundingClientRect();
    const below = el.getBoundingClientRect().bottom + BELOW - bottom;
    const room = head.getBoundingClientRect().top - top;
    if (below <= 0 || room <= 0) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    scroller.scrollBy({ top: Math.min(below, room), behavior: still ? "instant" : "smooth" });
  }, [open]);

  if (!open && !state.listed.length) return null;

  return (
    <div data-slot="inline-inbox" data-open={open ? "" : undefined}>
      <button
        type="button"
        data-slot="from-inbox"
        aria-expanded={open}
        onClick={() => {
          tapped.current = !open;
          onOpenChange(!open);
        }}
      >
        <Icon name="tray" size={16} stroke={1.55} />
        <span>From Inbox</span>
        <Icon name="chevronDown" size={12} stroke={1.6} />
      </button>
      {open ? (
        <div ref={bodyRef} data-slot="inline-inbox-body" role="region" aria-label="Inbox">
          <InboxList day={day} state={state} onOpenTask={onOpenTask} />
          {state.last ? <InboxFoot last={state.last} /> : null}
        </div>
      ) : null}
    </div>
  );
}

export function InboxSheet({
  open,
  onOpenChange,
  onOpenTask,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** "Edit": the task sheet goes over this one */
  onOpenTask: (task: BoardTask) => void;
}) {
  const day = today();
  const state = useInboxState(day, open);
  const navigate = useNavigate();

  return (
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
      title="Inbox"
      className="h-sheet-inbox max-h-sheet-inbox"
      bodyClassName="ib-list pt-0 pb-sp-8"
      foot={
        <InboxFoot
          last={state.last}
          onViewToday={() => {
            onOpenChange(false);
            showToday();
            void navigate({ to: "/" });
          }}
        />
      }
    >
      <InboxList day={day} state={state} onOpenTask={onOpenTask} />
    </Sheet>
  );
}

/** The value `now` had before, kept for the time its row needs to close. */
function useLinger(now: string | null): string | null {
  const [pair, setPair] = useState<{ now: string | null; old: string | null }>({ now, old: null });
  if (pair.now !== now) setPair({ now, old: pair.now });
  const { old } = pair;
  useEffect(() => {
    if (!old) return;
    const t = window.setTimeout(() => setPair((p) => ({ ...p, old: null })), MOVE_MS);
    return () => window.clearTimeout(t);
  }, [old]);
  return old;
}

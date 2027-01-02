// A repeating task: one day or the series (#655). Replaces the content of the task sheet on "Save",
// "Move to Inbox" and "Delete"; "Back to task" keeps the changes.
import { Dialog } from "radix-ui";
import type { ReactNode } from "react";
import { SheetBody, useInDialog } from "~/components/ui/sheet";

export type EditScope = "once" | "future";

export function ScopeChoice({
  title,
  what,
  move,
  once,
  future,
  busy,
  onPick,
  onBack,
}: {
  title: string;
  /** The task and, when nothing moves, its day */
  what: string;
  /** "Sat 19 Dec → Sun 20 Dec" */
  move?: string | null;
  /** Second line of each choice */
  once: string;
  future: string;
  busy: boolean;
  onPick: (scope: EditScope) => void;
  onBack: () => void;
}) {
  const inDialog = useInDialog();
  const heading = (
    <h3 data-slot="sheet-title" className="m-0 truncate text-sheet">
      {title}
    </h3>
  );
  const card = (scope: EditScope, name: string, line: ReactNode) => (
    <button
      type="button"
      data-slot="choice"
      data-scope={scope}
      disabled={busy}
      onClick={() => onPick(scope)}
    >
      <span>{name}</span>
      <small>{line}</small>
    </button>
  );
  return (
    <>
      <div
        data-grab={inDialog ? "" : undefined}
        data-slot="scope-head"
        className="flex h-btn-l flex-none items-center px-sp-8"
      >
        {inDialog ? <Dialog.Title asChild>{heading}</Dialog.Title> : heading}
      </div>
      <SheetBody data-choice="">
        <p data-slot="choice-what">{what}</p>
        {move ? <p data-slot="choice-move">{move}</p> : null}
        <div data-slot="choices">
          {card("once", "Only this time", once)}
          {card("future", "This and future", future)}
        </div>
        <button type="button" data-slot="choice-back" disabled={busy} onClick={onBack}>
          Back to task
        </button>
      </SheetBody>
    </>
  );
}

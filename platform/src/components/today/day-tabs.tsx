// The row under the panel handle of Today (#840): All, Tasks, Habits, Notes. One tap changes what the
// list shows, in every grouping. On a phone the groupings stand beside the first heading (group-menu.tsx);
// on a large screen they stand at the right end of this row (#894).
import { type ReactNode, useSyncExternalStore } from "react";
import { DAY_FILTERS, type DayFilter, readDayFilter, writeDayFilter } from "~/lib/day-filter";

const watchers = new Set<() => void>();
/** Private browsing: the choice lives until the page is reloaded */
let unsaved: DayFilter | null = null;

function watch(changed: () => void) {
  watchers.add(changed);
  return () => void watchers.delete(changed);
}
const read = () => unsaved ?? readDayFilter();

function change(next: DayFilter) {
  writeDayFilter(next);
  unsaved = readDayFilter() === next ? null : next;
  for (const changed of watchers) changed();
}

/** "Back" opens the kept filter at once; the server and hydration draw the whole day. */
export function useDayFilter() {
  return [useSyncExternalStore(watch, read, () => "all" as const), change] as const;
}

export function DayTabs({
  value,
  onChange,
  end,
}: {
  value: DayFilter;
  onChange: (f: DayFilter) => void;
  /** Grouping menu at the right end of the bar on large screens (#894) */
  end?: ReactNode;
}) {
  return (
    <div data-slot="day-tabs">
      <div data-slot="day-tab-group" role="group" aria-label="Show">
        {DAY_FILTERS.map((o) => (
          <button
            key={o.value}
            type="button"
            aria-pressed={o.value === value}
            onClick={() => onChange(o.value)}
          >
            {o.label}
          </button>
        ))}
      </div>
      {end}
    </div>
  );
}

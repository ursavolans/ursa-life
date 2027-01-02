// Today header: the day in a large title, the date line that opens the month calendar (#110),
// and the Settings gear (owner, 30 Dec). From another day "Today" in the bottom bar returns to today,
// so the header has no button for it. Groupings live beside the first heading (group-menu.tsx),
// Inbox at the end of the list (#706). Settings also open from the Menu header.
import { Icon } from "~/components/icons/icon";
import { Round } from "~/components/ui/button";
import type { Day } from "~/lib/dates";
import { dayDateLine, dayTitle } from "~/lib/format";

export function TodayHeader({
  selected,
  today,
  calendarOpen,
  onOpenCalendar,
  onOpenSettings,
  onOpenToday,
}: {
  selected: Day;
  today: Day;
  calendarOpen: boolean;
  onOpenCalendar: () => void;
  onOpenSettings: () => void;
  /** On large screens away from Today: renders the day title as a button that navigates to Today. */
  onOpenToday?: () => void;
}) {
  const title = dayTitle(selected, today);
  const date = dayDateLine(selected);

  return (
    <div data-slot="today-head">
      {onOpenToday ? (
        <button type="button" data-slot="today-title" onClick={onOpenToday}>
          {title}
        </button>
      ) : (
        <h1 data-slot="today-title">{title}</h1>
      )}
      <button
        type="button"
        data-slot="date-btn"
        aria-label={`${date}, open calendar`}
        aria-haspopup="dialog"
        aria-expanded={calendarOpen}
        onClick={onOpenCalendar}
      >
        {date}
        <Icon name="chevronDown" size={12} stroke={1.6} />
      </button>
      <Round aria-label="Settings" onClick={onOpenSettings}>
        <Icon name="settings" size={21} />
      </Round>
    </div>
  );
}

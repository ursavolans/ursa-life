// Hook over lib/selected-day.ts so Today and the large-screen header share the active day and
// Calendar-open state.
import { useCallback, useSyncExternalStore } from "react";
import { type Day, today } from "~/lib/dates";
import {
  getSelectedDaySnapshot,
  resolveSelectedDay,
  selectDay,
  setCalendarOpen,
  subscribeSelectedDay,
} from "~/lib/selected-day";

const SERVER_SNAPSHOT = { day: null, nonce: 0, calendarOpen: false } as const;

export function useSelectedDay() {
  const snapshot = useSyncExternalStore(
    subscribeSelectedDay,
    getSelectedDaySnapshot,
    () => SERVER_SNAPSHOT,
  );
  const now = today();
  const day = resolveSelectedDay(snapshot, now);
  const select = useCallback((next: Day, opts?: { pop?: boolean }) => selectDay(next, opts), []);
  return {
    day,
    today: now,
    nonce: snapshot.nonce,
    calendarOpen: snapshot.calendarOpen,
    select,
    setCalendarOpen,
  };
}

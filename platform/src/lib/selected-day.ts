// Shared selected day and calendar-open state for Today and the persistent large-screen header (#889).
// Keeps Today and LargeHeader in sync across route navigations and layout transitions.
import { type Day, today } from "./dates";

export type SelectedDaySnapshot = {
  /** Explicitly chosen day; null means follow current today(). */
  day: Day | null;
  /** Increments when the day strip should glide to the week of the selected day. */
  nonce: number;
  /** Whether Calendar is open on large screens (also bridges resizes to/from phone layout). */
  calendarOpen: boolean;
};

let state: SelectedDaySnapshot = { day: null, nonce: 0, calendarOpen: false };
const listeners = new Set<() => void>();

function emit() {
  for (const run of listeners) run();
}

export function subscribeSelectedDay(run: () => void): () => void {
  listeners.add(run);
  return () => void listeners.delete(run);
}

export function getSelectedDaySnapshot(): SelectedDaySnapshot {
  return state;
}

/** Resolves the active day from a snapshot, defaulting to the current Ursa day (04:00 boundary). */
export function resolveSelectedDay(snapshot: SelectedDaySnapshot, now: Day = today()): Day {
  return snapshot.day ?? now;
}

/** Chooses a day; choosing `now` clears the explicit override so a 04:00 rollover advances naturally. */
export function selectDay(day: Day, opts?: { pop?: boolean; now?: Day }) {
  const now = opts?.now ?? today();
  const nextDay = day === now ? null : day;
  const nextNonce = opts?.pop ? state.nonce + 1 : state.nonce;
  if (state.day === nextDay && state.nonce === nextNonce) return;
  state = { ...state, day: nextDay, nonce: nextNonce };
  emit();
}

export function setCalendarOpen(open: boolean) {
  if (state.calendarOpen === open) return;
  state = { ...state, calendarOpen: open };
  emit();
}

/** Returns to today and closes Calendar. */
export function resetSelectedDay(opts?: { pop?: boolean }) {
  const nextNonce = opts?.pop ? state.nonce + 1 : state.nonce;
  if (state.day === null && !state.calendarOpen && state.nonce === nextNonce) return;
  state = { day: null, nonce: nextNonce, calendarOpen: false };
  emit();
}

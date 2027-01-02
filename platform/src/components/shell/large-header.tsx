// Persistent Today header at the top of every route on large screens (#889, Frosted Light only):
// day title + date chevron (opens Calendar), day summary (photo, mood/energy, tracked time), week
// day strip, and Settings gear. Loaded with LargeShell, so phones never download this file.
import { useLocation, useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { SettingsSheet } from "~/components/settings/settings-sheet";
import { Calendar, type CalendarSlide } from "~/components/today/calendar";
import { DayPhoto } from "~/components/today/day-photo";
import { DayStrip } from "~/components/today/day-strip";
import { DaySummary } from "~/components/today/day-summary";
import { TodayHeader } from "~/components/today/today-header";
import { useSelectedDay } from "~/components/today/use-selected-day";
import { useTodayBoard } from "~/data/use-today-board";
import type { Day } from "~/lib/dates";

const noopRef = () => {};

export function LargeHeader() {
  const {
    day: selected,
    today: now,
    nonce,
    calendarOpen,
    select,
    setCalendarOpen,
  } = useSelectedDay();
  const board = useTodayBoard(selected);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const onToday = pathname === "/";

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [photoDay, setPhotoDay] = useState<Day | null>(null);

  // Close Calendar when navigating to another route from the sidebar or bottom bar
  const prevPath = useRef(pathname);
  useEffect(() => {
    if (prevPath.current !== pathname) {
      prevPath.current = pathname;
      if (calendarOpen) setCalendarOpen(false);
    }
  }, [pathname, calendarOpen, setCalendarOpen]);

  // If viewport narrows to phone while on a non-Today route, don't leave Calendar stuck open
  const onTodayRef = useRef(onToday);
  useEffect(() => {
    onTodayRef.current = onToday;
  }, [onToday]);
  useEffect(() => {
    return () => {
      if (!onTodayRef.current) setCalendarOpen(false);
    };
  }, [setCalendarOpen]);

  // Hide underlying working-surface panel while Calendar is open so glass panels do not stack
  useEffect(() => {
    document.documentElement.toggleAttribute("data-cal-open", calendarOpen);
    return () => document.documentElement.removeAttribute("data-cal-open");
  }, [calendarOpen]);

  const openCalendar = useCallback(() => setCalendarOpen(true), [setCalendarOpen]);
  const closeCalendar = useCallback(() => setCalendarOpen(false), [setCalendarOpen]);
  const toggleCalendar = useCallback(
    () => setCalendarOpen(!calendarOpen),
    [calendarOpen, setCalendarOpen],
  );

  const pickDay = useCallback(
    (day: Day, opts?: { pop?: boolean }) => {
      select(day, opts);
      closeCalendar();
      if (!onToday) void navigate({ to: "/" });
    },
    [select, closeCalendar, onToday, navigate],
  );

  const openToday = useCallback(() => {
    closeCalendar();
    if (!onToday) void navigate({ to: "/" });
  }, [closeCalendar, onToday, navigate]);

  const calendarSlide = useMemo<CalendarSlide>(
    () => ({
      phase: calendarOpen ? "open" : "closed",
      open: openCalendar,
      close: closeCalendar,
      done: closeCalendar,
      todayRef: noopRef,
      calendarRef: noopRef,
    }),
    [calendarOpen, openCalendar, closeCalendar],
  );

  return (
    <>
      <header data-slot="ls-head" aria-label="Today">
        <TodayHeader
          selected={selected}
          today={now}
          calendarOpen={calendarOpen}
          onOpenCalendar={toggleCalendar}
          onOpenSettings={() => setSettingsOpen(true)}
          onOpenToday={onToday && !calendarOpen ? undefined : openToday}
        />
        <DayStrip selected={selected} motionNonce={nonce} onSelect={pickDay} />
        <DaySummary
          day={selected}
          tasks={board.tasks}
          habits={board.habits}
          habitMarks={board.habitMarksById}
          projects={board.projects}
          spheres={board.spheres}
          inHeader
          onOpenPhoto={() => setPhotoDay(selected)}
        />
      </header>
      <SettingsSheet open={settingsOpen} onOpenChange={setSettingsOpen} />
      <DayPhoto day={photoDay} onClose={() => setPhotoDay(null)} />
      <Calendar
        slide={calendarSlide}
        selected={selected}
        today={now}
        tasks={board.tasks}
        projects={board.projects}
        onPick={(day) => pickDay(day, { pop: true })}
        onToday={() => select(now, { pop: true })}
        onPhoto={setPhotoDay}
      />
    </>
  );
}

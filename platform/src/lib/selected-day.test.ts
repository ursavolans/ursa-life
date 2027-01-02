import { beforeEach, describe, expect, test } from "bun:test";
import {
  getSelectedDaySnapshot,
  resetSelectedDay,
  resolveSelectedDay,
  selectDay,
  setCalendarOpen,
  subscribeSelectedDay,
} from "./selected-day";

describe("selected-day store", () => {
  beforeEach(() => {
    resetSelectedDay();
  });

  test("defaults to current Ursa day when no explicit day is chosen", () => {
    expect(resolveSelectedDay(getSelectedDaySnapshot(), "2027-01-02")).toBe("2027-01-02");
    expect(resolveSelectedDay(getSelectedDaySnapshot(), "2027-01-03")).toBe("2027-01-03");
  });

  test("selectDay stores another day, increments nonce on pop, and clears override for today", () => {
    let calls = 0;
    const off = subscribeSelectedDay(() => {
      calls += 1;
    });
    const initialNonce = getSelectedDaySnapshot().nonce;

    selectDay("2027-01-05", { pop: true, now: "2027-01-02" });
    expect(resolveSelectedDay(getSelectedDaySnapshot(), "2027-01-02")).toBe("2027-01-05");
    expect(getSelectedDaySnapshot().nonce).toBe(initialNonce + 1);
    expect(calls).toBe(1);

    // Selecting the same day without pop is a no-op
    selectDay("2027-01-05", { now: "2027-01-02" });
    expect(calls).toBe(1);

    // Selecting today clears the explicit day so future 04:00 rollovers advance naturally
    selectDay("2027-01-02", { now: "2027-01-02" });
    expect(getSelectedDaySnapshot().day).toBeNull();
    expect(resolveSelectedDay(getSelectedDaySnapshot(), "2027-01-03")).toBe("2027-01-03");
    expect(calls).toBe(2);

    off();
  });

  test("setCalendarOpen and resetSelectedDay notify subscribers and clear calendar state", () => {
    let calls = 0;
    const off = subscribeSelectedDay(() => {
      calls += 1;
    });

    selectDay("2027-01-08", { now: "2027-01-02" });
    setCalendarOpen(true);
    expect(getSelectedDaySnapshot().calendarOpen).toBe(true);
    setCalendarOpen(true);
    expect(calls).toBe(2);

    const before = getSelectedDaySnapshot().nonce;
    resetSelectedDay({ pop: true });
    expect(getSelectedDaySnapshot()).toEqual({ day: null, nonce: before + 1, calendarOpen: false });
    expect(calls).toBe(3);

    off();
  });
});

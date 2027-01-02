// Today's Tasks tab beside the inline task editor on a large screen (#895).
import { afterAll, beforeAll, expect, test } from "bun:test";
import type { Locator } from "playwright";
import postgres from "postgres";
import { addDays, today } from "~/lib/dates";
import { copy } from "./support/copy";
import { type AppSession, E2E_URL, openApp, setMode, untilLaidOut } from "./support/session";

const STAMP = Date.now().toString(36);
const T = `e2e-taskside-${STAMP}`;
const EMPTY_DAY = addDays(today(), 21);
const { filters, groupModes } = copy.today;
const name = (key: string) => `Dummy ${key} ${STAMP}`;
const idOf = (key: string) => `${T}-${key}`;
const TASKS = [
  ["first", "morning", "open", today(), -100],
  ["second", "day", "open", today(), -99],
  ["extra", "evening", "open", today(), -98],
] as const;

const landscape = { width: 1180, height: 820 };
const portrait = { width: 820, height: 1180 };
const phone = { width: 390, height: 844 };

let app: AppSession;
const db = postgres(process.env.DATABASE_URL ?? "", { max: 1, onnotice: () => {} });

const loc = (selector: string) => app.page.locator(selector);
const side = () => loc('[data-slot="task-side"]');
const row = (key: string) => loc(`[data-slot="twrap"][data-id="${idOf(key)}"]`);
const tab = (title: string) =>
  app.page
    .getByRole("group", { name: copy.today.tabsLabel })
    .getByRole("button", { name: title, exact: true });

async function tap(target: Locator) {
  await target.scrollIntoViewIfNeeded();
  const box = await target.boundingBox();
  if (!box) throw new Error("Missing control");
  await app.page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
}

async function open(viewport = landscape) {
  await app.page.setViewportSize(viewport);
  await app.page.goto(E2E_URL);
  await app.page.waitForLoadState("networkidle");
  await untilLaidOut(app.page);
}

beforeAll(async () => {
  for (const [key, dayPart, status, date, order] of TASKS) {
    await db`insert into ursa.tasks (id, title, date, first_planned_date, day_part, status, "order")
      values (${idOf(key)}, ${name(key)}, ${date}, ${date}, ${dayPart}, ${status}, ${order})`;
  }
  app = await openApp({
    hasTouch: true,
    viewport: landscape,
    waitForSelector: '[data-slot="parts"]',
  });
  await setMode(app.page, groupModes.parts);
}, 60_000);

afterAll(async () => {
  await app?.close();
  await db`delete from ursa.tasks where id like ${`${T}%`}`;
  await db.end();
});

test("Tasks tab renders two columns inline without a sheet and switches tasks on tap", async () => {
  for (const viewport of [landscape, portrait]) {
    await open(viewport);
    await tap(tab(filters.tasks));
    await side().waitFor();

    const listBox = (await loc('[data-slot="task-pair"] > div').boundingBox())!;
    const sideBox = (await side().boundingBox())!;
    expect(listBox.x + listBox.width).toBeLessThan(sideBox.x);
    expect(
      await loc('[data-slot="task-pair"]').evaluate((el) => el.scrollWidth - el.clientWidth),
    ).toBeLessThanOrEqual(1);
    expect(await loc('[data-slot="sheet"]').count()).toBe(0);
    expect(await loc('[data-slot="sheet-grab"]').count()).toBe(0);

    // First open task is selected by default
    expect(await side().getAttribute("data-id")).toBe(idOf("first"));
    expect(await row("first").getAttribute("aria-current")).toBe("true");
    expect(await side().locator('[data-slot="form-cancel"]').count()).toBe(0);
    expect(await side().locator("[data-save]").isDisabled()).toBe(true);

    // Tapping the second task updates the right column inline and moves aria-current
    await tap(row("second").locator('[data-slot="tt"]'));
    await loc(`[data-slot="task-side"][data-id="${idOf("second")}"]`).waitFor();
    expect(await row("second").getAttribute("aria-current")).toBe("true");
    expect(await row("first").getAttribute("aria-current")).toBeNull();
    expect(await loc('[data-slot="sheet"]').count()).toBe(0);
  }
}, 60_000);

test("inline edits preserve drafts across switches, Cancel discards, and Save persists", async () => {
  await open(landscape);
  await tap(tab(filters.tasks));
  await loc(`[data-slot="task-side"][data-id="${idOf("first")}"]`).waitFor();

  const titleField = side().getByRole("textbox", { name: copy.taskSheet.titleField });
  const draftTitle = `${name("first")} draft`;
  await titleField.fill(draftTitle);
  expect(await side().locator('[data-slot="form-cancel"]').count()).toBe(1);
  expect(await side().locator("[data-save]").isDisabled()).toBe(false);

  // Switching to another task and back keeps the draft
  await tap(row("second").locator('[data-slot="tt"]'));
  await loc(`[data-slot="task-side"][data-id="${idOf("second")}"]`).waitFor();
  await tap(row("first").locator('[data-slot="tt"]'));
  await loc(`[data-slot="task-side"][data-id="${idOf("first")}"]`).waitFor();
  expect(await titleField.inputValue()).toBe(draftTitle);

  // Cancel discards the unsaved draft
  await tap(side().locator('[data-slot="form-cancel"]'));
  expect(await titleField.inputValue()).toBe(name("first"));
  expect(await side().locator('[data-slot="form-cancel"]').count()).toBe(0);
  expect(await side().locator("[data-save]").isDisabled()).toBe(true);

  // Edit and save persists to list and DB
  const savedTitle = `${name("first")} updated`;
  await titleField.fill(savedTitle);
  await tap(side().locator("[data-save]"));
  await row("first").getByText(savedTitle, { exact: true }).waitFor();
  expect(await side().locator("[data-save]").isDisabled()).toBe(true);
  expect(await loc('[data-slot="sheet"]').count()).toBe(0);

  const [saved] = await db`select title from ursa.tasks where id = ${idOf("first")}`;
  expect(saved?.title).toBe(savedTitle);
}, 60_000);

test("deleting inline falls back to another task, and an empty day hides the editor column", async () => {
  await open(landscape);
  await tap(tab(filters.tasks));
  await tap(row("extra").locator('[data-slot="tt"]'));
  await loc(`[data-slot="task-side"][data-id="${idOf("extra")}"]`).waitFor();

  await tap(side().getByRole("button", { name: copy.common.more }));
  await app.page.getByRole("menuitem", { name: copy.common.delete, exact: true }).tap();
  await app.page.getByRole("menuitem", { name: copy.taskSheet.menu.deleteTask }).tap();
  await row("extra").waitFor({ state: "detached" });
  await side().waitFor();
  expect(await side().getAttribute("data-id")).not.toBe(idOf("extra"));

  // Navigate to a future day with no tasks
  await tap(loc('[data-slot="date-btn"]'));
  const card = loc('[data-slot="cal"]').locator(`[data-slot="day"][data-d="${EMPTY_DAY}"]`);
  await card.scrollIntoViewIfNeeded();
  await card.tap();
  await app.page.getByRole("button", { name: copy.calendar.openDay }).tap();
  await loc('[data-slot="cal"]').waitFor({ state: "detached" });
  await app.page.getByText(copy.today.emptyDay, { exact: true }).waitFor();
  expect(await side().count()).toBe(0);
}, 60_000);

test("All tab and 390 px phone Tasks tab still open the modal TaskSheet", async () => {
  await open(landscape);
  await tap(tab(filters.all));
  await loc('[data-slot="day-cols"]').waitFor();
  await tap(row("second").locator('[data-slot="tt"]'));
  const sheet = loc('[data-slot="sheet"][data-state="open"]');
  await sheet.waitFor();
  await tap(sheet.locator('[data-slot="form-cancel"]'));
  await sheet.waitFor({ state: "hidden" });

  await open(phone);
  await tap(tab(filters.tasks));
  expect(await side().count()).toBe(0);
  await tap(row("second").locator('[data-slot="tt"]'));
  await sheet.waitFor();
  await tap(sheet.locator('[data-slot="form-cancel"]'));
  await sheet.waitFor({ state: "hidden" });

  expect(app.errors).toEqual([]);
}, 60_000);

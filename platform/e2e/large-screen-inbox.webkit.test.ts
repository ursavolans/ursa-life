// Inline Inbox on Today on large screens (#891): tapping "From Inbox" expands Inbox inline below
// it in the Today tasks column; "Edit" opens TaskSheet directly with no Inbox sheet behind it;
// phones and Menu -> Inbox keep the modal InboxSheet. Own fictitious tasks.
import { afterAll, beforeAll, expect, test } from "bun:test";
import postgres from "postgres";
import { today } from "~/lib/dates";
import { copy } from "./support/copy";
import {
  type AppSession,
  closeInbox,
  E2E_URL,
  inboxRow,
  openApp,
  openInbox,
  setMode,
  sheetSettled,
  taskForm,
  untilLaidOut,
} from "./support/session";

const STAMP = Date.now().toString(36);
const T = `e2e-ib-${STAMP}`;
const TODAY_TASK = `Dummy inline catch ${STAMP}`;
const EARLIER_TASK = `Dummy earlier catch ${STAMP}`;
const DAY_TASK = `Dummy day task ${STAMP}`;
const { filters, groupModes } = copy.today;

let app: AppSession;
const db = postgres(process.env.DATABASE_URL ?? "", { max: 1, onnotice: () => {} });

const loc = (selector: string) => app.page.locator(selector);
const inlineBox = () => loc('[data-slot="inline-inbox"]');
const toggle = () => inlineBox().locator('[data-slot="from-inbox"]');
const inlineBody = () => inlineBox().locator('[data-slot="inline-inbox-body"]');
const modalInbox = () => app.page.getByRole("dialog", { name: copy.inbox.title });
const tab = (title: string) =>
  app.page
    .getByRole("group", { name: copy.today.tabsLabel })
    .getByRole("button", { name: title, exact: true });

async function openLarge(size = { width: 1180, height: 820 }) {
  await app.page.setViewportSize(size);
  await app.page.goto(E2E_URL);
  await app.page.waitForLoadState("networkidle");
  await untilLaidOut(app.page);
  await loc('[data-slot="day-cols"]').waitFor();
}

beforeAll(async () => {
  const earlierAt = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000);
  await db`insert into ursa.tasks (id, title, date, first_planned_date, day_part, status, "order")
    values (${`${T}-day`}, ${DAY_TASK}, ${today()}, ${today()}, 'morning', 'open', -50)`;
  await db`insert into ursa.tasks (id, title, date, day_part, status, created_at)
    values
      (${`${T}-today`}, ${TODAY_TASK}, null, 'any', 'open', ${new Date()}),
      (${`${T}-earlier`}, ${EARLIER_TASK}, null, 'any', 'open', ${earlierAt})`;
  app = await openApp({ hasTouch: true, waitForSelector: '[data-slot="parts"]' });
  await setMode(app.page, groupModes.parts);
}, 60_000);

afterAll(async () => {
  await app?.close();
  await db`delete from ursa.tasks where id like ${`${T}%`}`;
  await db.end();
});

test("From Inbox toggles inline in the Today tasks column without opening a modal sheet", async () => {
  await openLarge();
  await toggle().waitFor();
  expect(await toggle().getAttribute("aria-expanded")).toBe("false");
  expect(await inlineBody().count()).toBe(0);
  expect(await modalInbox().count()).toBe(0);

  await toggle().tap();
  await inlineBody().waitFor();
  expect(await toggle().getAttribute("aria-expanded")).toBe("true");
  expect(await modalInbox().count()).toBe(0);
  expect(await inlineBody().getByRole("button", { name: copy.inbox.viewToday }).count()).toBe(0);

  // Expanded directly below "From Inbox" and contained inside the left tasks column
  await untilLaidOut(app.page);
  const { work, side, btn, body } = await app.page.evaluate(() => {
    const rect = (sel: string) => {
      const r = document.querySelector(sel)!.getBoundingClientRect();
      return { x: r.x, y: r.y, width: r.width, height: r.height };
    };
    return {
      work: rect('[data-slot="day-cols"] > :first-child'),
      side: rect('[data-slot="day-cols"] > :last-child'),
      btn: rect('[data-slot="inline-inbox"] > [data-slot="from-inbox"]'),
      body: rect('[data-slot="inline-inbox-body"]'),
    };
  });
  expect(body.y).toBeGreaterThanOrEqual(btn.y + btn.height - 1);
  expect(body.x).toBeGreaterThanOrEqual(work.x);
  expect(body.x + body.width).toBeLessThanOrEqual(side.x);

  // Groups and tasks match InboxSheet
  await inlineBody().getByRole("button", { name: copy.inbox.addedPattern }).waitFor();
  await inlineBody().getByRole("heading", { name: copy.inbox.earlier }).waitFor();
  await inboxRow(app.page, TODAY_TASK).waitFor();
  await inboxRow(app.page, EARLIER_TASK).waitFor();

  // Tapping again collapses inline Inbox
  await toggle().tap();
  await inlineBody().waitFor({ state: "detached" });
  expect(await toggle().getAttribute("aria-expanded")).toBe("false");
}, 60_000);

test("Edit opens TaskSheet directly (one sheet over the surface); + Today and Done/Undo work inline", async () => {
  await openLarge();
  await toggle().tap();
  await inlineBody().waitFor();

  // Open row and tap Edit: single TaskSheet over Today, never sheet-over-sheet
  const todayRow = inboxRow(app.page, TODAY_TASK);
  await todayRow.locator('[data-slot="ib-title"]').tap();
  await todayRow.getByRole("button", { name: copy.inbox.edit, exact: true }).tap();
  const form = taskForm(app.page);
  await form.waitFor();
  await sheetSettled(form);
  expect(await loc('[data-slot="sheet"]').count()).toBe(1);
  expect(await modalInbox().count()).toBe(0);
  await form.getByRole("button", { name: copy.common.cancel, exact: true }).tap();
  await form.waitFor({ state: "detached" });
  expect(await inlineBody().isVisible()).toBe(true);

  // + Today moves the task onto Today while keeping it in Inbox with the "Today" date label
  await todayRow.getByRole("button", { name: copy.inbox.toToday, exact: true }).tap();
  await inlineBody()
    .locator('[data-slot="ib-foot"]')
    .getByText(copy.inbox.addedToToday(1))
    .waitFor();
  await todayRow.locator("em").waitFor();
  expect(await todayRow.locator("em").textContent()).toBe(copy.inbox.dateToday);
  await loc('[data-slot="parts"]').getByText(TODAY_TASK).waitFor();

  // Done removes the row and Undo restores it
  const earlierRow = inboxRow(app.page, EARLIER_TASK);
  await earlierRow.locator('[data-slot="ib-title"]').tap();
  await earlierRow.getByRole("button", { name: copy.inbox.done, exact: true }).tap();
  await earlierRow.waitFor({ state: "detached" });
  const foot = inlineBody().locator('[data-slot="ib-foot"]');
  await foot.getByText(copy.inbox.completed).waitFor();
  await foot.getByRole("button", { name: copy.inbox.undo, exact: true }).tap();
  await earlierRow.waitFor();
  await app.page.waitForLoadState("networkidle");
}, 60_000);

test("works in Tasks tab, other groupings, and portrait large screen", async () => {
  await openLarge();
  await tab(filters.tasks).tap();
  await loc('[data-slot="day-habits"]').waitFor({ state: "detached" });
  await toggle().tap();
  await inlineBody().waitFor();
  expect(await modalInbox().count()).toBe(0);
  await inboxRow(app.page, EARLIER_TASK).waitFor();
  await toggle().tap();
  await inlineBody().waitFor({ state: "detached" });

  // Other groupings where From Inbox is shown
  await tab(filters.all).tap();
  await setMode(app.page, groupModes.projects);
  await toggle().tap();
  await inlineBody().waitFor();
  expect(await modalInbox().count()).toBe(0);
  await toggle().tap();
  await inlineBody().waitFor({ state: "detached" });
  await setMode(app.page, groupModes.parts);

  // Portrait large screen (820 x 1180)
  await openLarge({ width: 820, height: 1180 });
  await toggle().tap();
  await inlineBody().waitFor();
  expect(await modalInbox().count()).toBe(0);
  await inboxRow(app.page, EARLIER_TASK).waitFor();
}, 60_000);

test("Menu -> Inbox on large screen and Today on phone keep the modal InboxSheet", async () => {
  // Large screen Menu -> Inbox keeps modal InboxSheet
  await openLarge();
  await app.page
    .getByRole("navigation", { name: copy.nav.label })
    .getByRole("link", { name: copy.nav.menu })
    .tap();
  await app.page.waitForURL(E2E_URL + "/menu");
  await app.page.getByRole("button", { name: copy.menu.inbox }).tap();
  await modalInbox().waitFor();
  await sheetSettled(modalInbox());
  await closeInbox(app.page);

  // Phone viewport (390 x 844) Today keeps modal InboxSheet
  await app.page.setViewportSize({ width: 390, height: 844 });
  await app.page.goto(E2E_URL);
  await app.page.waitForLoadState("networkidle");
  await loc('[data-slot="from-inbox"]').waitFor();
  expect(await inlineBox().count()).toBe(0);
  await openInbox(app.page);
  expect(await modalInbox().isVisible()).toBe(true);
  await closeInbox(app.page);
  expect(app.errors).toEqual([]);
}, 60_000);

// Long-press drag reorder for project cards in the large-screen sidebar and portrait shelf (#892).
// Landscape drags vertically inside [data-slot="ls-cards"]; portrait drags horizontally inside
// [data-slot="ls-scroll"] while Today stays pinned first. Cards reorder within their own group
// (focus or rest), auto-scroll near container edges, and suppress browser link callouts/navigation.
import { type RefObject, useEffect, useRef } from "react";
import { edgeSpeed } from "~/lib/day-summary";
import { type CardGroup, type CardSlot, cardSlotShift, cardSlotTarget } from "~/lib/large-screen";

const HOLD_MS = 420;
const TOUCH_SLOP = 8;
const MOUSE_SLOP = 6;
const EDGE_PX = 64;
const EDGE_SPEED = 720;
const CLICK_SUPPRESS_MS = 150;
const CARD = '[data-slot="ls-card"]';
const CARDS = '[data-slot="ls-cards"]';

type Drag = {
  card: HTMLElement;
  group: CardGroup;
  list: HTMLElement[];
  idx: number;
  to: number;
  slots: CardSlot[];
  vertical: boolean;
  scroller: HTMLElement;
  /** Pointer start coordinate along the active axis (clientY in landscape, clientX in portrait) */
  p0: number;
  /** Current pointer coordinate along the active axis */
  p: number;
  /** Initial scroll offset along the active axis */
  s0: number;
  /** Content-space displacement of the lifted card */
  delta: number;
  raf: number;
  auto: number;
  autoT: number;
};

const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function useLargeCardReorder({
  boxRef,
  enabled,
  onReorder,
}: {
  boxRef: RefObject<HTMLElement | null>;
  enabled: boolean;
  onReorder: (group: CardGroup, ids: string[]) => void;
}) {
  const onReorderRef = useRef(onReorder);
  useEffect(() => {
    onReorderRef.current = onReorder;
  });

  useEffect(() => {
    const box = boxRef.current;
    if (!box || !enabled) return;

    let drag: Drag | null = null;
    let timer = 0;
    let clickTimer = 0;
    let sx = 0;
    let sy = 0;
    let armed = false;
    let suppressClick = false;
    let mousePointerId: number | null = null;

    const cardOf = (target: EventTarget | null): HTMLElement | null => {
      if (!(target instanceof Element)) return null;
      const el = target.closest<HTMLElement>(CARD);
      return el && box.contains(el) ? el : null;
    };

    const cancelTimer = () => {
      clearTimeout(timer);
      timer = 0;
    };

    const clearVisuals = (d: Drag) => {
      if (d.raf) cancelAnimationFrame(d.raf);
      if (d.auto) cancelAnimationFrame(d.auto);
      for (const c of d.list) {
        c.classList.remove("is-drag", "is-shifting");
        c.style.transform = "";
      }
    };

    const follow = (d: Drag) => {
      const scroll = d.vertical ? d.scroller.scrollTop : d.scroller.scrollLeft;
      d.delta = d.p - d.p0 + (scroll - d.s0);
    };

    const paint = () => {
      if (!drag) return;
      drag.raf = 0;
      const { card, list, idx, slots, vertical, delta } = drag;
      const scale = calm() ? 1 : 1.02;
      card.style.transform = vertical
        ? `translate3d(0,${delta}px,0) scale(${scale})`
        : `translate3d(${delta}px,0,0) scale(${scale})`;
      const to = cardSlotTarget(slots, idx, delta);
      drag.to = to;
      for (let i = 0; i < list.length; i++) {
        const c = list[i]!;
        if (c === card) continue;
        const shift = cardSlotShift(slots, idx, to, i);
        c.style.transform = shift
          ? vertical
            ? `translate3d(0,${shift}px,0)`
            : `translate3d(${shift}px,0,0)`
          : "";
      }
    };

    const autoScroll = (now: number) => {
      const d = drag;
      if (!d) return;
      const r = d.scroller.getBoundingClientRect();
      const start = d.vertical ? r.top : r.left;
      const end = d.vertical ? r.bottom : r.right;
      const v = edgeSpeed(d.p, start, end, EDGE_PX, EDGE_SPEED);
      const dt = d.autoT ? Math.min(0.05, (now - d.autoT) / 1000) : 0;
      d.autoT = now;
      if (!v) {
        d.auto = 0;
        d.autoT = 0;
        return;
      }
      if (d.vertical) {
        const before = d.scroller.scrollTop;
        d.scroller.scrollTop = before + v * dt;
        if (d.scroller.scrollTop !== before) {
          follow(d);
          if (d.raf) cancelAnimationFrame(d.raf);
          paint();
        }
      } else {
        const before = d.scroller.scrollLeft;
        d.scroller.scrollLeft = before + v * dt;
        if (d.scroller.scrollLeft !== before) {
          follow(d);
          if (d.raf) cancelAnimationFrame(d.raf);
          paint();
        }
      }
      d.auto = requestAnimationFrame(autoScroll);
    };

    const startDrag = (x: number, y: number, el: HTMLElement) => {
      const group: CardGroup = el.dataset.group === "focus" ? "focus" : "rest";
      const list = [...box.querySelectorAll<HTMLElement>(CARD)].filter(
        (c) => (c.dataset.group === "focus" ? "focus" : "rest") === group,
      );
      const idx = list.indexOf(el);
      if (idx < 0 || list.length < 2) return false;
      const cardsEl = box.querySelector<HTMLElement>(CARDS);
      const vertical = !!cardsEl && getComputedStyle(cardsEl).display !== "contents";
      const scroller = vertical ? cardsEl : box;
      const slots: CardSlot[] = list.map((c) => {
        const r = c.getBoundingClientRect();
        const pos = vertical ? r.top : r.left;
        const size = vertical ? r.height : r.width;
        return { pos, size, center: pos + size / 2 };
      });
      const p0 = vertical ? y : x;
      const s0 = vertical ? scroller.scrollTop : scroller.scrollLeft;
      drag = {
        card: el,
        group,
        list,
        idx,
        to: idx,
        slots,
        vertical,
        scroller,
        p0,
        p: p0,
        s0,
        delta: 0,
        raf: 0,
        auto: 0,
        autoT: 0,
      };
      el.classList.add("is-drag");
      for (const c of list) {
        if (c !== el) c.classList.add("is-shifting");
      }
      if (mousePointerId != null) {
        try {
          el.setPointerCapture(mousePointerId);
        } catch {
          /* ignore */
        }
      }
      paint();
      return true;
    };

    const moveDrag = (x: number, y: number) => {
      if (!drag) return;
      drag.p = drag.vertical ? y : x;
      follow(drag);
      if (!drag.raf) drag.raf = requestAnimationFrame(paint);
      if (!drag.auto) drag.auto = requestAnimationFrame(autoScroll);
    };

    const endDrag = () => {
      if (!drag) return;
      if (drag.raf) {
        cancelAnimationFrame(drag.raf);
        paint();
      }
      const d = drag;
      const ids = d.list.map((c) => c.dataset.id!).filter(Boolean);
      const [moved] = ids.splice(d.idx, 1);
      if (moved) ids.splice(d.to, 0, moved);
      clearVisuals(d);
      drag = null;
      if (d.idx !== d.to) onReorderRef.current(d.group, ids);
    };

    const arm = (x: number, y: number, el: HTMLElement) => {
      sx = x;
      sy = y;
      armed = false;
      clearTimeout(clickTimer);
      clickTimer = 0;
      suppressClick = false;
      cancelTimer();
      timer = window.setTimeout(() => {
        timer = 0;
        if (startDrag(sx, sy, el)) {
          armed = true;
          suppressClick = true;
          try {
            navigator.vibrate?.(12);
          } catch {
            /* ignore */
          }
        }
      }, HOLD_MS);
    };

    const fin = () => {
      cancelTimer();
      mousePointerId = null;
      if (armed) {
        armed = false;
        endDrag();
        clearTimeout(clickTimer);
        clickTimer = window.setTimeout(() => {
          clickTimer = 0;
          suppressClick = false;
        }, CLICK_SUPPRESS_MS);
      }
    };

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      const el = cardOf(e.target);
      if (el) arm(e.touches[0]!.clientX, e.touches[0]!.clientY, el);
    };

    const onTouchMove = (e: TouchEvent) => {
      const t = e.touches[0];
      if (!t) return;
      if (armed) {
        e.preventDefault();
        moveDrag(t.clientX, t.clientY);
        return;
      }
      if (timer && e.defaultPrevented) return cancelTimer();
      if (
        timer &&
        (Math.abs(t.clientX - sx) > TOUCH_SLOP || Math.abs(t.clientY - sy) > TOUCH_SLOP)
      ) {
        cancelTimer();
      }
    };

    const onTouchEnd = (e: TouchEvent) => {
      if (e.touches.length > 0) return;
      fin();
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      const el = cardOf(e.target);
      if (!el) return;
      mousePointerId = e.pointerId;
      arm(e.clientX, e.clientY, el);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      if (armed) {
        moveDrag(e.clientX, e.clientY);
        return;
      }
      if (
        timer &&
        (Math.abs(e.clientX - sx) > MOUSE_SLOP || Math.abs(e.clientY - sy) > MOUSE_SLOP)
      ) {
        cancelTimer();
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (e.pointerType === "mouse") fin();
    };

    const onClickCapture = (e: MouseEvent) => {
      if (!suppressClick) return;
      e.stopPropagation();
      e.preventDefault();
    };

    const onContextMenu = (e: Event) => {
      if (cardOf(e.target)) e.preventDefault();
    };

    const onDragStart = (e: Event) => {
      if (cardOf(e.target)) e.preventDefault();
    };

    box.addEventListener("touchstart", onTouchStart, { passive: true });
    box.addEventListener("touchmove", onTouchMove, { passive: false });
    box.addEventListener("touchend", onTouchEnd);
    box.addEventListener("touchcancel", fin);
    box.addEventListener("pointerdown", onPointerDown);
    box.addEventListener("pointermove", onPointerMove);
    box.addEventListener("pointerup", onPointerUp);
    box.addEventListener("pointercancel", onPointerUp);
    box.addEventListener("click", onClickCapture, true);
    box.addEventListener("contextmenu", onContextMenu);
    box.addEventListener("dragstart", onDragStart);
    return () => {
      cancelTimer();
      clearTimeout(clickTimer);
      if (drag) {
        clearVisuals(drag);
        drag = null;
      }
      box.removeEventListener("touchstart", onTouchStart);
      box.removeEventListener("touchmove", onTouchMove);
      box.removeEventListener("touchend", onTouchEnd);
      box.removeEventListener("touchcancel", fin);
      box.removeEventListener("pointerdown", onPointerDown);
      box.removeEventListener("pointermove", onPointerMove);
      box.removeEventListener("pointerup", onPointerUp);
      box.removeEventListener("pointercancel", onPointerUp);
      box.removeEventListener("click", onClickCapture, true);
      box.removeEventListener("contextmenu", onContextMenu);
      box.removeEventListener("dragstart", onDragStart);
    };
  }, [boxRef, enabled]);
}

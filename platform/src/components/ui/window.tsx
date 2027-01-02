// A small floating window in the middle of the screen, over the page it belongs to (#866, #893, #900):
// for confirmations, compact pickers and short-text editors without a bottom-sheet grab handle. Made
// of the glass of a sheet and takes the same content: SheetHead or FormHead, and SheetBody.
// Closes with the buttons of its form, a tap outside or Escape. With the keyboard open it stands in the
// middle of what is left above it (use-keyboard.ts). Look: styles/parts.css.
import { Dialog } from "radix-ui";
import { type ComponentProps, type ReactNode, useState } from "react";
import { cn } from "~/lib/utils";
import { DialogScope, SheetBody, SheetHead, useClosingTap } from "./sheet";
import { useKeyboard } from "./use-keyboard";

type WindowFrameProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: ReactNode;
  /** The scrim also covers a sheet or window that is already open underneath */
  onTop?: boolean;
  role?: "dialog" | "alertdialog";
  /** Optional description element ID (used for confirmations) */
  describedBy?: string;
  className?: string;
  onEscapeKeyDown?: ComponentProps<typeof Dialog.Content>["onEscapeKeyDown"];
  onPointerDownOutside?: ComponentProps<typeof Dialog.Content>["onPointerDownOutside"];
};

export function WindowFrame({
  open,
  onOpenChange,
  children,
  onTop = false,
  role,
  describedBy,
  className,
  onEscapeKeyDown,
  onPointerDownOutside,
}: WindowFrameProps) {
  const [el, setEl] = useState<HTMLDivElement | null>(null);
  const closingTap = useClosingTap(el, open);
  useKeyboard(open);
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay
          className={cn(
            "fixed inset-x-0 top-0 bottom-[calc(-1*var(--screen-gap))] bg-scrim data-[state=closed]:pointer-events-none! motion-safe:animate-part-in motion-safe:data-[state=closed]:animate-part-out",
            onTop ? "z-9" : "z-8",
          )}
        />
        <Dialog.Content
          ref={setEl}
          data-slot="sheet"
          data-window=""
          {...(role ? { role } : {})}
          aria-describedby={describedBy}
          onEscapeKeyDown={onEscapeKeyDown}
          onPointerDownOutside={(e) => {
            const press = e.detail.originalEvent;
            if (press === closingTap.current) return e.preventDefault();
            const at = press.target;
            // A tap on a toast action (e.g. Undo) must not dismiss the window even after
            // React unmounts the toast button on click before Radix's deferred touch handler runs
            if (
              at instanceof Element &&
              at.closest('[data-slot="toast"], [data-slot="toast-action"]')
            )
              return e.preventDefault();
            onPointerDownOutside?.(e);
          }}
          // The window itself takes the focus: a focused field would bring the keyboard at once
          onOpenAutoFocus={(e) => {
            e.preventDefault();
            (e.currentTarget as HTMLElement).focus();
          }}
          className={cn(
            "fixed inset-x-0 z-9 m-auto flex h-fit w-window max-w-[calc(100%-2*var(--sp-6))] flex-col overflow-hidden rounded-sheet outline-none data-[state=closed]:pointer-events-none! motion-safe:animate-menu-in motion-safe:data-[state=closed]:animate-part-out",
            className,
          )}
        >
          <DialogScope>{children}</DialogScope>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

/** Small centered window with a SheetHead title bar and scrolling SheetBody (counterpart of Sheet). */
export function Window({
  open,
  onOpenChange,
  title,
  actions,
  children,
  foot,
  onTop,
  className,
  bodyClassName,
  onEscapeKeyDown,
  onPointerDownOutside,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: ReactNode;
  actions?: ReactNode;
  children?: ReactNode;
  foot?: ReactNode;
  onTop?: boolean;
  className?: string;
  bodyClassName?: string;
  onEscapeKeyDown?: ComponentProps<typeof Dialog.Content>["onEscapeKeyDown"];
  onPointerDownOutside?: ComponentProps<typeof Dialog.Content>["onPointerDownOutside"];
}) {
  return (
    <WindowFrame
      open={open}
      onOpenChange={onOpenChange}
      onTop={onTop}
      className={className}
      onEscapeKeyDown={onEscapeKeyDown}
      onPointerDownOutside={onPointerDownOutside}
    >
      <SheetHead title={title} actions={actions} />
      <SheetBody className={bodyClassName}>{children}</SheetBody>
      {foot}
    </WindowFrame>
  );
}

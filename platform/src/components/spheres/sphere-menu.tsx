// Menu of a sphere: a floating card at the bottom of the screen, not the small menu. Target:
// docs/design-reference.md, "Menu of a sphere"; look: styles/sphere-sheets.css.
import { Dialog } from "radix-ui";
import { useState } from "react";
import { Icon } from "~/components/icons/icon";
import { useLargeScreen } from "~/components/shell/use-large-screen";
import { pressedOn, useSheetMove } from "~/components/ui/use-sheet-move";
import { cn } from "~/lib/utils";

export type SphereMenuItem = { id: string; title: string };

export function SphereMenu({
  sphere,
  onClose,
  onEdit,
  onMove,
  canUp,
  canDown,
  onRemove,
}: {
  /** null while the menu is closed */
  sphere: SphereMenuItem | null;
  onClose: () => void;
  onEdit: () => void;
  /** Absent on the sphere screen: it has no order to change */
  onMove?: (delta: -1 | 1) => void;
  canUp?: boolean;
  canDown?: boolean;
  onRemove: () => void;
}) {
  // The name stays on the card while it slides away
  const [shown, setShown] = useState(sphere);
  if (sphere && sphere !== shown) setShown(sphere);
  const large = useLargeScreen();
  const move = useSheetMove(sphere !== null, onClose, !large);

  const row = (
    label: string,
    run: () => void,
    extra?: { disabled?: boolean; danger?: boolean },
  ) => (
    <button
      type="button"
      disabled={extra?.disabled}
      data-danger={extra?.danger ? "" : undefined}
      onClick={() => {
        onClose();
        run();
      }}
    >
      {label}
    </button>
  );
  const title = shown?.title.trim() || "Untitled";

  const body = (
    <>
      <Dialog.Overlay
        ref={move.backdrop}
        data-slot="smenu-scrim"
        className={cn(
          large && "motion-safe:animate-part-in motion-safe:data-[state=closed]:animate-part-out",
        )}
      />
      <Dialog.Content
        ref={move.ref}
        data-slot="smenu"
        className={cn(
          large && "motion-safe:animate-menu-in motion-safe:data-[state=closed]:animate-part-out",
        )}
        onPointerDownOutside={(e) => {
          if (pressedOn(move.sheet, e.detail.originalEvent)) e.preventDefault();
        }}
        aria-describedby={undefined}
        onOpenAutoFocus={(e) => {
          e.preventDefault();
          (e.currentTarget as HTMLElement).focus();
        }}
      >
        <div data-slot="smenu-head">
          <Dialog.Title data-slot="smenu-title">{title}</Dialog.Title>
          <Dialog.Close data-slot="smenu-close" aria-label="Close">
            <Icon name="close" size={14} stroke={1.8} />
          </Dialog.Close>
        </div>
        <div data-slot="smenu-rows">
          {row("Edit sphere", onEdit)}
          {onMove ? (
            <>
              {row("Move up", () => onMove(-1), { disabled: !canUp })}
              {row("Move down", () => onMove(1), { disabled: !canDown })}
            </>
          ) : null}
          {row("Remove sphere", onRemove, { danger: true })}
        </div>
      </Dialog.Content>
    </>
  );

  return (
    <Dialog.Root open={sphere !== null} onOpenChange={(open) => !open && onClose()}>
      {large ? (
        <Dialog.Portal>{body}</Dialog.Portal>
      ) : move.shown ? (
        <Dialog.Portal forceMount>{body}</Dialog.Portal>
      ) : null}
    </Dialog.Root>
  );
}

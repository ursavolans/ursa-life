// Parts of a secondary screen (calendar, notes, habits). The sky has no landscape; Frosted Light adds
// the light of the window. The page is <section data-sec-page="…"> with SecondarySky and
// SecondarySurface (which places [data-slot="sec-head"] above [data-slot="sec-panel"] on phones, and
// inside the top of [data-slot="sec-panel"] on large screens where the sky holds the shared Today header).
// Look: styles/secondary.css, styles/large-screen.css.
import type { ComponentProps, ReactNode } from "react";
import { useLargeScreen } from "~/components/shell/use-large-screen";

export function SecondarySky() {
  return (
    <div data-slot="sec-sky" aria-hidden="true">
      <i data-slot="sec-beam" />
    </div>
  );
}

/**
 * Secondary screen header + glass panel. Keeps the exact phone DOM on phones and Celestial Atlas;
 * on large screens (#889) moves `head` (and optional `extra`) inside the top of `sec-panel` so the
 * sky band stays free for the shared Today header.
 */
export function SecondarySurface({
  head,
  extra,
  children,
}: {
  head: ReactNode;
  extra?: ReactNode;
  children: ReactNode;
}) {
  const large = useLargeScreen();
  if (large) {
    return (
      <div data-slot="sec-panel">
        {head}
        {extra}
        {children}
      </div>
    );
  }
  return (
    <>
      {head}
      {extra}
      <div data-slot="sec-panel">{children}</div>
    </>
  );
}

/** The scrolling content of the panel. */
export function SecondaryScroll(props: ComponentProps<"div">) {
  return (
    <div
      data-slot="sec-scroll"
      // A pull on scrolled content scrolls it back instead of refreshing
      onScroll={(e) =>
        e.currentTarget.toggleAttribute("data-no-ptr", e.currentTarget.scrollTop > 0)
      }
      {...props}
    />
  );
}

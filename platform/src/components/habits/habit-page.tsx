// Page of a habit (#657): how it is kept over the year and the month. "···" opens the form, the
// archive and deleting; a day opens its sheet. A large screen shows the habit beside All habits instead
// (#878). Target: docs/design-reference.md, "Habit page". Look: styles/habit-page.css.
import { useEffect, useRef } from "react";
import { CloudNotice } from "~/components/cloud-notice";
import { useHabitView } from "~/components/habits/habit-view";
import { Icon } from "~/components/icons/icon";
import { SecondaryScroll, SecondarySky, SecondarySurface } from "~/components/shell/secondary-sky";
import { useGoBack } from "~/components/shell/use-go-back";
import { Round } from "~/components/ui/button";

export function HabitPage({ habitId }: { habitId: string }) {
  const goBack = useGoBack("/menu");
  const view = useHabitView(habitId);

  // Deleted here or on another device: back to the previous screen
  const seen = useRef(false);
  const { found, loaded } = view;
  useEffect(() => {
    if (found) seen.current = true;
    else if (seen.current && loaded) {
      seen.current = false;
      goBack();
    }
  }, [found, loaded, goBack]);

  return (
    <section aria-label="Habit" data-sec-page="habit" data-tint="" style={view.tint}>
      <SecondarySky />
      <SecondarySurface
        head={
          <div data-slot="sec-head">
            <Round aria-label="Back" onClick={goBack}>
              <Icon name="back" size={20} stroke={1.9} />
            </Round>
            {view.more}
          </div>
        }
        extra={view.heading ?? <div data-slot="habit-title" />}
      >
        <SecondaryScroll>
          <CloudNotice colls={["habits", "habitMarks", "goals", "spheres"]} />
          {view.goals}
          {view.calendar}
        </SecondaryScroll>
      </SecondarySurface>
      {view.sheets}
    </section>
  );
}

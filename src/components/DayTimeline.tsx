import type { Verdict } from "../lib/forecastVerdicts";
import "./DayTimeline.css";

type Props = {
  hours: string[];
  activeHours: string[];
  verdict?: Verdict;
};

export function DayTimeline({ hours, activeHours, verdict }: Props) {
  const active = new Set(activeHours);

  return (
    <div className="day-timeline">
      {hours.map((hour) => (
        <span
          key={hour}
          className="day-timeline__segment"
          data-verdict={verdict && active.has(hour) ? verdict : undefined}
        />
      ))}
    </div>
  );
}

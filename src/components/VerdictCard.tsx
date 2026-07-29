import { Thermometer, TriangleAlert, Waves, WavesArrowDown, Wind } from "lucide-react";
import { formatHour, formatInterval, formatRange, roundRange } from "../lib/format";
import type { Verdict, VerdictGroup } from "../lib/forecastVerdicts";
import { DayTimeline } from "./DayTimeline";
import { Value } from "./Value";
import "./VerdictCard.css";

const LABELS: Record<Verdict, string> = {
  good: "Good for classes",
  "low-tide": "Low tides",
  "not-good": "Not ready to commit",
};

type Props = {
  group: VerdictGroup;
  hours: string[];
};

export function VerdictCard({ group, hours }: Props) {
  const [primary] = group.intervals;

  return (
    <article className="verdict-card" data-verdict={group.verdict}>
      <header className="verdict-card__heading">
        <p className="verdict-card__label">{LABELS[group.verdict]}</p>
        <p className="verdict-card__time">{formatInterval(primary)}</p>
      </header>

      <DayTimeline hours={hours} activeHours={group.hours} verdict={group.verdict} />

      {group.verdict === "not-good" ? (
        <p className="verdict-card__row verdict-card__row--warning">
          <TriangleAlert className="verdict-card__icon" aria-hidden />
          <span>
            Forecasts vary after {formatHour(group.hours[0])}, with wind ranging from{" "}
            <Value>{String(group.wind.min)}</Value> to <Value>{String(group.wind.max)}</Value> kn
            across the different forecasts.
          </span>
        </p>
      ) : (
        <div className="verdict-card__details">
          <p className="verdict-card__row">
            <Wind className="verdict-card__icon" aria-hidden />
            <Value>
              {`${formatRange(group.wind)} kn wind · +${formatRange(group.gustGap)} gust gap`}
            </Value>
          </p>
          <p className="verdict-card__row">
            <Waves className="verdict-card__icon" aria-hidden />
            <Value>{`${formatRange(group.wave)}m waves`}</Value>
          </p>
          <p className="verdict-card__row">
            <WavesArrowDown className="verdict-card__icon" aria-hidden />
            <Value>{`${formatRange(group.tide)} m tide`}</Value>
          </p>
          <p className="verdict-card__row">
            <Thermometer className="verdict-card__icon" aria-hidden />
            <Value>{`${formatRange(roundRange(group.temp))} °C`}</Value>
          </p>
        </div>
      )}
    </article>
  );
}

import { ChevronDown, Clock } from "lucide-react";
import type { HourReading, VerdictGroup } from "../lib/forecastVerdicts";
import { HourlyForecast } from "./HourlyForecast";
import { VerdictCard } from "./VerdictCard";
import "./Forecast.css";

type Props = {
  verdictGroups: VerdictGroup[];
  hourlyReadings: HourReading[];
  hours: string[];
  lastUpdatedLabel: string;
  detailsExpanded: boolean;
  onDetailsToggle: () => void;
};

export function Forecast({
  verdictGroups,
  hourlyReadings,
  hours,
  lastUpdatedLabel,
  detailsExpanded,
  onDetailsToggle,
}: Props) {
  return (
    <section className="forecast">
      <div className="forecast__windows">
        {verdictGroups.map((group) => (
          <VerdictCard key={group.verdict} group={group} hours={hours} />
        ))}
      </div>

      <footer className="forecast__footer">
        <p className="forecast__updated">
          <Clock className="forecast__clock" aria-hidden />
          Last updated {lastUpdatedLabel}
        </p>
        <button
          type="button"
          className="forecast__toggle"
          onClick={onDetailsToggle}
          aria-expanded={detailsExpanded}
          aria-controls="forecast-details"
        >
          {detailsExpanded ? "Hide details" : "View details"}
          <ChevronDown
            className="forecast__caret"
            data-expanded={detailsExpanded}
            aria-hidden
          />
        </button>
      </footer>

      <div
        id="forecast-details"
        className="forecast__disclosure"
        data-expanded={detailsExpanded}
      >
        <div className="forecast__disclosure-inner">
          <HourlyForecast readings={hourlyReadings} />
        </div>
      </div>
    </section>
  );
}

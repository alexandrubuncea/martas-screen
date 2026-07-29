import { Thermometer, Waves, WavesArrowDown, Wind } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { formatHour, formatRange, roundRange } from "../lib/format";
import type { HourReading } from "../lib/forecastVerdicts";
import { Value } from "./Value";
import "./HourlyForecast.css";

type Row = {
  icon: LucideIcon;
  label: string;
  value: (reading: HourReading) => string;
};

const ROWS: Row[] = [
  { icon: Wind, label: "Wind (knots)", value: (r) => formatRange(r.wind) },
  { icon: Wind, label: "Gusts (knots)", value: (r) => formatRange(r.gust) },
  { icon: Waves, label: "Waves (m)", value: (r) => formatRange(r.wave) },
  { icon: WavesArrowDown, label: "Tide (m)", value: (r) => `${r.tideM}` },
  {
    icon: Thermometer,
    label: "Temp. (°C)",
    value: (r) => formatRange(roundRange(r.temp)),
  },
];

export function HourlyForecast({ readings }: { readings: HourReading[] }) {
  return (
    <div className="hourly-forecast">
      <div className="hourly-forecast__labels">
        <div className="hourly-forecast__spacer" />
        {ROWS.map(({ icon: Icon, label }) => (
          <p className="hourly-forecast__label" key={label}>
            <Icon className="hourly-forecast__icon" aria-hidden />
            {label}
          </p>
        ))}
      </div>

      {readings.map((reading) => (
        <div className="hourly-forecast__hour" data-verdict={reading.verdict} key={reading.hour}>
          <p className="hourly-forecast__heading">{formatHour(reading.hour, true)}</p>
          {ROWS.map(({ label, value }) => (
            <p className="hourly-forecast__cell" key={label}>
              <Value>{value(reading)}</Value>
            </p>
          ))}
        </div>
      ))}
    </div>
  );
}

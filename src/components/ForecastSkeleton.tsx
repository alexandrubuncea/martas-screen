import { Thermometer, Waves, WavesArrowDown, Wind } from "lucide-react";
import { DayTimeline } from "./DayTimeline";
import "./ForecastSkeleton.css";

const DETAIL_ICONS = [Wind, Waves, WavesArrowDown, Thermometer];
const CARD_COUNT = 3;

/**
 * Mirrors Forecast's structure and reuses its classes, so values land in
 * place when the forecast resolves and nothing shifts.
 */

export function ForecastSkeleton({ hours }: { hours: string[] }) {
  return (
    <section className="forecast" aria-busy="true">
      <div className="forecast__windows">
        {Array.from({ length: CARD_COUNT }, (_, index) => (
          <article className="verdict-card" key={index}>
            <header className="verdict-card__heading">
              <span className="skeleton-line skeleton-line--base">
                <span className="skeleton skeleton--label" />
              </span>
              <span className="skeleton-line skeleton-line--2xl">
                <span className="skeleton skeleton--time" />
              </span>
            </header>

            <DayTimeline hours={hours} activeHours={[]} />

            <div className="verdict-card__details">
              {DETAIL_ICONS.map((Icon, index) => (
                <p className="verdict-card__row" key={index}>
                  <Icon className="verdict-card__icon" aria-hidden />
                  <span className="skeleton-line skeleton-line--base">
                    <span className="skeleton skeleton--detail" />
                  </span>
                </p>
              ))}
            </div>
          </article>
        ))}
      </div>

      <footer className="forecast__footer">
        <span className="forecast__updated">
          <span className="skeleton skeleton--footer" />
        </span>
        <span className="forecast__toggle">
          <span className="skeleton skeleton--footer" />
        </span>
      </footer>

      <div className="forecast__disclosure" />
    </section>
  );
}

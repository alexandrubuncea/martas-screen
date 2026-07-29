import { RefreshCw } from "lucide-react";
import windError from "../assets/wind-error.png";
import "./ErrorCard.css";

export function ErrorCard({ onRetry }: { onRetry: () => void }) {
  return (
    <section className="forecast">
      <div className="error-card">
        <img className="error-card__illustration" src={windError} alt="" />

        <div className="error-card__text">
          <p className="error-card__title">Must be the wind</p>
          <p>Something went wrong while loading the data. Please try again.</p>
        </div>

        <button type="button" className="error-card__retry" onClick={onRetry}>
          <RefreshCw className="error-card__icon" aria-hidden />
          Try again
        </button>
      </div>
    </section>
  );
}

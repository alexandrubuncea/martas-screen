import { useEffect, useRef, useState } from "react";
import { ErrorCard } from "./components/ErrorCard";
import { Forecast } from "./components/Forecast";
import { ForecastSkeleton } from "./components/ForecastSkeleton";
import { Header } from "./components/Header";
import { forecast } from "./data";
import type { AtmoPoint, Forecast as ForecastData, ForecastUpdate, WavePoint } from "./data/types";
import { formatRelativeTime } from "./lib/format";
import { loadForecast, subscribeToForecast } from "./lib/forecast";
import { groupByVerdict, readHours, toWindows } from "./lib/forecastVerdicts";
import "./App.css";

/**
 * Single-spot app: which beach this is, and how long the day runs, are fixed
 * properties of the product rather than part of the forecast payload. Knowing
 * them up front lets the header and the skeleton render before data arrives.
 */
const SPOT_NAME = forecast.spot.name;
const HOURS = forecast.hours;

/**
 * The feed pushes a revision every 2.5s. Tomorrow's forecast does not actually
 * change that fast, and recomputing at feed rate makes the screen twitch while
 * she's reading it — so revisions are buffered and applied on this beat.
 */
const FLUSH_INTERVAL_MS = 5_000;

/**
 * `?fail` makes the first load reject so the error state is reachable without
 * editing code. Retrying then succeeds, which is the path worth demonstrating.
 */
const FAIL_FIRST_LOAD = new URLSearchParams(window.location.search).has("fail");

type ForecastState =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; forecast: ForecastData; updatedAt: number };

/**
 * A revision names one model, one hour, one field and a new number. These
 * handle the fields the feed can send, so an unrecognised one is ignored rather
 * than guessed at.
 */
function patchAtmo(point: AtmoPoint, update: ForecastUpdate): AtmoPoint {
  switch (update.field) {
    case "windAvgKn":
      return { ...point, windAvgKn: update.value };
    case "gustKn":
      return { ...point, gustKn: update.value };
    default:
      return point;
  }
}

function patchWave(point: WavePoint, update: ForecastUpdate): WavePoint {
  return update.field === "waveHeightM" ? { ...point, waveHeightM: update.value } : point;
}

/** A new forecast with one number replaced — never mutates the old one. */
function applyUpdate(current: ForecastData, update: ForecastUpdate): ForecastData {
  if (update.kind === "atmospheric") {
    const points = current.atmospheric[update.modelId];
    if (!points) return current;

    return {
      ...current,
      atmospheric: {
        ...current.atmospheric,
        [update.modelId]: points.map((point) =>
          point.hour === update.hour ? patchAtmo(point, update) : point,
        ),
      },
    };
  }

  const points = current.wave[update.modelId];
  if (!points) return current;

  return {
    ...current,
    wave: {
      ...current.wave,
      [update.modelId]: points.map((point) =>
        point.hour === update.hour ? patchWave(point, update) : point,
      ),
    },
  };
}

export default function App() {
  const [state, setState] = useState<ForecastState>({ status: "loading" });
  const [detailsExpanded, setDetailsExpanded] = useState(false);
  const [currentTime, setCurrentTime] = useState(() => Date.now());
  const [loadAttempt, setLoadAttempt] = useState(0);
  const pendingUpdates = useRef<ForecastUpdate[]>([]);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(Date.now()), 30_000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    let cancelled = false;

    loadForecast({ fail: FAIL_FIRST_LOAD && loadAttempt === 0 })
      .then((loaded) => {
        if (!cancelled) setState({ status: "ready", forecast: loaded, updatedAt: Date.now() });
      })
      .catch(() => {
        if (!cancelled) setState({ status: "error" });
      });

    return () => {
      cancelled = true;
    };
  }, [loadAttempt]);

  useEffect(() => {
    if (state.status !== "ready") return;

    const stop = subscribeToForecast((update) => {
      pendingUpdates.current.push(update);
    });

    const flush = setInterval(() => {
      if (pendingUpdates.current.length === 0) return;

      const updates = pendingUpdates.current;
      pendingUpdates.current = [];

      setState((current) =>
        current.status === "ready"
          ? {
              ...current,
              forecast: updates.reduce(applyUpdate, current.forecast),
              updatedAt: Date.now(),
            }
          : current,
      );
    }, FLUSH_INTERVAL_MS);

    return () => {
      stop();
      clearInterval(flush);
    };
  }, [state.status]);

  const hourlyReadings = state.status === "ready" ? readHours(state.forecast) : null;
  const verdictGroups = hourlyReadings
    ? groupByVerdict(toWindows(hourlyReadings), hourlyReadings)
    : null;

  return (
    <div className="app">
      <Header spotName={SPOT_NAME} />

      {state.status === "loading" && <ForecastSkeleton hours={HOURS} />}

      {state.status === "error" && (
        <ErrorCard
          onRetry={() => {
            setState({ status: "loading" });
            setLoadAttempt((n) => n + 1);
          }}
        />
      )}

      {state.status === "ready" && verdictGroups && hourlyReadings && (
        <Forecast
          verdictGroups={verdictGroups}
          hourlyReadings={hourlyReadings}
          hours={state.forecast.hours}
          lastUpdatedLabel={formatRelativeTime(state.updatedAt, currentTime)}
          detailsExpanded={detailsExpanded}
          onDetailsToggle={() => setDetailsExpanded((open) => !open)}
        />
      )}
    </div>
  );
}

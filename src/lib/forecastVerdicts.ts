import type { AtmoPoint, Forecast, TidePoint, WavePoint } from "../data/types";

/**
 * Marta's rules. None of these are derivable from the forecast itself — they
 * describe her spot and her beginners, and would be per-school config in a
 * real product.
 */
const MIN_WIND_KN = 12;
const MAX_WIND_KN = 25;
const MAX_GUST_GAP_KN = 8;
const MAX_WAVE_M = 1;

/**
 * The data flags a single hour as the low, but a sandbar doesn't surface for
 * exactly sixty minutes. Hours within this much of the flagged low count as
 * exposed too — 0.3 m and 0.4 m are the same call.
 */
const LOW_TIDE_TOLERANCE_M = 0.2;

export type Verdict = "good" | "low-tide" | "not-good";

export type Range = { min: number; max: number };

export type HourReading = {
  hour: string;
  verdict: Verdict;
  wind: Range;
  gust: Range;
  gustGap: Range;
  wave: Range;
  temp: Range;
  tideM: number;
};

export type Window = {
  verdict: Verdict;
  hours: string[];
};

function rangeOf(values: number[]): Range {
  return { min: Math.min(...values), max: Math.max(...values) };
}

function atHour<T extends { hour: string }>(points: T[], hour: string): T {
  return points.find((p) => p.hour === hour)!;
}

/** A model considers the hour teachable when wind and gust gap are both in range. */
function windIsTeachable(p: AtmoPoint): boolean {
  return (
    p.windAvgKn >= MIN_WIND_KN &&
    p.windAvgKn <= MAX_WIND_KN &&
    p.gustKn - p.windAvgKn <= MAX_GUST_GAP_KN
  );
}

function waveIsTeachable(p: WavePoint): boolean {
  return p.waveHeightM <= MAX_WAVE_M;
}

/**
 * Only unanimity earns "good": every model has to call the hour teachable.
 * Everything else is "not-good" — named literally, because it covers two
 * different situations: models disagreeing, and models agreeing the hour is
 * unrunnable. Both mean "don't commit". See the README for what that costs.
 */
function verdictFor(
  atmo: AtmoPoint[],
  wave: WavePoint[],
  tide: TidePoint,
  lowTideM: number,
): Verdict {
  if (tide.tideM <= lowTideM + LOW_TIDE_TOLERANCE_M) return "low-tide";

  const teachable = atmo.every(windIsTeachable) && wave.every(waveIsTeachable);
  return teachable ? "good" : "not-good";
}

export function readHours(forecast: Forecast): HourReading[] {
  const atmoModels = Object.values(forecast.atmospheric);
  const waveModels = Object.values(forecast.wave);
  const low = forecast.tide.find((point) => point.extreme === "low");
  const lowTideM = low ? low.tideM : -Infinity;

  return forecast.hours.map((hour) => {
    const atmo = atmoModels.map((points) => atHour(points, hour));
    const wave = waveModels.map((points) => atHour(points, hour));
    const tide = atHour(forecast.tide, hour);

    return {
      hour,
      verdict: verdictFor(atmo, wave, tide, lowTideM),
      wind: rangeOf(atmo.map((p) => p.windAvgKn)),
      gust: rangeOf(atmo.map((p) => p.gustKn)),
      gustGap: rangeOf(atmo.map((p) => p.gustKn - p.windAvgKn)),
      wave: rangeOf(wave.map((p) => p.waveHeightM)),
      temp: rangeOf(atmo.map((p) => p.tempC)),
      tideM: tide.tideM,
    };
  });
}

/** Consecutive hours sharing a verdict become one window. */
export function toWindows(readings: HourReading[]): Window[] {
  return readings.reduce<Window[]>((windows, reading) => {
    const current = windows[windows.length - 1];
    if (current?.verdict === reading.verdict) {
      current.hours.push(reading.hour);
    } else {
      windows.push({ verdict: reading.verdict, hours: [reading.hour] });
    }
    return windows;
  }, []);
}

export type VerdictGroup = {
  verdict: Verdict;
  /** Each entry is one run of consecutive hours; a verdict can recur in the day. */
  intervals: string[][];
  hours: string[];
  wind: Range;
  gustGap: Range;
  wave: Range;
  tide: Range;
  temp: Range;
};

function mergeRanges(ranges: Range[]): Range {
  return {
    min: Math.min(...ranges.map((r) => r.min)),
    max: Math.max(...ranges.map((r) => r.max)),
  };
}

/**
 * One card per verdict, in the order each first occurs. Metrics are the union
 * across every hour in the group — safe, because hours with a different verdict
 * live in a different card.
 */
export function groupByVerdict(windows: Window[], readings: HourReading[]): VerdictGroup[] {
  const byHour = new Map(readings.map((r) => [r.hour, r]));
  const intervalsByVerdict = new Map<Verdict, string[][]>();

  for (const window of windows) {
    const intervals = intervalsByVerdict.get(window.verdict) ?? [];
    intervals.push(window.hours);
    intervalsByVerdict.set(window.verdict, intervals);
  }

  return [...intervalsByVerdict].map(([verdict, intervals]) => {
    const hours = intervals.flat();
    const grouped = hours.map((hour) => byHour.get(hour)!);
    return {
      verdict,
      intervals,
      hours,
      wind: mergeRanges(grouped.map((r) => r.wind)),
      gustGap: mergeRanges(grouped.map((r) => r.gustGap)),
      wave: mergeRanges(grouped.map((r) => r.wave)),
      tide: rangeOf(grouped.map((r) => r.tideM)),
      temp: mergeRanges(grouped.map((r) => r.temp)),
    };
  });
}

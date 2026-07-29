# Marta's Screen

A one-screen forecast that helps a kitesurf instructor decide when to run
tomorrow's beginner lessons at Playa Larga.

- **Time spent:** approximately 3.5 hours.

- **Figma:** https://www.figma.com/design/oRVGc1wB4JNCbmF0fppoh7/Marta-s-Screen?node-id=1-83&t=OKxsM2pqnZSICASq-1 (data is just as a placeholder in Figma)

> Figma was used to explore the layout and key states rather than as a final
> specification, so its forecast values are illustrative. I continued iterating
> with the provided data in code, and the live implementation includes the more
> detailed behaviour and final design decisions.

## How to run

Requires Node 20.19+ and pnpm.

```bash
pnpm install
pnpm dev
```

Other commands: `pnpm build`, `pnpm lint`, and `pnpm typecheck`.

Add `?fail=1` to the URL to test the error and retry flow.

## Approach

The main screen gives Marta three answers:

- when conditions are suitable for classes
- when low tide removes the lesson zone
- when conditions are unsuitable or too uncertain to commit

Each card uses the same timeline, making the usable and unusable parts of the
day easy to compare. Marta can expand the hourly table when she wants to inspect
the forecast in more detail.

Where forecasts disagree, I show the range in familiar units rather than model
names. For example, `12-20 kn` communicates the uncertainty without requiring
Marta to understand the forecasting models.

Live updates are buffered and applied every five seconds. The loading state uses
the same structure as the finished cards, which helps keep the layout stable
while data loads or changes.

When a value changes, the new number briefly fades and settles into place. This makes updates noticeable without interrupting Marta while she is reading. The motion is kept short and is disabled for users who prefer reduced motion.

## What I used from the forecast

- **Average wind:** To check whether conditions stay within Marta's 12-25 kn
  teaching range.
- **Gusts:** Shown as the gap above average wind, because steadiness matters more
  to Marta than the gust value alone.
- **Wave height:** To identify conditions where beginners would struggle to
  stand or walk out.
- **Tide:** To show when the sandbar makes the lesson zone unavailable.
- **Temperature:** Included for wetsuit planning, but not used in the go / no-go
  decision.
- **Forecast agreement:** Values from different forecasts are combined into
  ranges. A window is marked as suitable only when all forecasts remain within
  the teaching limits.

## What I left out

- **Model names and individual model readings:** Marta does not use these to
  make her decision, so the UI shows their combined range instead.
- **Wind direction:** Marta does not use this to make her decision.
- **Cloud, rain, and wave period:** Rain is irrelevant to her decision, while
  cloud and wave period do not change the beginner lesson rules in the brief.
- **Spot note:** Marta already knows her own beach, so repeating that it is a
  beginner lesson zone would not help her decide. The actionable part of the
  note, the sandbar becoming unavailable at low tide, is already communicated
  by the low-tide card.

## Assumptions

The wind limits of 12-25 kn and the wave limit of 1 m come directly from Marta's
rules. I introduced two thresholds that were not defined precisely in the
brief:

- A maximum gust gap of **8 kn**, based on the given good and unsafe examples.
- Hours up to **0.2 m above the marked daily minimum** are treated as low tide.
  The forecast marks 1 PM at 0.3 m as the minimum; this also includes 12 PM and
  2 PM at 0.4 m. I used a small tolerance because the sandbar would not
  realistically become unusable for only the single hour marked as the daily
  low.

## Trade-offs

For the purpose of this home task, `not-good` combines two situations:
forecasts disagreeing and forecasts agreeing that conditions are unsafe. In
both cases, the immediate answer is "don't commit," which keeps the screen to
three clear states for the provided data.

In a real-world scenario, I would treat these as different decisions. An unsafe forecast
should give Marta a confident "cancel" answer, while an uncertain forecast
should explain what is unclear and when she should check again. It may also be
useful to identify whether the uncertainty comes from wind, gusts, or waves
instead of presenting every uncertain window in the same way.

I would also add an explicit "no suitable windows tomorrow" state and tests
around the verdict logic.

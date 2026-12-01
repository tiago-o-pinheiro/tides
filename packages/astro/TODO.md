# @tides/astro — TODO

Future work for the astro package, to revisit when v1 ships and we move into v1.5 / v2 territory.

## Fork and extend `circular-natal-horoscope-js`

Clone the upstream lib (https://github.com/0xStarcat/CircularNatalHoroscopeJS), maintain it under our own scope (e.g. `@tides/circular-natal-horoscope`), and extend it with:

- Tighter TypeScript types — many fields surface as `any` today and we cast inline in `get-sky.ts`. A typed fork removes the casts.
- Direct exposure of additional ephemeris data we currently throw away: planets (Mercury, Venus, Mars, Jupiter, Saturn), houses, ascendant, retrogrades, aspects.
- A leaner build — the lib pulls in `moment` + `moment-timezone` + `tz-lookup`. For RN bundle size, replace `moment-timezone` with `Intl.DateTimeFormat` or a smaller TZ lib.
- Optional: precomputed phase-name bucketing (so consumers don't redo `(moonLon - sunLon + 360) % 360` every time).

## Expand `getSky` once the fork is in place

- Return planets array, houses, ascendant, transits.
- Add `getTransits(natal, currentDate)` for "what's the sky doing relative to your birth chart right now".

## Hermes / RN runtime canary

The lib has been verified to typecheck and to compute correctly under Bun (V8). It hasn't been verified yet inside Hermes via Metro on a real device or simulator. First time someone runs `expo start` and opens the Today screen is the implicit smoke test. If Hermes chokes (e.g. on `moment` internals), the fix is one of:

1. Patch the broken bit via a small shim in `get-sky.ts`.
2. Pin a Hermes-friendly version of `moment` via overrides in the root `package.json`.
3. Drop to direct astronomy math (Meeus approximation, ~30 lines) for just Sun/Moon longitudes — last resort.

## Time-of-day windows

Current windows (5–11 morning, 11–17 noon, 17–21 evening, 21–5 night) are guesses. After living with them for a week, revisit. Mediterranean light has very specific tonal shifts; the buckets may want to align with civil twilight rather than wall-clock hours.

## Eclipse detection (deferred from Phase 4c)

Phase 4c stubs `isEclipse: false` for every detected lunation. Real eclipse classification needs the lunar nodes' positions: a new/full moon is an eclipse when within ~12° of the lunar nodes (closer for partial vs total). The `circular-natal-horoscope-js` lib does not surface node ephemeris by default; either patch the lib (see fork plan above) or compute mean nodes via a Meeus approximation (~20 lines, well-known formula). A v1.5 enhancement — without it, the `lunar-event-on-natal` family drops at the standard ±2-day window instead of the eclipse-grade ±7-day window.

## Mercury retrograde station boundary detection (deferred from Phase 4c)

Phase 4c passes `mercuryStation: null` so the `mercury-retrograde` template family does not fire at v1. Detecting the 5 stations (`pre-shadow` / `stationing-rx` / `mid-rx` / `stationing-direct` / `post-shadow`) requires a ±N-day ephemeris sweep checking Mercury's daily velocity for sign-flips and zero-crossings near a station. Cleanest implementation: a `getMercuryStation(now: Date, lat: number, lng: number): RetrogradeStation | null` helper that runs `getTransitSnapshot` over a ±50-day window and classifies. Lower-effort alternative: hardcode the three published Rx windows per year (NASA / astrology almanacs publish them) and classify by simple date math.

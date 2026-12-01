---
tags: [architecture, product]
---

# Written Light & Place

**Every new entry remembers the light it was written in and, coarsely, the city.** Journey closes each moment with one quiet line — *written at dusk* — and an anniversary from another city names the city: *"Last week, in London, you added…"*. Both describe and claim nothing, so they are honest from the first entry. Built in PR #191 (2026-10-09), feature 01 Parts B and C of the v1.1 cycle, on top of the [[Weather Anchoring|location fix]] in PR #190, which is what makes an entry's location trustworthy in the first place.

Spec: `.claude/new-features/01-journaling-prompts-and-light.md` (Parts B, C), the astronomy in `specs/light-bucket.md` (astrologer-ruled), the UI in `specs/design.md`, copy in `specs/copy.md` §9–§12. **The code wins over the spec where they differ.**

## The one rule both fields share: only from a final live anchor

Light and place are stored **only alongside a final live anchor** — coordinates present **and** `weatherFixAgeMs` ≤ `LIVE_ANCHOR_MAX_FIX_AGE_MS` (30 min), the same `isFinalLiveAnchor` predicate that decides weather finality. With no live fix, **nothing** is stored: an entry never claims a light or a place it wasn't written in. The spec's alternative (store the profile's fallback place, marked not-live) was rejected for that reason. The server enforces it in `_written-where.ts` → `writtenWhereFields`; the client never sends either field without a live fix.

## The light — `SunLightBucket`

`packages/astro/src/sun-light-bucket.ts`. `sunLightBucket(at, lat, lng)` classifies **one instant** by the Sun's altitude:

| geometric altitude of the Sun's centre | bucket |
|---|---|
| ≥ **+6°** (`FULL_LIGHT_ALTITUDE_DEG`) | `full-light` |
| < **−6°** (`DARK_ALTITUDE_DEG`) | `dark` |
| between | `dawn` if the hour angle is negative (Sun climbing), else `dusk` |

- **±6°, geometric, centre of the disc, no refraction** — the convention civil twilight is defined in. The −6° edge *is* civil dawn and civil dusk, so the words are bounded by their own astronomical definitions; +6° is roughly where light stops reading as the edge of the day (~9 air masses). The band is symmetric on purpose: EN *dusk* leans after sunset, ES *atardecer* and PT *entardecer* lean before it, and a symmetric band keeps each word true for its own half.
- **Morning and evening are split by hour angle, never by the clock.** Solar noon in Spain falls around 14:00 in summer, and in Tromsø on 21 December the band flips dawn → dusk at 11:44 local.
- **It returns `null` only for input no sky can be computed for**: an invalid date, non-finite coordinates, |lat| ≥ 90. Polar day, polar night and white nights all yield a bucket, because altitude exists at every instant — the spec's NaN worry applied to code that computes boundary *times*, which this does not. (Tromsø in June never reaches `dark`; Svalbard in deep winter is only `dark`. Both true to the light.)
- **Named `SunLightBucket`**, not `LightBucket`: `@tides/astro` already exports `FeltLightBucket` (`dark | thin | half | full`) for the **Moon**, and a second "light bucket" containing `'dark'` invites the wrong import. The wire field stays `lightBucket`.
- **`dawn`, not `before-dawn`.** The planning doc said "before dawn", which is false for the whole band (by −6° the light has come). It was renamed before anything shipped, because once a value is on the wire and in a column, renaming it is a breaking change.
- **83 reference fixtures** (Barcelona, São Paulo, Manaus, Oslo, Tromsø at both solstices, generated from an external ephemeris) pass within ±0.05°, plus four sweep invariants.

**Computed on the client, at capture, from the entry's own live fix** (`lib/written-where.ts`) — never at outbox replay: an entry written offline at dusk and synced at night is still a dusk entry. A late fix re-anchor computes it at the **original** capture instant.

### One solar model

`sunLightBucket` needs the equation of time, which only the NOAA/Meeus series had. So PR #191 extracted `solar-state.ts` — one declination / EoT function, one −0.833° horizon, one polar rule — shared by `solarEventsFor`, `daylightHours` / `daylightTrend` and the new helper, and **retired the `daylight.ts` cosine model**. This deliberately reverses the earlier "do not merge them" warning in [[Astrology Engine]]; the reasoning and the re-verified consumers are recorded there.

## The place

**Four additive, nullable columns on `MoodEntry`** (migration `20261009120000_add_mood_entry_written_light_and_place`, no defaults, no backfill): `lightBucket TEXT`, `placeLabel TEXT`, `placeLat DOUBLE PRECISION`, `placeLng DOUBLE PRECISION`.

- **`placeLabel`** is the city the entry flow already resolves by on-device reverse geocoding (`anchorSessionLabel()`, live source only), trimmed and capped at 120 characters (`PLACE_LABEL_MAX_LENGTH`). There is no server-side geocoding.
- **Coordinates are rounded server-side to 2 decimals (~1 km)** (`roundPlaceCoord`) from the `weatherLat/Lng` the entry already sends — coarse on purpose, matching Android's `ACCESS_COARSE_LOCATION` posture. Rounding moves the Sun's altitude by at most ~0.01°, so a server recompute would agree with the client's bucket except within seconds of a boundary; the client's value wins.
- **The city wait is bounded by the existing 1 500 ms save grace.** If the fix is on time but the city is late, the entry keeps its light and gets no place — rare, and the honest default.
- **A late fix** (the PR #190 re-anchor) also sends `lightBucket` and the live `placeLabel`, and the server stores both with rounded coordinates.

### Anniversary place framing

`lib/anniversary-place.ts`. When a resurfaced entry has a place **other than where the user is now**, the anniversary face names it, using the existing week / month / year intervals only (a 3-month interval was not added):

- EN *"Last week, in London, you added…"* · ES *"La semana pasada, en London, añadiste…"* · PT-BR uses the **dateline** form, *"London, semana passada — você adicionou…"*, so a geocoded label never meets a preposition that needs a contraction.
- **"Same place" is decided by distance** — within 30 km (`isSamePlace`) whenever the profile has coordinates, because geocoders name one city two ways (Lisboa / Lisbon). Matching the city name, ignoring accents and case, is only the fallback. Same city as now → no place: "in Barcelona" every time would be noise.
- The modal's visible title is unchanged; the screen-reader label opens with `journey.special.anniversary.title.place.*` (*"how it felt in London, a week ago"*).
- **A city over 25 characters keeps the plain face line**, but the place is still spoken. A width-budget spec holds the face per design §4.3.

### The Journey light line

One line at the foot of the moment on `EntryCard`: `written at dusk` when the moment has words, `at dusk` when it was saved empty (`journey.entry.light-bucket.{written|plain}.{full-light|dusk|dark|dawn}`). `heldPlace` 14/20, `text.secondary`, one line, 1.4 ceiling; it joins the card's a11y label. No bucket → nothing renders and the card is unchanged — older entries, location off. **No place line on the card**: that is a later designer decision. No numbers, no twilight jargon, no golden or blue hour.

## Contract and backward compatibility (Android 1.1 is live)

- **Requests**: two new **optional** fields on create and on the re-anchor PATCH — `lightBucket` (enum) and `placeLabel` (1–120 chars). Router-level specs inject the **exact 1.1 create and re-anchor bodies** through Fastify/ajv; both validate and reach the use-case untouched.
- **A 1.1 client never sends either field, so the server stores nothing new for it.** That also keeps the 1.1 build's in-app line *"We do not keep a location history"* true for 1.1 users.
- **Responses only gain fields.** A legacy row encodes to exactly the 12 keys 1.1 reads; a row with light and place adds exactly `lightBucket`, `placeLabel`, `placeLat`, `placeLng`. A stored bucket the server doesn't recognise is **omitted** rather than failing the encode, and a half-stored place is omitted entirely.
- **Export** (`GET /me/export`) carries the four fields (Art. 15).
- **Deploy order:** server first. An older server would ignore the fields anyway, since TypeBox objects allow extra properties.

## The Settings › Location aside changed

`you.sky.location.aside` was *"Used for the sky and weather where you are. We do not keep a location history."* — which per-entry place makes false. Rewritten in all three locales (copy §12.3): EN *"…Each entry also keeps roughly where it was written, so ${appName} can show you the city when it returns."* The PT-BR version was authored without `${appName}`, so `locale-key-parity.spec` now lets that one key omit it in pt-br only (the variable is app-filled, so nothing can leak).

⚠️ **Privacy policy §3.4 was not changed** — Tiago decided to skip it, on the grounds that users already consented to location. The spec's recommendation stands on record: §3.4's lawful basis is *contract*, and it describes a single **current** location, while a per-entry place kept for anniversaries is a location history with a new purpose (Art. 13). `design.md` §14.1 asks `tides-legal` to look at the mismatch, and the [[Legal & Privacy|dreams privacy draft]] says to fold a per-entry place paragraph into the same leading version if one is published. Until then the in-app aside discloses more than the policy does, which is the recoverable direction.

## Out of scope

Backfilling old entries (no location was stored, and guessing would be dishonest), precise coordinates or addresses, maps or a "places you've been" view, trip counts, the city on any share card (still banned — never a name, city or sign), changing the frozen pattern manifest to use the bucket instead of `isDay` (a follow-up that needs a new manifest version).

## Scalability posture

Pure client compute; the server stores one short enum and three small nullable fields per entry. No per-user server work, no AI call, no batch. Flat at 1,000+ users.

Related: [[Weather Anchoring]] · [[Daily Journaling Prompts]] · [[Astrology Engine]] · [[Offline Outbox & Sync]] · [[Server]] · [[Legal & Privacy]]
Source: PR #191, `packages/astro/src/sun-light-bucket.ts`, `packages/astro/src/solar-state.ts`, `apps/server/src/modules/mood-entry/use-cases/_written-where.ts`, `apps/mobile/src/modules/tides/lib/{written-where,anniversary-place,place-label}.ts`

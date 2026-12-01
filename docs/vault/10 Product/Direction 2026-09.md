---
tags: [product, decision, direction]
---

# Direction 2026-09 — the almanac of you under the sky

> Extended on 2026-10-18 by [[Direction 2026-10 — Extension of the Person]].

Decided by Tiago on 2026-09-03 after the astrology split left him without a focus. Source of
truth: `.claude/design/direction-memo-2026-09-03.md` (the why) and
`.claude/design/direction-implementation-plan-2026-09-03.md` (the how); both are summarised in
`CLAUDE.md` § *Direction (Tiago, 2026-09-03)*.

## The diagnosis
After Apple's 4.3(b) ("primarily features astrology, horoscopes") the [[Screens|app]] became two
products behind one boolean. Layer on: an astrology app with a journal inside. Layer off: a
journal with weather numbers beside it. Neither is the identity, and the off world reads as a
dashboard for one reason — it kept the **instruments** (moon %, sunset, temperature, weather
glyph) and lost the **interpreter**. Six of the eight [[Engagement Mission|daily sky note]] rungs
and every Eco card family are zodiac; with the layer off the only thing that speaks meaning is
[[Pattern Detection (v1.5)|pattern detection]], dark until 45–60 entries.

Also honest: ~7 production users, no iOS presence, no Tides-measured retention number anywhere.
"Nothing pulled us back" was two people with most of the engagement machinery dark.

## The identity
**Tides is a private almanac of you under the sky as it actually is** — moon, light, weather,
season, wind — with one sentence a day written into it. **Astrology is a second reading of the
same sky**, switched on by those who want it; never a fork, never the identity. The name already
says it (the moon's pull, felt daily, no chart needed), and folk meteorology — tramuntana,
llevant, levante, friagem, *tempo abafado* — is the Mediterranean and Brazilian "as above, so
below" register that Apple cannot classify as fortune telling and that people already repeat to
each other. The [[Echoes Almanac Roadmap|almanac ledger]] signed the same day *is* this page; it
lacks only the meaning register in its captions for layer-off users.

## The one build
A zero-cost, deterministic, client-side **sky-meaning family** for the sky without zodiac —
`light-turn` (solstice/equinox as the season threshold, day-length crossings), `pressure-turn`,
`wind-held`, `weather-held` (counts the user's own entries, so it is honest), the existing
sign-free `moon-turn`; later, with one additive wind-direction field, `named-wind`. Psychologist
authors (meteorology, not astrology), astrologer supplies the solar stations as `@tides/astro` math,
translators own the regional wind names.

### Phase 1 shipped 2026-09-06 — and three things it lost on the way

**`pressure-turn` and `weather-held` shipped. `wind-held` was cut. `light-turn`'s maths shipped but
its rung did not.** The plan's homes were also overruled. What actually landed:

| family | home | note |
|---|---|---|
| `weather-held` | **THE WARMTH's caption**, above the week line | not THE ROOM — see below |
| `pressure-turn` | **the foot**, below pattern / noticing / leaning | speaks only when nothing earned is present |
| `light-turn` | **nowhere yet** | the astro helper landed and fixed a live bug; the rung waits on Today |
| `wind-held` | **cut** | returns with the named winds or not at all |

**Placement, overruled.** §C.3 put both on THE ROOM. The designer overruled it: *THE ROOM speaks for
other people — the collective sky — and the user's own pressure is not the room's.* THE WARMTH
already counts the same kept entries in the same register, so `weather-held` is a **variant of that
holder**, not a foreign sentence pushed into a row.

**`wind-held` cut, on the psychologist's argument** — and the argument generalises. The memo's own
case for `named-wind` is that folk meteorology works *because* it is culturally specific: a Catalan
blames the tramuntana, not "wind". Strip the name and you strip the only thing that made it an
interpreter rather than an instrument. Worse, the hedge could not be written honestly: the folk claim
is about *which* wind, so *"some people feel restless when it is windy"* would be **inventing
folklore rather than reporting it** — a failure worse than the causal claim the register exists to
prevent. Speed-only wind is already fully said by the glyph and the number.

**Two gates, because two questions.** `pressure-turn` shipped at review with only one: it bounded the
gap *between* the two readings and never how stale the latest one was. Two entries a day apart in
March, opened in September, would have said *"the air is heavier **now**"* about March.
`PRESSURE_TURN_MAX_GAP_DAYS` (were these close enough to compare) and
`PRESSURE_TURN_MAX_LATEST_AGE_DAYS` (is this still true of today) are now separate constants.
`weather-held` deliberately has **no** staleness bound: *"you have written under rain three times
now"* is a cumulative tally, not a deictic claim about today's sky, so a stale entry changes when the
count last moved, not whether it is true. **Keep that asymmetry — it is grammatical, not an
oversight.**

**Both read `journeyCache`, not live weather.** There is no client-side today's-weather source
outside `packages/astro` or a new fetch, so `pressure-turn` compares the two most recent *kept
entries*. Honest under the staleness gate, but it means both families are silent unless the user's
own journal has the shape they describe.

**Phase 2 (`named-wind`) stays gated** by the plan's own guard: not until phase 1's lines have been
read on a device. **They have not been.** See [[Astrology Engine]] for the solar-station maths and
the two-day equinox error it corrected.

## Tides+ is switched off while Tides is small
Every user gets everything free until the reactivation trigger — **500 monthly active users or
2027-03-01, whichever comes first, new installs only** (plan §A.8). Three
conditions are part of the decision: it is a **flag, never a removal**; **everyone who joins while
free keeps it forever** (a `foundingMember` column, never `isPremium`, which the RevenueCat
webhook flips on expiration); the **trigger is written down now**, new installs only. What it
buys: every user reads the weekly reflection from week one, so Tides learns for free whether the
letter is the future flagship. The AI-spend sign-off rule outlives the paywall. Detail and the
cost table: [[Tides+ Monetization]].

## Sequence
Switch Tides+ off → ship the almanac → author the sky-meaning captions → position the store,
onboarding and website around the almanac and *free while Tides is small* → get users and read
D2/D7 from the P0 cohort report before deciding anything else.

## Not now
Meteoropathy as a correlation engine; a microseasons calendar; the natal sky on You; any new
premium surface or AI call; reopening the onboarding astrology choice; any [[Not in v1|Never]]
item.

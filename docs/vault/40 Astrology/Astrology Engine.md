---
tags: [astrology, architecture]
---

# Astrology Engine

`@tides/astro` — the sky engine. **All** moon/sun/ephemeris/time-of-day/aspect/transit code lives here (never in `helpers`).

## The wheel gets its engine back (2026-09-17, `feat/ios-resubmission-2026-09`)

The astrologer's audit (`.claude/qa-reports/2026-09-16-natal-wheel-astrologer.md`) found the ephemeris right
to the arcsecond and the chart geometry right (Placidus, tropical, ASC at 9 o'clock), but the chart the
user saw was *a zodiac dial with ten dots*: cusps computed at `get-natal-chart.ts` and thrown away,
retrogradation read by the library and dropped, no aspects, and Placidus **failing open** above ~66°
(Tromsø 1980-06-21 03:00 put ten planets in houses 1 and 3 with `chartIntegrity:'ok'`). ChatGPT's four
commits: `bf92892e` one shared monotonic-cusps guard in both cusp callers, **fail closed**, Tromsø set
under test; `c0e79060` optional `houseCusps` on `NatalChart` (additive — old stored JSON still decodes);
`2c9c8e33` optional `retrograde` per body; `a5a62a35` `getNatalAspects` in `@tides/astro` with per-aspect
orbs (conj/opp 6°, sq/tri 5°, sextile 3°, +1° for luminaries, outer-to-outer excluded as generational),
and the natal story ranks by the shared weighting instead of orb alone. Still consistently absent, on
purpose: Chiron, nodes, Lilith, Part of Fortune, minor aspects. Tiago ruled 2026-09-17: **the houses are drawn, and only the houses** — the You/Sky page recomposition
that had been built around the wheel was reverted (`dea80cac`). `1c46e2c0` draws eight cusp spokes
(2,3,5,6,8,9,11,12) on the shipped wheel; cusps 1/7 and 10/4 are the ASC/DSC and MC/IC chords already
there, so drawing them again would double-strike. Tokens `radiusFraction.houseCusp = {inner 0.16,
outer 0.80}` and `ink.houseCusp = 0.10` in `packages/styleguide/src/natal-wheel.ts`; `house-cusp-spokes.ts`
selects the eight, `wheel-model.ts` validates twelve finite values and fails closed (no spokes, no
message) otherwise — no equal-house fallback, no culling, no numerals. Full wheel only; the 64 pt door
thumb draws none. Device note: the spokes cross the `coreFull` 0.34 circle; if that reads badly the
inner radius is the knob. Aspect lines remain undrawn; the engine carries them.

## Responsibilities
- Natal **chart calculation** from birth data (date · **time, minute precision** · place lat/lng)
- **Aspects & orbs**, house meanings/assignments
- **Transits** to natal; sign occupancies; ingress detection
- Moon phase (client-side formula, no API), sun sign, time-of-day

## Bodies
Personal + social planets (sun · moon · mercury · venus · mars · jupiter · saturn) plus the **outer planets (uranus · neptune · pluto)**, added additively to `PlanetKey` for the premium weekly horoscope (they were previously computed-then-discarded / absent). `circular-natal-horoscope-js` exposes them directly; mean speeds used by sign-window refinement live in `MEAN_DEG_PER_DAY` (`get-sign-window.ts`). The daily-card selector still filters to personal transits via `isPersonalTransit`; the horoscope path keeps the slow bodies.

Transit-to-natal contacts are **directed pairs**. `getAspects` evaluates every `(transit body, natal target)` independently; it must not canonicalize a cross-pair or prefer the faster body. A transiting Sun on natal Moon and a transiting Moon on natal Sun are distinct events with distinct authored copy. The selector may still gate an otherwise valid contact when its ordered template is absent from the catalog. Lunar-event context uses the same wire shape as ordinary transit contacts: `natalTarget: { kind: 'planet', key }`.

## Weekly transit scan
`get-weekly-transits.ts` scans a 7-day window and, per `transitBody × natalTarget × major aspect`, resolves the **exact perfection instant** (`exactAt`) and a **`peaksThisWeek`** honesty gate (`exactAt ∈ [start,end]`), reusing the existing `getAspects`/`getTransitSnapshot` sub-day refinement. Excludes the transiting Moon (hours-long, noise in a weekly frame — the lunation is handled separately). Slow-body candidates (jupiter/saturn/outers) also carry an optional **`transitStationing`** flag — true when the body stations (turns Rx/direct) inside the window, a top-tier weekly event; detection is the generalized `detect-station.ts` helper (velocity zero-crossing), which `detect-mercury-station.ts` now also consumes. Foundation for the premium **Weekly Horoscope** (in progress); the ranking/tiering/`themeToken` digest lives downstream in `@tides/insights` (spec: `.claude/design/weekly-horoscope-digest-spec.md`, `weekly-horoscope-theme-tokens.md`).

## Sun/moon fast path (2026-09-04)

`sunMoonDelta` no longer goes through `getTransitSnapshot`. It reads sun and moon ecliptic
longitude from `sun-moon-longitude.ts` — closed-form **Meeus** series (ch. 25 solar; ch. 47
abridged lunar, the ~19 leading ΣL terms). `getTransitSnapshot` is **untouched** and still serves
every caller that genuinely needs ten planets.

**Why.** `getTransitSnapshot` constructs a *whole ten-planet `circular-natal-horoscope-js`
Horoscope* per call — ~2.3 ms on a JIT, **~37 ms on Hermes**. `findLunationInstant` probed ~78
points and `selectMoonStations` called it four times, so the Eco tab built **~312 full charts to
read two longitudes**: device-measured **11,429 ms**, blocking React's commit so the tab could not
paint (14.3 s cold). The per-minute `snapshotCache` does not rescue a search — each seed walks a
different set of minute keys, which is why a second visit still paid 5.9 s.

- `selectMoonStations`: **725 ms → 0.05 ms**. Emulator, same account and cache: 2.6 s → 0.6 s.
- `findLunationInstant` also changed shape: bracket from the window endpoints and bisect
  (~13 probes) instead of a 72-step hourly scan.
- **Precision.** `sun-moon-longitude.spec.ts` holds agreement with the library under a named
  `TOLERANCE_DEG = 0.1`; worst measured **0.0509°** (~4 min of clock) on perigee/apogee- and
  eclipse-biased sampling, which is where the abridged series has its largest residual.
- **Eclipse detection is unaffected**: `isEclipseNearNode` re-queries the untouched
  `getTransitSnapshot` for its longitudes, so only *which instant* is queried moves — ≤0.036°
  against `ECLIPSE_NODE_ORB = 12`.
- **The one recorded consequence**, bounded by `find-lunation-instant.day-key-stability.spec.ts`:
  the 2026-06-29 full moon (true instant 23:57:40Z) resolves ~3 min later and crosses UTC
  midnight, moving a server window key to `full:2026-06-30`. **Not user-visible** — station dates
  render through `formatDayMonthNumeric`, i.e. in the device's own timezone.

**The rule this leaves behind:** before adding any probe loop over time in `@tides/astro`, check
what one probe costs. `findNearestSyzygy` (~80+ probes, 10-day horizon, both directions) is called
*per request on the server* through `sky-cache.ts`.

## The four solar stations, and why the fast path was the wrong tool (2026-09-06)

`find-solar-station-instant.ts` gives the solstices and equinoxes as real instants.
`findSolarStationInstant(year, event)` is **year-indexed**, not anchor-and-bisect like
`findLunationInstant` — Meeus ch. 27 is a closed-form solver (the JDE0 polynomial plus a 24-term
periodic correction), so there is nothing to search.

**What it replaced was wrong, on a shipped surface.** `select-light-note.ts` — which feeds THE LIGHT
row on Echoes — pinned the stations as day-of-year integers. For 2026 **both equinoxes were off by
two days, in opposite directions**: `EQUINOX_MAR = 81` meant March 22 against a real equinox on the
20th, `EQUINOX_SEP = 264` meant September 21 against the 23rd. The solstice constants were right for
2026 and are not right every year (2027's December solstice falls on the 22nd).

**Two traps, both nearly stepped in:**

1. **The perf fix's fast path is the wrong tool here.** Reusing `sunEclipticLongitudeDeg` (the
   abridged Meeus ch. 25 series from [[#Sun/moon fast path (2026-09-04)]]) is the obvious move and
   is **off by up to 15.8 minutes** at these dates. The reason is structural and worth keeping: a
   lunation needs the *difference* of two longitudes, where that series' systematic error largely
   cancels; a station needs the **absolute** longitude, where it does not. **A series that is
   accurate enough for a difference is not automatically accurate enough for a threshold.**
2. **Ch. 27 returns Terrestrial Time, not UTC.** Treating TT as UTC is this codebase's existing
   habit (`get-moon-sign.ts` does it, harmlessly, at a 30° bucket scale) and it put the June 2026
   solstice **2.08 minutes** out — past the ±2 min bar on its own. The Espenak & Meeus (2006) ΔT
   polynomial is applied as the TT→UT correction. **Any future instant-precision work in this
   package needs the same correction; bucket-precision work does not.**

**Measured error** against the published USNO instants (cross-checked against timeanddate before
being used as fixtures): March **−0.50**, June **+0.83**, September **+0.41**, December **+0.12**
minutes; a 2020 cross-year fixture at **−0.58**. The implementation was cross-checked against an
independent port of the same book — the periodic table matched to sub-second, its VSOP87 solver to
~25 s.

**Still open:** `evaluateSunIngress` (`select-daily-sky-event.ts`) calls `getSignWindow('sun', …)`,
the same full-chart-per-probe cost class the lunation fix removed. This work does **not** make it a
one-liner — ch. 27's tables are specific to the four cardinal points, so the other eight sign
boundaries need a longitude-crossing primitive rather than an extension of this one.

## Partial / legacy natal charts
`User.natalChart` is an **unversioned** `Json?` column. Charts persisted **before the outer planets were added** hold only 7 bodies (no uranus/neptune/pluto) and carry no `chartIntegrity` marker — nothing but a key-count distinguishes them from a complete chart. The engine must therefore **tolerate a partial persisted chart**: every deref of a stored-natal `positions`/`angles` map guards for a missing/malformed body and skips it (a missing body degrades to "no aspect for that planet", never a throw). See the `getAspects` crash below.

Old 7-body charts only recompute **lazily**, via `RegenerateNatalChartUseCase`, which fires only on a birth-field `PATCH /me` — so a user who never edits birth data keeps the reduced chart (and silently loses all outer-planet aspects / Eco richness) even though it no longer crashes. **Follow-up: a one-time backfill** (iterate users whose `positions` lack pluto/uranus/neptune → the existing idempotent regenerate use-case) is the recommended remediation; preferred over recompute-on-read to avoid per-request branching + a write on the hot `/insights/active` path. See [[Known Issues & Fixes]].

## Data fidelity
Birth time / place / date feed the engine directly — **capture full precision** (minutes 0–59, never stepped). Don't trade fidelity for UI calm. See [[Onboarding Flow]].

## One sky for everyone (tz-skew fix, 2026-07-14)
`getSky` and `getTransitSnapshot` take **only a date** — the ephemeris `Origin` is pinned to `(0,0)` inside the wrappers, because the underlying library interprets date parts as *local wall-clock at the given coords* and passing user coords silently shifted the instant by the local tz offset (skewing sign windows, weekly-transit `exactAt`, and station detection for non-UTC users). All transit/sky reads are geocentric and location-independent by design; coords were removed from every call-site signature so the bug class can't recur. The **natal path is the deliberate exception**: `get-natal-chart.ts` / `get-natal-house-cusps.ts` keep real birthplace coords — birth-local time is astrologically load-bearing for houses/ASC. `INSIGHT_CONTEXT_SCHEMA_VERSION` bumped 9 → 10 with this change. Ruling: `.claude/design/tz-skew-ruling.md`.

## Daily sky note selection (2026-07-22, [[Engagement Mission]] P2)

> **On branch `claude/desenredar` (2026-10-21):** Today no longer shows the sky note. The day line replaces it ([[Desenredar Build]]). The selection below still feeds the widgets and the notification copy.
`selectDailySkyNote(dayKey, timeZone, poolSizes)` + `selectAnticipation` — the pure, deterministic 8-family ladder behind Today's sky stanza (spec `.claude/design/daily-sky-note-spec.md`): lunation > mercury-station > sun-ingress > quarter-moon > inner-planet-ingress > moon-ingress > sky-aspect > moon-passage fallback; every local civil day yields exactly one line. New machinery: `local-civil-day.ts` (DST-safe civil-day windows; events bucketed to the day containing their exact instant; since 2026-10-25 `3bf66f1f` it builds one `Intl.DateTimeFormat` per time zone and keeps it, where each week-weather window used to build ~29, output unchanged), quarter syzygies via 90°/270° offsets on `findLunationInstant` (never display phase bands), `sky-aspect.ts` zero-crossing bisection among {Sun, Mercury, Venus, Mars} (no orb concept; Moon excluded), moon-ingress refine tightened to ≤15 min, eclipse = lunation within 12° of the mean node. Variant rotation `(localDayNumber + familyOffset) mod poolSize` replaces cooldowns; Sun-containing `meeting` pairs rotate the reduced pool `[0,2]` (glare rule). Copy resolver + catalog live in `packages/insights/src/catalog/sky-note/` (`resolveSkyNote`/`resolveAnticipation`, pool sizes derived from real catalog counts). Collective sky only, client-side only, zero AI. **Perf pass (QA, same day):** full day+anticipation evaluation cut 1267ms→~99ms — bounded minute-keyed snapshot memo shared across rungs/days, coarse phase pre-check before `findLunationInstant`'s scans (then ±36h; since 2026-09-04 a ±72h bracket + bisection, see *Sun/moon fast path*), sign-change gates before ingress refinement; transit snapshots use whole-sign houses (never read; natal path keeps Placidus). Selection runs post-interaction on the client, never on Today's first frame; anticipation cached alongside the day event. Degrade-to-silence posture: snapshot failure or unknown sign returns null (empty stanza slot), never a fabricated sign; the anticipation-eligible family set is single-sourced from astro and type-linked into insights.

## Degraded-sky flag (2026-07-22; posture completed 2026-08-15)
`getSky`'s ephemeris-failure fallback carries additive `degraded: true`. Originally it fabricated a full-moon shape and only sky-echo/widget checked the flag — the 2026-08 bug sweep found that fabrication being **persisted into journal entries** and fed to pattern detection. Now: the fallback is internally consistent (`phase:'new', illumination:0`), the save path sends **no** `moonPhase` when degraded (the server fills it from its own healthy snapshot, `resolveServerMoonPhase`), Eco noticing/light-reflection skip the day, and Today renders the designer-specced absent state — a veiled disc (no terminator, no halo) with the whisper `today.sky-whisper-quiet` ("The sky rests." / "El cielo descansa." / "El cel descansa." / "O céu descansa."). The share pill simply doesn't offer itself on a degraded midpoint (`deriveWeekMidpointSky` → null; never a disabled state, no telemetry — legal H4). Shared 8→4 felt-light bucket table (`felt-light-bucket.ts`) and weather code→family table (`weather-family.ts`) also live here since the sky-echo build, single-sourced with the Gathering.

## The recurrence key, and the theorem that killed a schedule (2026-08-26, astrologer-ruled)

Phase 3 of the Eco roadmap wanted *"the last three full moons"*. The roadmap specified
**`feltLightBucket`** as the recurrence key. The astrologer **computed the arcs instead of reading
the type names** and rejected it:

- With `CARDINAL_PHASE_HALF_WIDTH_DEG = 12`, its `full` = waxing gibbous + full + waning gibbous =
  **156°, one contiguous 12.8-day block, 43% of every month**. *"The last three times the moon was
  full-ish"* would describe ~38 days of gibbous evenings — not a recurrence, a lightly filtered
  average.
- Its `thin` and `half` each **fuse waxing with waning** — the sharpest opposition the cycle
  contains (first sliver vs balsamic; crisis of action vs crisis of consciousness).
- The repo had already half-found this: `select-gathering.ts` carries `GATHERING_EXCLUDED_PHASES =
  {waxingGibbous, waningGibbous}`, a carve-out existing *solely* so gathering could say "full moon"
  and mean it. And `feltLightBucket` is **never a primary key** — in `sky-echo.ts` it appears only
  in tiers C and E, the weakest, with E throttled to 3 days.

**Ruled key: the four stations** (new · first quarter · full · last quarter), membership by the
existing ±12° boundary, identity by the exact instant from `findLunationInstant`.

> **The theorem, worth keeping because it closes an entire class of scheduling argument:** every
> genuine lunar phase occurs **once per synodic month**, so *any key that recurs more often has
> necessarily fused waxing with waning*. Three returns of a monthly event is 3 × 29.53 = **88.6
> days — which is exactly `GATES.lunarMinSpanDays`.** That gate is not a conservative choice
> anyone made; it is arithmetic. **A faster lunar recurrence card is not reachable by a cleverer
> key** — only by fusing opposites, or by requiring fewer instances.

**Three traps recorded for anyone touching lunar recurrence:**

1. **`acos` is ill-conditioned exactly at the stations.** The server reconstructs phase angle from
   stored illumination via `angleFromDaySincePhase`, and d*i*/dθ = sin θ/2 is **zero at new and
   full**. Near full, **1% illumination error ≈ 7° of phase**. Recompute phase from `capturedAt` —
   the moon is the one context field in Tides that needs no snapshot, being a pure function of time.
2. **`findLunationInstant` returns `null`, not an error, outside ±26°** — a backward search anchored
   on `now` fails silently on step one and the feature simply never appears. Worse until
   2026-09-04: the ±26° precheck admitted anchors the search window could not reach (26° at the
   moon's slowest ~0.44°/h is ~59h, against a ±36h window), so it returned `null` for syzygies it
   had just accepted. The window is now ±72h and the two agree.
3. **Three full moons are a season.** They walk ~30° per lunation, so any property claimed *across*
   instances is partly a season claim wearing the moon's name. Relatedly: **the word "last" is false
   whenever a lunation was missed** — say "three times now".

Eclipse **suppression** needs an **18°** node orb (partial solar limit ~18.5°, penumbral lunar
~16.5°), *not* the existing `ECLIPSE_NODE_ORB_DEG = 12`, which is calibrated for **naming**. And
`gathering-high-water.ts` is unusable for recurrence: `phaseBucketsSeen` is a **union with no
timestamps**, storing the gibbous-excluded buckets — lossy in two dimensions at once.

Full ruling, with fifteen traps: `.claude/design/moon-recurrence-astrology-ruling.md`.

### A phase word can be idiomatically right and still false in the sky (2026-08-27)

Phase 3's copy said *"this half moon on the rise"* for first quarter. `tides-psychologist` read the
construction correctly — *on the rise* is a PP post-modifier meaning *increasing*, and the moonrise
sense lives in the participial form (*a rising moon*) — and `tides-astrologer` **overturned it
anyway**, on a fact about the sky rather than about the phrase:

> **A first-quarter moon sits 90° east of the sun, so it is on the meridian at sunset and sets near
> midnight — through the whole evening it is visibly *descending* the western sky.** A sentence
> framed *"under this moon"* invites the reader to look up at the one moment the motion reading is
> contradicted. **Third quarter has no equivalent trap** (rises ~midnight, climbs to dawn), so
> *"on the wane"* is never falsified.

The pair was therefore **never two idioms of equal standing**, which is why it could not
self-disambiguate for a reader who sees them seven days apart. Shipped form: **"this waxing half
moon" / "this waning half moon"**.

**Two lessons worth more than the strings:**

1. **When a felt phrase describes something the user can walk outside and check, follow the reader's
   eyes before trusting the idiom.** A construction can be unambiguous on the page and ambiguous in
   the body; the body is the register that decides.
2. **"Waxing" is not jargon in this app.** The ruling corrected its *own* earlier §8 on this:
   `moon.waxing-crescent` → *"Waxing crescent"* already ships as a user-facing label on the surface
   users open daily, so the app has taught the pattern and *waxing half moon* parses as felt
   vocabulary. **Check what the app has already taught before paying a correctness cost to avoid
   "jargon".**

Same defect, stronger form, still live elsewhere and logged in `TODO.md`:
`tu.natal.scene.moonphase.firstQuarter` = *"half-lit and rising"* — the bare participial, beside a
sibling reading *"half-lit and waning"*.

## The moon card's caption can contradict its own row (2026-09-02, astrologer-ruled)

Audit of the new `notice.moon.cycle.*` catalog for the [[Eco Substance Roadmap|Eco moon card]]
(`.claude/design/eco-cards-spec.md` §3.1). The blocking finding was **not in the copy**.

**The 12-key space** is `phaseFromAngle`'s four cardinal buckets plus the four non-cardinal phases
split at their own midpoints — `at.<station>` = ±12°, `past` = the 33° after, `toward` = the 33°
before, exhaustive over 360°:

| key | arc | key | arc |
|---|---|---|---|
| `at.new` | [348,360) ∪ [0,12) | `at.full` | [168,192) |
| `past.new` | [12,45) | `past.full` | [192,225) |
| `toward.firstQuarter` | [45,78) | `toward.lastQuarter` | [225,258) |
| `at.firstQuarter` | [78,102) | `at.lastQuarter` | [258,282) |
| `past.firstQuarter` | [102,135) | `past.lastQuarter` | [282,315) |
| `toward.full` | [135,168) | `toward.new` | [315,348) |

**🔴 The `at.*` v1 gate.** Every `at.<station>.v1` opens *"Tonight is the [station]"*. The bucket is
~1.97 days (to ~2.2 near apogee, cf. `STATION_ATTACH_MAX_DAYS`), so **it spans two civil days and
on one of them the exact instant falls on the other.** Ungated, one composition shows a row dating
the full moon **26 sep**, a caption saying *"Tonight is the full moon"* on **25 sep**, and — at the
quarters — a numeral reading **40 %** under *"Tonight is the first quarter."* **Rule: v1 is
eligible only when the station's instant falls inside the same civil-day window the row is drawn
from; otherwise `cyclePick` takes {v2, v3}.** Free — the card already computes those instants to
date the row. When v1 fires the instant is within ~0.5 day (~6°): quarters 45–55% lit, full >99.7%,
new <0.3%.

**Tolerance, as a number.** Each `at` bucket spans 6.67% of the round, so every fraction claim
("a quarter of the way round", "the halfway point") is exact at centre and off by at most **±3.33
points** (±0.98 days) at an edge. Edge illumination: 12° from new = **1.1%**, 12° from full =
**98.9%** — both indistinguishable by eye. **The quarters are the weak case, not the syzygies:**
±12° there admits **39.6%–60.4%**, where the terminator is visibly bowed. ±12° nonetheless stays —
tightening only the quarters would break the exhaustive 12/33/33 partition.

**Two silent-failure traps for any consumer of this key space.** The engine's fourth station is
**`thirdQuarter`** (`LUNAR_STATIONS`, `PhaseName`); the card's key space says **`lastQuarter`** — an
unmapped key fails silently. And the twelve keys must be **derived from `phaseFromAngle`, never
re-thresholded**, so caption and drawn disc descend from one angle at one civil anchor.

**The vocabulary rule, frozen with the copy because two lines died on it.** The catalog uses
**"round"** for the synodic cycle and **"turn"** for a station — and the second is a trap:

> **"turn" as a countable noun always means a quarter. As a verb it always means the round
> reversing direction. Never nominalise it at a syzygy.**

A revision reading *"This is the turn"* under a 112pt **full** disc failed audit precisely because
the drawing is unambiguous there: a reader holding turn = quarter sees picture and caption disagree
at a glance. The line it replaced used *turn as a verb* ("The month turns here") and passed —
**nominalising is the single move that creates the collision.** Three further lines are only *true*
while the noun means exactly one thing (`past.new.v2`'s "all its turns still in front" counts to
three; `past.lastQuarter.v1` and `at.lastQuarter.v1` depend on the new moon being the round's seam
rather than a fourth turn). A second failure in the same round: *"has left the new moon far
behind"* is true across ~180° and **symmetric about full**, so it cannot tell a reader which side
of the full moon they are on — a harder failure than vagueness, in the key whose job is to point
forward.

**v1 selection is deterministic, not a veto.** As an eligibility filter alone, `cyclePick` could
still land on v2/v3 on the one correct day, so the naming line would surface ~1 cycle in 3. Rule:
**on the civil day containing the station's instant, select v1; on the bucket's other day(s),
`cyclePick` takes {v2, v3}.**

> 🔴 **The guarantee rests on `civilDayWindow`'s `anchor` being the day's MIDPOINT**
> (`start + (end − start)/2`, DST-safe), not midnight. Max instant-to-anchor distance is 12h
> (12.5h on a 25-hour DST fall-back day) = **0.52 d**; the `at` half-window is 12° of elongation =
> **0.83–1.09 d** across the rate extremes (~11.0°/day apogee, ~14.4°/day perigee). 0.52 < 0.83
> always, so the instant's civil day is **always** inside the bucket, with ~7h margin at the
> tightest — v1 fires on exactly one day per station, never zero, never two. **"Simplify" the
> anchor to local midnight and the worst case becomes 0.99 d against a 0.83 d half-window near
> perigee: v1 silently stops firing for some lunations.** No error, no empty caption — a naming
> line that quietly never appears. Unit-test that the instant's civil day always classifies `at`,
> at both rate extremes.

**Eclipses are structurally bounded, and the exposed element is the numeral, not the sentence.**
Eclipses occur only at syzygy near a node, so they can touch **`at.new` and `at.full` only** — 6 of
36 sentences, with the eight inter-station arcs and both quadratures permanently unreachable. No
line becomes *false*: an eclipse moves no station, reverses no direction, and a lunar eclipse *is* a
full moon. They read thin, not wrong — and that holds **because the catalog never states
illumination**, so the ban that makes the prose restrained is what makes it eclipse-proof. The card's
**subject numeral** is the real exposure: it reads **100 %** while the moon is copper and dim for up
to ~1.5 hours. Any future override must cover the numeral, and must respect that `isEclipseLunation`
detects an eclipse *somewhere on Earth*, not that this user can see it — **no override may say
"you'll see"**.

## Lunar phase unification (2026-08-15, astrologer-ruled)
The reported "Eco says new moon, Today says crescente" contradiction traced to **six coexisting phase definitions** (label ±6°, server band ±12°, glyph illumination 0.01, sky-note civil day, Journey illumination 0.04, felt-light). Astrologer ruling (five numbered rulings, implemented on `fix/bug-sweep-2026-08-14`): **`phaseFromAngle` is the single authority, cardinal band widened to ±12°** (`CARDINAL_PHASE_HALF_WIDTH_DEG`, exported; ~1 civil day either side of exact, matching how a new/full moon is spoken of). Every surface derives: glyph dark-disc keys off `phase === 'new'` (threshold deleted), Journey `isNewMoon/isFullMoon` are phase-only (illumination disjuncts deleted), server detector imports the shared constant. **Detection is geometric (±12°) but the lunation-on-natal card's life is time-based** — ±2d normal / ±7d eclipse, the same windows its date line always advertised; `findNearestSyzygy` (bidirectional outward search) resolves the instant from up to 7 days away, geometry is computed **at the syzygy instant** (never at request time), and detection fails rather than falling back to `now`. **Copy carries two deixis variants** per template (`exact-day` says "today"; `window` is event-anchored — "around this new moon", no day/week deixis; 80 psychologist-authored strings ×4 locales, astrologer-signed), selected against the user's civil day. Sky-note precedence is rank-based (`SKY_NOTE_FAMILY_RANK`): a same-day lunation/eclipse note survives check-in instead of yielding to tomorrow's ingress anticipation. Regression suite pins the Aug 12 2026 eclipse end-to-end and every phase boundary. Related fixes in the same sweep: aspect cross-pair de-dup no longer drops the slower direction unconditionally (had made **45 authored templates unreachable** — transit-Sun→natal-Moon, Mars→Sun, etc.), same-planet ghost rows filtered at the selector (engine emission kept — Saturn-return detection needs it; solar/lunar-return copy is an open content opportunity), and `localMidnightUtc` bisects correctly when DST skips midnight (Havana/Santiago class).

## The sky gets a clock — `solarEventsFor` (2026-09-02, [[Eco Substance Roadmap|Eco cards]])

`packages/astro/src/solar-events.ts`. `solarEventsFor(date, lat, lng)` -> `{ sunriseAt, sunsetAt,
solarNoonAt, daylightMinutes, polar }`. Built because THE LIGHT card's subject numeral is a
**sunset clock time**, and `daylightHours` returns a **duration** — the package had **no** sunrise,
sunset, solar-noon or equation-of-time function at all. NOAA/Meeus series, −0.833° almanac horizon,
pure and network-free.

**Verified against the U.S. Naval Observatory**, not against another implementation — 156-value
grid (rise / transit / set × 4 cities × 15 dates): **worst deviation 37 s**, median 15 s, against a
±2 min tolerance, and up to 30 s of that is USNO's own whole-minute rounding. *`sunrise-sunset.org`
was deliberately rejected as the reference: it runs the same algorithm, so it would have tested the
code against itself.* **That choice is the reason the polar bug below was caught rather than
confirmed.**

**The polar classification needed a transit-altitude test, not a declination test.** Classifying
from the **solar-noon declination** disagreed with USNO on transition days — 2026-04-18 at
Longyearbyen came back `polar: 'none'` with a **sunrise 21 minutes before the local day began**,
where USNO has the sun continuously up. Nothing crashed; it rendered a plausible wrong time.
Replaced with: polar night when altitude at **upper** transit ≤ −0.833°, midnight sun when altitude
at **lower** transit ≥ −0.833°, each using the declination at *that* transit. Re-checked across all
**78 days** of the four transition windows at 78.22°N — **zero mismatches**, boundaries included.
`Math.acos` is clamped and `Invalid Date` is unreachable **by construction**, not by guard.

> [!warning] Superseded 2026-10-09 (PR #191) — the two models **were** merged, deliberately
> The warning below stood from 2026-09-02 until the [[Written Light & Place|light bucket]] needed
> the equation of time, which only the NOAA/Meeus series has. See *One solar model* below for what
> changed and what was re-verified. Kept for the reasoning.
>
> ~~🔴 `daylightHours` and `solarEventsFor` coexist and DISAGREE. Do not merge them.~~
> `daylight.ts` = day-of-year cosine approximation, **geometric 0° horizon**.
> `solar-events.ts` = NOAA/Meeus series, **−0.833° almanac horizon**.
> Measured day-length divergence over 2026: **Barcelona 15.55 min**, São Paulo 8.38, Belém 7.52.
> Re-expressing `daylightHours` on the shared declination term moves its output by a quarter-hour
> and silently shifts the `select-light-note.ts` catalog thresholds that were **tuned against the
> old numbers**. `daylightHours` is the tuned duration heuristic; `solarEventsFor` is the
> almanac-accurate clock. Merging them is the obvious tidy-up and it is a regression.

**Contract a caller cannot infer from the signature:** it returns the **local solar day** containing
`date` — bounded by longitude-derived mean solar midnight, **not** by a civil time zone and **not**
by the UTC calendar date. A São Paulo user opening the app at 22:00 local is at 01:00 UTC *the next
day*; a UTC-date contract would show them **tomorrow's** sunset. Traces to [[Philosophy — Three
Pillars|Pillar I]] micro-anxiety mitigation: the number on the card is the sunset they are about to
watch, never an off-by-one they must reconcile.

## One solar model — `solar-state.ts` (2026-10-09, PR #191, astrologer-ruled)

`packages/astro/src/solar-state.ts` now holds the **single** NOAA/Meeus declination and
equation-of-time function (`solarStateAt`), the **one** −0.833° horizon (`SUNRISE_ALTITUDE_DEG`) and
the one sunrise-hour-angle / polar rule. `solarEventsFor`, `daylightHours` / `daylightTrend` /
`daylightDeltaMinutes` and the new `sunLightBucket` all read it; the coefficients exist once. **The
`daylight.ts` cosine model is retired** — same exports, same signatures, so no consumer changed.

Why the ruling flipped (`.claude/new-features/specs/light-bucket.md` §4): the cosine model's horizon
contradicted the sunrise the user is *shown* (THE LIGHT row reads `solarEventsFor`), its declination
was approximate and quantised to the UTC date (day length short by up to 15.6 min in Barcelona,
28 min in Oslo, 166 min in Tromsø, where it misplaced the polar transitions by days), and the new
light bucket needs the equation of time for its hour angle. The 2026-09-02 fear — silently moving the
`select-light-note` thresholds — was checked consumer by consumer rather than assumed:

- `daylight.spec.ts` numbers were **re-derived**: the equator is now ~12 h 07 (not exactly 12 h),
  Barcelona's solstices 15.17 h / 9.18 h, matching `solarEventsFor`.
- `select-light-note`: **solstice amplitudes are unchanged to three decimals** at every latitude
  ≤ 60°, so the `STEADY_AMPLITUDE_HOURS` boundary stays at ~10.7° (Maceió steady, Aracaju not).
  São Paulo's max |Δ| goes 1.407 → **1.382** min/day — still below `QUICK_DELTA_MINUTES = 2.0`, so the
  `.quick` family stays unreachable there and the [[Eco Substance Roadmap|light-note]] trap #1 holds.
- `daylightTrend` (feeds the [[Daily Journaling Prompts|daylight prompts]]): only the edges of the
  one-minute "flat" window move — 3 days a year in Barcelona, 13 in São Paulo. Manaus, Recife, Maceió,
  Aracaju and Salvador stay `flat` all year, so no "the days are getting shorter" prompt reaches the
  equator.
- `use-light-row` already used `solarEventsFor`: for the first time the row's sunset and the line
  beneath it come from one model.

## `sunLightBucket` — the light an instant was written in (2026-10-09, PR #191)

`sun-light-bucket.ts`: `sunAltitudeDeg(at, lat, lng)` and `sunLightBucket(at, lat, lng)` →
`'full-light' | 'dusk' | 'dark' | 'dawn' | null`. ±6° on the **geometric altitude of the Sun's
centre** (no refraction, the civil-twilight convention), the band split by **hour angle**, never by
the clock. Never null because of the sky — only for invalid input. Deliberately **not** reusing
`solarEventsFor`'s `finiteOrZero` / `clampLatitude`: they turn a NaN into 0°, which would produce a
confident, false bucket for the Gulf of Guinea. Named for the Sun so it cannot be confused with the
Moon's `FeltLightBucket`. Pinned to 83 external fixtures within ±0.05°. Product use and the wire
contract: [[Written Light & Place]].

## Solar geometry consolidated (2026-08-26, [[Eco Substance Roadmap]] Phase 1)

> [!note] Its cosine approximation was retired 2026-10-09 — `daylight.ts` keeps these exports but now reads `solar-state.ts` (see *One solar model* above). The clamp still saturates the poles at exactly 0 and 24 h, but two numbers below changed with the horizon: the equator now holds **~12 h 07** (not 12) all year, and a mirrored hemisphere pair sums to **~24.35 h**, not 24.

`daylight.ts` — `daylightHours`, `daylightTrend`, `daylightDeltaMinutes` (signed, new). Declination + hour-angle, no ephemeris call, works offline for any date and latitude, so a *"how much light is there today"* line costs nothing and needs no entry. It had been sitting **private inside a Journey component** (`select-light-reflection.ts`), with `daylightTrend` exported from there — the same "sky math outside `@tides/astro`" violation the felt-light and weather-family tables were consolidated to fix. Moved verbatim: same approximation, same clamp, same one-minute epsilon.

The clamp is the interesting part and had never been tested: `-tan(lat)·tan(dec)` leaves `[-1, 1]` past the arctic circle, which is what makes 24-hour day and polar night representable at all. A 365-day sweep across ±90/±80/±66.6/0 now pins it — poles saturate at exactly 0 and 24, the equator holds 12 all year, a hemisphere pair sums to 24.

**Content constraint this creates:** within ~2 weeks either side of a solstice the day-over-day delta is under a minute (0.06–0.19 min/day at the June solstice), so any catalog phrased as "N minutes more light" needs a *turn standing still* register or it renders "no minutes longer" for a fortnight twice a year.

## Known correctness fix
**Moon sign stale at ingress** (fixed `fb7b8e4`, 2026-05-19): `schemaVersion v4` with a real-now sky read + a **5-planet sign-tuple cache invalidation**. Spec: `.claude/design/moon-sign-ingress-spec.md`.

## House reliability naming
`housesReliable` / `housesUsable` distinction exists (post-launch cleanup noted the naming is confusing).

**A substituted birth location no longer passes as reliable (2026-08-25, PR #120).** `readNatalInputs` falls back to the user's **current** location when birth place is missing. Sign and planet placements are location-independent so they were never affected — but Placidus houses are latitude-sensitive, and `housesReliable` was `birthTime !== undefined` alone, with no knowledge that the coordinates had been substituted. A user who moved since birth got an Ascendant and a house narrative rendered at full confidence from the wrong place. `GetNatalChartInput` now carries `birthLocationIsFallback`, computed from whether `birthPlaceLat`/`Lng` were actually set (never from the already-substituted value), and `housesReliable = birthTime !== undefined && !birthLocationIsFallback` — a fallback location degrades houses exactly as a missing birth time does. Users with a real birth place are provably unaffected (pinned by a test asserting output identical to omitting the flag), and the **server path never falls back**, so `RegenerateNatalChartUseCase` needed no change. Found by `tides-astrologer` while classifying sky-note families for the [[Astrology Layer]] detach.

## The chart cannot be drawn as a wheel (2026-08-28, astrologer-ruled)

[[Eco Substance Roadmap]] Phase 6 asked for a natal-chart *infographic*. The answer, argued from the
shipped library rather than from taste, is that **a chart wheel is the wrong object** — and the
grounds are engine facts, not design preference:

- **Most users have no houses.** Houses need birth time *and* birth place; `get-natal-chart.ts:136`
  sets `housesReliable: false` → `angles: null` → `house: null` on all ten bodies. No-birth-time is
  the common case, not the edge — see [[#House reliability naming]] for the sibling fallback rule.
- **Placidus sectors are latitude-hostile, measured.** Barcelona 41.4°N spans 21.2°–47.8°;
  Reykjavík 64.1°N spans **4.8°–62.9°**. A 4.8° sector holds no glyph and no numeral, so a wheel
  validated at Tiago's latitude breaks for a Nordic user.
- **A wheel is made of dividers** — two rings, twenty-four spokes, chords — and
  [[Philosophy — Three Pillars|Pillar II]] bans separation by line. At ≤0.34 sage it vanishes;
  visible, it breaks the accent cap. There is no compliant middle.

**What is drawn instead: the sky, not the instrument.** The ecliptic ring, ten bodies at true
longitude, no house sectors, no chords, no numerals. Its one glanceable fact — *where your sky
gathered and where it left itself empty* — is chart-shape reading, is true at every tier, and needs
neither the hour nor the city. The natal Moon reuses the existing `MoonPhase` primitive at its natal
illumination (`NatalChart.moonPhase` is `{phase, illumination, age, waxing}`, exactly the shape
`moon-phase.tsx:15-23` takes), which silently encodes the Sun–Moon angle for free.

### Three traps a drawn chart would expose that prose does not

1. **The 0° Aries stack.** `get-natal-chart.ts:186-195` substitutes `{sign:'Aries', degreeInSign:0}`
   for any unreadable body, and `emptyChart` at `:273` does it for all ten. Prose refuses to render
   this (`compose-natal.ts:41`); a drawing would show **a stellium at the first degree of the
   zodiac** — not a degradation but a specific false claim, and it will read as deliberate precisely
   because it is drawn.
2. **`getNatalHouseCusps` bypasses the reliability guard.** `get-natal-house-cusps.ts:19` checks
   *only* `birthTime !== undefined` and knows nothing about `birthLocationIsFallback`. Called
   directly for a user with no birth place it returns twelve Placidus cusps **computed from where
   they live now**. The server guards this (`resolve-natal-house-cusps.ts:27-35`); a new client
   component would not inherit that guard.
3. **A missing birth time is unconstrained, not approximate.** Barcelona 1992-03-14: ASC at 09:20 is
   17.5° Taurus; at the 12:00 default it is 1.8° Cancer — **44° from 2h40m**. So an absent axis is
   drawn as *absence*, never as a fuzzy horizon. Diffusion is honest only for the Moon's genuinely
   bounded ±6.5°.

**No retrograde data exists.** `CelestialBodies.*` carries `key` / `label` / `Sign` /
`ChartPosition` only — no speed and no motion flag. Natal ℞ would need both a new glyph and a
finite-difference velocity function; deferred out of Phase 6 on that basis.

**Glyph inventory is complete; the gap is scale.** 27 glyphs exist (10 planets, 12 signs, 5 aspects,
`glyph.tsx:75-321`) and **none should be added** — a line through the circle *is* the axis and needs
no Latin abbreviation. But at 1.25 stroke in a 24-box a 12pt glyph resolves to 0.62pt, and
Capricorn / Aquarius / Pisces lose identity below ~14pt, which is why only the Sun, the Moon and the
axis carry glyphs and the other seven are marks.

**Unused asset:** the library returns `ChartPosition.Horizon.DecimalDegrees` (0 = Ascendant) for
every body and cusp, and the engine discards it. It runs *opposite* to ecliptic longitude, so using
it naively mirrors the chart a second time.

### The planet reading beneath the sky (2026-09-10)

The natal surface keeps the existing sky plate and its Sun/Moon/Ascendant opening, then adds one
quiet, borderless reading in two groups: Mercury/Venus/Mars as personal planets and Jupiter/Saturn
as social planets. This is deterministic natal content, composed from each body's actual sign and
reliable natal house: the sign supplies the manner, while the house is spoken through
`natalHouseAreaThemes`, a natal-register layer derived from the native-reviewed daily/transit
vocabulary rather than a technical house number. The Sun and Moon use the same natal house-domain
layer; the Ascendant has no house appended because it is the first-house cusp, not a body placed
inside a house. Every visible placement rubric uses a fixed 36-point, right-aligned glyph rail so
one- and two-glyph labels share a start edge; the rail is top-aligned for wrapped labels and remains
hidden from accessibility so the written label is spoken once. Planet placements carry planet +
sign. The Ascendant carries sign only. Pluto, Uranus, and Neptune as modern chart rulers carry planet
only: their real natal house remains, but their slow generational sign is omitted from the glyph,
rubric, and sign-tone prose. Because the product now admits only complete charts, any missing or
unreliable house, or absent/invalid natal moon-phase shape, causes the whole natal composition to
fail closed rather than returning sign-only copy or fabricating a Full Moon.

The grouped reading sits after the deterministic `NatalMovements`; the current client no longer
fetches, renders, or persists the AI `NatalStory`: its hook, components, boot seed, reset wiring, and
translation-only paywall promise have been removed. A one-time boot purge deletes retired
`tides.cache.natalStory.v1.*` blobs left by earlier builds. The legacy server GET remains available on
demand for older installed clients, but profile saves no longer pre-generate a story that current
clients cannot show. The existing Natal door is the disclosure boundary; there is no second
accordion, modal, card grid, or tappable wheel. The composition is local and uncached, so
house-aware copy takes effect on the next app render without an insight schema or active-cache
version bump.

Related: [[Astrology Layer]] · [[Insights & Tiers]] · [[Packages]]
Source: `packages/astro`, `.claude/design/phase-6-natal-chart-semantics.md`, project memory (moon sign ingress, packages_astro, birth-data precision)

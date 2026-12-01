---
tags: [product, decision, engagement, design]
---

# Eco Substance Roadmap

> **Superseded on the client (2026-10-30).** Tiago removed the instrument cards (moon, light, warmth, the room's sky) from El cielo, which is now the astrology page; see [[Desenredar Build]]. The server keeps computing the room's sky for shipped builds. #product

Canonical path for filling the **Notice/Echoes** tab and the **You/Tú** surface after the astrology detach. Locked by Tiago 2026-08-26. Source of truth: `.claude/design/eco-substance-roadmap.md` — this note is the synthesis; the spec wins on any disagreement.

## Why

The detach ([[Astrology Layer]]) made astrology opt-in, which answered Apple's 4.3(b) rejection but hollowed out **two** surfaces for anyone who declines:

- **Notice** keeps 1 of its 3 chapters ([[Screens]]) — for the first two months, one sentence from the gathering line.
- **You** becomes **unreachable**: `resolveAvatarTarget` falls through to Settings when the layer is off, because per `tu-page-spec.md` the whole page is natal content. This was not flagged during the detach.

## The spine

**Five registers, never blurred** — extending the descriptive-vs-correlational rule already enforced by `light-layer-spec.md` §0.1:

| register | speaks from | may say |
|---|---|---|
| environment | day 1 | light, air, sky, the user's own past weather — never mood |
| noticing | ~5 entries | the user's own moods over time — never a link to environment |
| memory | 1 prior instance | what happened last time — never that it recurs |
| **leaning** (new) | ~12 entries, weekly | a link, explicitly provisional — never lunar |
| pattern | ~45 entries | earned correlation ([[Pattern Detection (v1.5)]]) |

**The composition law** *(SUPERSEDED 2026-09-02 — see the final section)*: new content joins an *existing* chapter by rotation. **Notice never gains a chapter** — per the [[Philosophy — Three Pillars|Pillar I]] one-focus rule and `CLAUDE.md`'s "an engagement element never expands the composition to make room for itself." Layer-off goes 1 chapter → 2; layer-on stays at today's count.

**Two surfaces, two questions.** [[Screens|You]] answers *who am I?* — archetypally via the natal chart, empirically via the new affect map. Notice answers *what patterns are emerging?* This is why the map lives on You, and it is what makes You reachable again for layer-off users.

## The phases

| # | What | Cost |
|---|---|---|
| 0 | Land the doc; `designer` ratifies the composition law | docs |
| 1 | **Light chapter** — ✅ **SHIPPED** `ad69255f` + `84bbe86a`. One sentence opening chapter III; 23 keys ×4 locales; seasonal floor, not a daily reveal. | on-device, O(0) server |
| 2 | **Your week as you lived it** — descriptive weather from the user's own entries | on-device |
| 3 | **The moon, properly** — recurrence (n=1) not correlation (3 cycles); half-built in `sky-echo.ts` | on-device |
| 4a | **The leaning** — tertile split, ≥12 entries / ≥5 per arm, weekly, with a **no-flip rule** | O(n)/user/week |
| 4b | Engine loosening (60→45, floor 0.30→0.40, cycle 14→7d) — **merges only on a null simulation** | — |
| 5a | **The room's sky** — aggregate of users' locations' weather; **pulled forward to run right after Phase 1** | O(1) globally |
| 5b | **The room's weather** — collective mood, floor-gated, number-free, never faked ([[Engagement Mission]] P5); **now the last phase** (Tiago, 2026-08-29) | O(1) globally |
| 6 | **The affect map on You** — Russell's circumplex from `intensity`×`moodSlot`; absorbs the queued natal-infographic TODO | design round first |
| 7 | **The questionnaire** — ≤10 items, WHO-5-adjacent, **never** PHQ-9/GAD-7 (Art. 9 boundary); **in flight 2026-08-29** | — |
| 8 | Articles, occasional — no tab, no cadence, no reactions ([[Not in v1]]) | — |

**Order: 1 → 5a → 3 → 2 → 4 → 6 → 7 → 5b → 8** (re-sequenced 2026-08-26; **tail swapped 2026-08-29** — see *Phase 7 is in flight* below). The light note is a **seasonal floor, not a daily reveal** — with digits banned it can only express states, and states move with the season: ~21 distinct sentences a year in Barcelona, 15 in São Paulo, **5** in Recife and Belém, where the light genuinely does not move (0.08 min/day). That is the right failure — in Belém the true statement *is* that the light barely changes — but it means daily freshness in that slot has to come from **5a, the room's sky**, which is why it was pulled forward: real weather varies daily at every latitude, needs no check-ins, and is one cached row.

**Placement (2026-08-26, `light-chapter-spec.md`).** The light note opens **chapter III, "el cielo ahora"**, above the sky cards — not a new "ahora" chapter, which would put two rubrics meaning *now* two chapters apart. Chapter III stops being a card rack and becomes what its rubric always claimed; astrology is one optional kind of content in it. Chapter counts hold literally in every state and no rubric copy changes.

## What Phase 1 taught (2026-08-26)

The copy was the hard part, and most of it was arithmetic. Three defects were caught before shipping, **none by review** — each needed someone to compute something:

1. **`.slow` fires all year below ~2 min/day**, not only near a solstice, so drafts explaining slowness by "the turn" were false in São Paulo in March.
2. **The equation of time** puts the earliest sunset ~2 weeks before the shortest day, so between the turn window and the solstice the day shortens while the evening arrives *later* (Barcelona days 342–350, São Paulo 160–172). Any line measuring the evening against yesterday is visibly false there. `select-light-note.ts` never computes sunset, so only the copy can avoid it → **register rule 9**.
3. **`QUICK_DELTA_MINUTES = 2.0` had a second, undocumented job** — it is what keeps the two evening-naming strings true. It now carries two executable guards at two thresholds, because the obvious single assertion does not catch the tempting `1.0` move.

Also: all three native translators independently refused the natural word for *ebbs* — `mengua` / `minva` / `míngua` are the names of a **moon phase**, and the locale files already ship *"la luna mengua de vuelta hacia la nueva"*. On a page carrying moon cards it would not have read as an echo.

Two pre-existing defects fell out: the em dash measures 830 against an 821 fallback (the widget catalog had been under-measuring every one), and two Barcelona latitude fallbacks went with the dead field carrying them.

## Phase 1, seen running (2026-08-26)

Verified on device against the local Docker server, `main` @ `09787edd`. The off-state is the
point of the phase, so it was checked first and at every font scale.

- **Layer off** now reads as **two chapters** — *your days* and *the sky now* — up from one. At
  100 / 130 / 200 % font (cold-started between every scale) the light note renders whole, wrapping
  2 → 2 → 3 lines, never clipped and never truncated, and the page still fits without scrolling.
- **Layer on** is hero + **two** chapters, identical to the shipped count. The composition law of
  [[Eco Substance Roadmap|§spine II]] holds literally in both states — and it was swept at **100 / 130 /
  200 %** too: at 200 % chapter III still reads rubric → whole three-line note → cards, spacing intact.
- **The ruling is visible**: rubric → centred, unbounded light note → carded, left-aligned sky
  objects, all inside one chapter and readable in one screen. That adjacency was the argument for
  placement D; it is now a thing the eye can check rather than a claim in a spec.
- Copy matched the selector's prediction in EN and ES for day 238 at latitude 41.35 (δ = −2.673
  min/day → `falling.quick.v2`). 2772 mobile tests green.

**A trap worth writing down.** Turning `astrologyEnabled` on **in the database** does not turn the
layer on for the client: the persisted `activeInsightsCache` still holds the layer-off empty array
and `App.tsx` seeds it straight back into the query, so the sky cards stay dark and it looks like a
gating bug. Only the in-app toggle runs `reset-astrology-layer-data`. The shipped code is right —
the test method was wrong. This is the same shape as the divergence in [[Astrology Layer]]: **check
the client store and the server row separately before blaming a gate.**

Two **pre-existing** defects surfaced while sweeping, neither from this phase: the **tab-bar labels
clip vertically at 130 % and are cut roughly in half at 200 %**, and **Today's sky note truncates
mid-sentence at 200 %**. Both reproduce on the commit before Phase 0.

## The slot Tiago gave to 5a **and** Phase 2 — now BUILT (2026-08-26c)

The written order was `1 → 5a → 3 → 2 → …`. Tiago first amended it to put Phase 2 next; asked
whether that traded away daily freshness, he took **both in one round**. The next slot therefore
holds two cards — **5a, the room's sky** and **Phase 2, your week as you lived it** — and the
sequence after it is `3 → 4 → 6 → 5b → 7 → 8` — **whose tail Tiago swapped on 2026-08-29 to `6 → 7 → 5b`**.

The two flags below were raised before that call and are now **both answered**, kept here as the
record of what the decision cost and what it bought.

Phase 2 is descriptive weather from the user's **own** entries: the temperature range across the
days they logged, the wettest one, the heaviest air. Not *the* week — *the week you moved
through*; a generic average would make Tides a weather app. It carries **no mood link**, so it
makes no correlational claim and needs no gate, and it joins **chapter II**'s rotation, so the
composition law is satisfied by construction. Source is already on the wire (`WeatherSnapshot`),
and it follows `select-gathering.ts` — O(0) server, O(0) AI.

Two things to settle **before** code, recorded as flags rather than objections:

1. **It is not the daily-freshness fix** — 5a was placed second precisely because the light note
   turned out to be seasonal and something in that slot has to change daily. **Answered: run 5a in
   the same round.** Chapter I then turns over daily, chapter II weekly. The cost is two builds,
   two designer rounds and two QA sweeps in one verification pass — the over-scoping pattern in
   miniature, named and accepted. What lowers the risk: the cards **share no code and no surface**
   (5a is a server-side global cached row joining **II — el cielo ahora** in rotation with the
   light note; Phase 2 is a client-side read of cached journey entries joining **I — en tus
   días** in rotation with gathering — `light-chapter-spec.md` §12.4 is the authoritative table),
   so they spec, build and verify in parallel. Neither may absorb
   the other's scope to save a round.
2. **It is empty at n = 0** — "true at any n" is true of its *claim*, but with no entries there is
   no week to describe. **Answered: describe from the first entry.** At n = 1 the card drops the
   week framing and describes the single day logged; the range, the wettest day and the heaviest
   air arrive as the entries earn them. At n = 0 it is simply **absent**, with nothing holding its
   place — an invitation naming what will appear once the user writes more is the *"you haven't
   logged today"* shape in a costume. Day 0 belongs to Phase 1's light note, present from first
   launch, so the new-user hole Phase 1 closed stays closed.

Session handoff: `.claude/session-handoff-2026-08-26.md` *(removed 2026-10-07, in git history)*.

## 5a's server half, built then reshaped by the designer round (2026-08-26)

The room's sky ships as **one globally-cached row riding `/insights/active`**, not as its own
endpoint. `designer` ruled the user-facing semantics after the first server build, and the server
was reconciled to the spec — `.claude/design/notice-week-and-room-spec.md` §6 is the contract.

**The wire, and why it is gated.** `/insights/active` has always answered a **bare
`InsightItem[]`**, and that array is what `activeInsightsCache` persists. Adding a field to it —
which the spec asked for — would have meant turning the array into an envelope, which is
*subtractive* for every shipped build: the `contextJson` failure mode [[Wire Contracts|CLAUDE.md]]
names. So the envelope is **version-gated on `?withRoomSky=true`**; without the flag the response
is byte-identical to today's. The client must send the flag or the field never arrives — an
absence that looks exactly like a working absence path.

```
roomSky?: { condition: 'clear'|'cloud'|'rain'|'mist'|'snow'|'scattered',
            share?: 'most'|'half',   // omitted when scattered
            computedAt: string } | null
```

**No daypart on the wire, and there must never be one.** The room spans time zones, so a
server-authored *"tonight"* is false for a large share of readers. The condition is the room's;
the *now* is the reader's, taken client-side. The first build had a day/night majority field; it
was deleted.

**The compute bound is part of the design, not an optimisation.** The roadmap's "O(1) at any user
count" was false: `weatherCacheKey` rounds to ~11 km, so a naive build fetches once **per occupied
bucket per 30 minutes** — thousands of calls per half-hour at 70,000 users, against a *free*
open-data endpoint. The fix: bucket located users onto a **0.5° grid**, take the **top 40 cells by
occupancy**, fetch only those through the existing coalesced path, weight by occupancy. Worst case
**40 upstream calls per 30 minutes, constant at 7 users and at 70,000**. Designer's line: *if a
future change makes the fetch count grow with the user count, the feature is broken regardless of
how it looks.* The cost, and the reason the copy may never say *your*: the sentence describes where
**most of Tides** is, so a reader in an unpopulated cell is described by a sky that is not theirs.

**The floors — and the one that actually protects anything** (`room-sky.config.ts`):
`MIN_LOCATED_USERS = 30`, **`MIN_DISTINCT_CELLS = 3`**, `MIN_COVERAGE = 0.70`. The distinct-cells
floor is load-bearing: with every user in one city, *"most of Tides is under a clear sky"* says
**room** and means **here**. A raw user-count floor does not catch that case, which is why the
first build's `ROOM_SKY_MIN_USERS = 30` was replaced rather than kept alongside. Below any floor,
or on a failed compute, the row is `null` and the light note takes the day by rotation — **the
reader perceives nothing**.

Two derivation rulings worth not re-litigating: WMO **95/96/99 resolve to `rain`** (the room is
standing in it, and the wire has no `storm` member), and a **clear code with a `null` cloud reading
resolves to `cloud`** — an unconfirmable clear is not a clear.

Three roadmap instructions did not survive being followed, all corrected at source: `readThrough`
is `const`, unexported and **synchronous** so no awaiting compute can use it (5a shipped an async
sibling; **5b should import that**); 5a's floor cannot count 5b's *distinct reporters* because its
whole point is needing none; and **caching the `null`** was nobody's decision until now — without
it an upstream outage turns the app's busiest surface into a fetch amplifier, at the cost of up to
30 minutes of sanctioned absence.

**A naming trap found on the way** (see `TODO.md`): `packages/astro` and `packages/patterns` both
export a type called `WeatherFamily` over the same WMO table, differing in one member — `'storm'`
versus `'thunder'`. The room's sky pins its own mapping in an exhaustive `Record`, so a drift stops
compiling instead of silently dropping cells.

## The page learns to rotate, and gains one component (2026-08-26)

Two structural changes on the client, both from `notice-week-and-room-spec.md` §1:

- **Rotation was documented but never implemented.** Until now `lightBody` rendered
  unconditionally. Both chapters' single statement slots now rotate — and **the seed offset was
  believed to be load-bearing**: *en tus días* seeded on `localDayOfYear + entryCount`, *el cielo
  ahora* on `localDayOfYear`, on the reasoning that a shared seed with both lists at length two
  gives the page exactly two possible compositions forever. **That offset was itself the defect**
  and is gone — see *The rotation seed was locking a card out of the page* below, and *The seed was
  wrong at the level beneath the one that was fixed* after it. Kept as written because the
  reasoning is what produced two of the three parity bugs.
- **`PatternNote` and `LightNote` were byte-identical** and are now one `PageStatement`. Two files
  that must stay identical forever is how a second body register comes back.

**Measured, and worth seeing on device before it is called done:** the "shorter than one viewport"
guarantee holds (460 of 670 in the common case), but the outer-to-inner margin ratio drops from the
approved **3.9 : 1 to 2.9 : 1**. Above the Gestalt grouping threshold, but a number Tiago has not
seen on a screen — which is why the two-line copy cap is enforced by a test rather than trusted.

## Both cards built (2026-08-26c) — unpushed, and never seen on a device

36 commits. Mobile **2884** tests green (baseline 2772), server **1585**, translations 46, root
typecheck clean across 15 workspaces. Handoff: `.claude/session-handoff-2026-08-26b.md` *(removed 2026-10-07, in git history)*.

**What exists now that did not:** `notice.week.*` (*the days you kept*) in **I — en tus días**,
rotating with gathering; `notice.room.*` (*the room's sky*) in **II — el cielo ahora**, rotating
with Phase 1's light note; **both chapters' statement slots rotating at all**, which the composition
law had specified since Phase 0 and no code had ever implemented; and one `PageStatement` where
`PatternNote` and `LightNote` had been byte-identical twins.

**The rotation seed offset was claimed load-bearing, and proved — against the wrong property.**
*en tus días* seeded on `localDayOfYear + entryCount`, *el cielo ahora* on `localDayOfYear`, and the
test walked a growing record to show all four cross-chapter compositions appear. It did. The
property that mattered — that every authored variant *within* a chapter is reachable over time —
was never asserted, and the `+ entryCount` term broke it. **Superseded twice below.**

**What designer cut, and why it matters more than what it kept.** The roadmap named three facts for
Phase 2; **the heaviest-air fact was deferred**. *Heavy* is `MOOD_INTENSITY.heavy` and the pattern
engine's own verb, so a heavy-air line rendered in the same register, in the same chapter, sometimes
directly above a mood footnote, hands the reader a correlation the engine has not earned.
`apparentTemperatureC` already folds humidity into a number the body recognises, and `humidityPct`
is the least verifiable field in the set — an unfalsifiable claim about your own week is the Barnum
register. Revival condition, if the card reads thin across a real month: **wind stillness**, not
humidity. Designer also named Phase 2's line **the weakest content in either chapter**, with a
sanctioned fallback — cut the `span.moderate` variants and let the card speak only on narrow spans,
wide spans and wet days.

**Digits are banned in both families**, argued fresh rather than inherited from the light note,
because here the ban costs precision. It is affordable because Journey's entry line already renders
`17°` in DM Sans: digits have a home, and it is not the page's voice. What the ban buys is a
sentence numerals cannot write — *every day you kept landed in the same mild*, where a narrow range
in numerals is just two close numbers.

**Three guards were added so philosophy promises fail as tests rather than as prose:** no
second-person pronoun may appear in `notice.room.*` in any of the four dictionaries (a comparison
arriving through grammar is still a comparison); `computedAt` may never become finer than the
30-minute bucket (a wall-clock stamp would publish *the moment an unnamed user opened Tides* to
everyone else, with no visible symptom); and the census may never touch `MoodEntry`, which is what
keeps the Terms' promise true by construction rather than by intention.

**Still open, and named so nobody assumes otherwise:** nothing has been seen on a screen; the
≈ 2.9 : 1 margin ratio is unverified; the four-locale font-scale sweep has not been run on the new
copy; and **5a will be dark in production for a long time** — the binding constraint is three
distinct 0.5° cells at 70 % coverage, not headcount, so it must be verified against seeded users on
the local Docker server and **the floor must never be lowered to make it visible**.

## Phase 3 — the moon, and a founder override (2026-08-26)

Specced but not yet built. `tides-astrologer` **rejected the roadmap's recurrence key** (see
[[Astrology Engine]] — `feltLightBucket`'s *full* is 43% of the month) and `designer` **found a live
defect in Phase 2's shipped code** on its way past. Tiago made three calls:

- **Key: the four stations.** Two priors ≈ day 60. The roadmap's day-45 target was never reachable
  — it is arithmetic, not conservatism.
- **Eclipses suppress that station for that cycle**, at an 18° orb.
- **⚠️ Mood stays in the sentence — an explicit override of both specialists**, made with both
  refusals in front of him, and recorded as a decision with the objections preserved so it can be
  revisited on evidence: the astrologer's ~7% false-positive per station, and designer's *"if naming
  one night's mood is Barnum, naming three nights' aggregate mood is Barnum with a sample size."*
  **Consequence the build carries:** the mood variant needs 3 unanimous instances, so it arrives
  near **day 90**; the pure-recurrence variant speaks at day 60.

### The rotation seed was locking a card out of the page — found by simulation, not by tests

Designer's arity work caught a defect in what Phase 2 had just shipped. The seed was
`localDayOfYear + entryCount`; `entryCount` grows ~1/day for a daily writer and so does the day
number, so **the seed advanced by 2 per day and its parity never changed**:

| arity | before | after (`localDayOfYear` alone) |
|---|---|---|
| 2 | **1 of 2 reachable** — one candidate read forever, the other never | 2 of 2 |
| 3 | 3 of 3 — survives *only* because `gcd(2,3) = 1` | 3 of 3 |
| 4 | **2 of 4 reachable** | 4 of 4 |

`entryCount` also jumps by **15 on pagination**, swapping the statement mid-session against the
page's own day-stability property. **The existing test passed** because it asserted *cross-chapter
pairing variety*, not *within-chapter coverage over time* — the property at risk was never the one
under test. The term is now removed from the input type entirely (so the coupling cannot return
without a type error), and coverage is a parameterised test at arity 2/3/4, mutation-checked.

**The general lesson, and it is not about the moon:** a green suite proved a property nobody needed
while the one that mattered went unasserted. Designer caught it by *simulating fourteen days*, which
is the move — see [[feedback_mutation_analysis_reviews]].

### The seed was wrong at the level beneath the one that was fixed (2026-08-28)

`18ec3c9b` removed `+ entryCount` from the two **chapter** picks. It did not look one level down, and
the same day index was also seeding the **variant** pick inside `selectRoomSky`. The chapter pick
consumes the day's parity — for a located user `lightKey` is never null, so `roomSky` sits at index 1
of `['light','roomSky']` and the room is only ever given an **odd** day. `cyclePick([v1, v2], odd)`
is then always index 1. **`notice.room.most.{clear,cloud,rain}.v1` were unreachable for every located
user — twelve authored strings dark**, and the variant it did pick is the phrase-colliding one (es
`cloud.v2` is *«el cielo cubierto»*, which collides verbatim with `leaning-cloud`; `v1`
*«bajo las nubes»* does not). The rotation was not merely wasting copy, it was selecting the worst
sentence it had, every time.

**The sweep found a third instance, live and unfiled.** `select-week-weather.ts` still seeded on
`localDayOfYear + entryCount` against five arity-2 families — the exact arithmetic `18ec3c9b` fixed
one level up, and *additionally* nested under the days-chapter gate, so locked two independent ways.
The history settles what it was: `select-week-weather.ts` landed at 21:06 on 2026-08-26 and
`18ec3c9b` at 23:10 the same day, with the former as its ancestor, and the former's commit message
never mentions `entryCount`. It was not a parallel case to `select-gathering.ts` — it was the same
case, written two hours before the fix and missed by that sweep.

**The fix is the day's other coordinate.** The day index is one integer and the chapter pick eats its
remainder, so any level-2 pick reusing the raw day inherits a frozen residue. `variantRotationSeed`
gives variants the **quotient**, `Math.floor(localDayOfYear(now) / 2)`: independent of the chapter by
construction, determinism per local day untouched, and it still advances by exactly 1 across any two
same-parity days, so strict cyclic coverage inside `arity` shown-days survives. `cycle-pick.ts` is
untouched, chapter selection is untouched, and which content *family* renders on a given day is
unchanged at every site — only which synonym renders moves, at two call sites.

**A hash or LCG at the `cyclePick` boundary was rejected**: it changes semantics at all ten sites and
trades a designed alternation guarantee for pseudorandom cadence nobody approved.

**Chapter lockstep is not a bug and cannot be fixed as one.** Both chapters resolve `% 2` on the same
seed, so in the mature config (`week`/`leaning` × `light`/`roomSky`) five of eight eligibility
configurations are phase-locked — the leaning never appears without the room beneath it. Two
strictly-alternating arity-2 rotations are either in phase or anti-phase; **there is no third state**.
Anti-phase pins *week over room* and *leaning over light* forever, which is a composition choice, so
it is **designer-gated** with three options on the table: in-phase (status quo), anti-phase via a
one-integer offset on the sky chapter, or a mixed seed that buys independence by giving up the
bounded coverage guarantee. Whatever is chosen, §15's yield rule stays — the seed governs how *often*
the collision fires and can never remove it, because the mature pattern is a **pin** and never
rotates.

**The guard is now written against the class, not the instance.** `rotation-reachability.spec.ts`
composes the *real* chapter selector with each variant selector, exactly as `use-notice-view.ts`
wires them, and derives the expected key set from the dictionaries by prefix — so a newly authored
`v3` is swept without touching the test. This is the correction to what went wrong twice: the
existing room-sky test already swept all 365 days and stayed green over twelve dark strings, because
it never simulated the gate that causes the starvation. **Coverage measured without the gate that
rations it is not coverage.**

Still open, both filed: the lockstep verdict, and `buildHeld`'s `(seed + entryCount) % 4` in
`select-gathering.ts`, where a daily writer's start index is constant and two of four held variants
never lead. That one is *not* the same fix — there `+ entryCount` is the designed
showing-up-moves-the-page property `18ec3c9b` deliberately preserved, so changing it is a design
pass.

### Phase 3's server half, built (2026-08-26) — client wiring still open

One `InsightItem` per `(user, lunation)`, on `claude/eco-moon-recurrence` (stacked on PR #124).
It is **both the payload and the idempotence marker** — the unique index on
`(userId, cadence, weeklyWindowKey)` is what makes it idempotent, not a second row.

**The payload is shaped by what it must never become.** Deliberately absent: entry ids,
per-instance dates, per-instance intensities, weather. **The card counts; it does not surface an
entry** — the moment it carries a date it becomes a *resurfacing* and crosses the boundary designer
drew, so the payload cannot cross that line by accident even if copy later wanted to.

**The pin day is the reader's, not the server's.** `stationInstant` goes on the wire as a full ISO
instant and *nothing day-shaped is computed server-side*. A server-computed day would give readers
east and west of the instant different days — and one of them the card on a day the moon has not
arrived. The client computes `isStationEntryDay(now)` itself; **the row being present is necessary,
never sufficient.**

**Hysteresis lives in exactly one place (the server) and retires only on a data reversal.** A
`pattern-` row appearing, or `resurfacingEnabled` going off, are *suppressions* — both can lift, and
burning the clause permanently for either would be wrong. Honest deviation: the server cannot
observe a *render*, so the marker set is named `offered` (the clause was eligible), which errs
toward retiring — the safe direction. Two copies of this rule disagreeing would look exactly like
the app changing its mind about the reader, which is the thing hysteresis exists to prevent.

**The encode path was about to repeat the canonical incident.** `_encode-insight.ts` falls unknown
cadences through to `safeEcoContext`, which whitelists fields — so the client would have received
`{ templateId }` with the station, the instant and the counts silently dropped. That is exactly the
Eco `contextJson` narrowing `CLAUDE.md` cites as its breaking-change story. Caught before the client
round; the branch must be **purely additive**.

**Scalability posture:** one indexed 180-day query plus ~6–7 `findLunationInstant` searches, at most
**once per user per lunation** (4 stations/month), demand-spread on the user's own rhythm — no batch,
no cron, no AI. Skipped below 2 usable entries, and `try`-swallowed so a failure degrades to absence
rather than breaking a check-in.

**Open, and named so it is not assumed done:** the guard threshold
`MOON_RECURRENCE_MOOD_MIN_STEPS_FROM_MEDIAN = 1` is **provisional**. `getIntensityHistogram` is the
*global marginal* and therefore a proxy only — the guard measures each instance against **that
user's own** median. What settles it: per user with ≥30 entries in 180 days, their median
`intensity` and the fraction of entries at `≥ median+1` and `≤ median−1`, as a **distribution across
the cohort**, not an average. The ~7% figure is `p³` where `p` is the typical one-sided tail mass.

### Phase 3's client half, and the encode branch (2026-08-26) — PR #125, draft

Server **1643**, mobile **3000**, astro 273, typecheck clean. Draft because **three locales still
hold English** under `notice.moon.*`; the pending-authoring block must be deleted in that same PR.

**The encode branch is purely additive, and it is tested as such.** `moonRecurrence` is a new
optional field on `EcoInsightContext`, reachable only by `cadence === 'moon-recurrence'`. A
regression test encodes a moon-shaped context under `daily`, `pattern` and `pattern-eval` and
asserts each still yields exactly its old shape — the whitelist still drops the new field there.
The card also **never enters `items`**: a shipped client renders every member of `items` as an eco
card, so a row it has no copy for would surface as a blank one. It rides its own envelope slot.

**No new round trip.** It rides `/insights/active` behind `withRoomSky=true`; a client asking for
the bare array is not even served the derivation.

**The pin is not the rotation.** The moon joins the **pin tier**; the rotation tier stays
`[noticing, week]` at arity 2. What went to arity 3 is the *statement slot*. The coverage test now
runs against the **real ephemeris** across 2026: every candidate reached, each rotation lane speaks
inside any nine local days (measured 3 — and **365** if the seed ever regains a stride-2 term, so it
binds on the real regression), and the pin takes **50 days a year** (~13%).

**Four of designer's grammar assertions ship as lint**, including *no moon string may contain a
plural station noun*. The fifth — the substitution test, *replace the quantified noun with the
station in the plural and if the sentence still parses it is banned* — stays a human review rule;
designer called it that, and it is honest about what a regex can carry. Mutation-checked: one bad
string trips six of seven.

**Copy budget is now per-prefix, not family-wide:** 76 chars / 2 lines for the pure sentence, 108 /
3 for the mood clause. The three-line ceiling is *earned geometry*, not slack — a three-line
statement on a moon day measures ≈ 3.3 : 1 outer-to-inner, better than the ≈ 2.9 : 1 already
approved on device, because the gathering is suppressed on exactly those days.

### Phase 3 complete — PR #125 ready (2026-08-27)

Four locales authored natively, 60/60 pairs verified divergent, the pending-authoring mechanism
retired entirely. Mobile **3011**, server 1643, astro 273, typecheck clean.

**The copy round found a falsehood, not a style problem.** The mood clause said the user marked each
instance *heavy*; the guard only licenses a **relation** — every instance ≥1 step from *that user's
own* median, same side. A user whose median is `calm` with instances at `steady` satisfies it and
was being told they marked each one heavy. Now `heavier / calmer than usual` — which also moves the
reference frame onto *your usual* rather than the moon, quiet help on the register risk designer
admitted it could not close. Designer's `turbulent` had a second defect nobody had named: it is the
**top** of a 1–5 scale, and the guard can fire one step above a median of 2. **Any absolute
over-claims; only the comparative is honest.**

**Two collisions caught by grepping, not by ear** — the same method that caught `serè` last round:
*"letting go"* is word-for-word the **pattern engine's own** waning copy
(`packages/patterns/.../lunar-copy.ts`), and CA rejected `assossegat`, `quiet` and `remoure` for
living in that same file. Handing the recap the engine's exact lunar phrases spends the register
mitigation before the lint runs.

**The lint was not testing its own claim.** It banned mood words before the comma (deliberate — the
sentence must *open* on the record) but left the tail unguarded, passing `més feixuc que de costum`
and a bare `feixuc` identically. Since the comparative *is* the entire justification for using a
reserved scale word, that guard proved nothing. Tightened to require a degree marker **and** an
explicit norm reference with the mood word between them — plus a **discriminator test** feeding it a
synthetic absolute, so the assertion can be shown to fail rather than being green by construction
([[feedback_verify_discriminator_premise_on_device]]).

**Catalan's grammar enforces the contract that English needs a lint for.** `cadascun` is masculine
singular, so its only possible antecedent is `cops`; it cannot reach `lluna` (feminine) at all. The
substitution test is **blocked by agreement** rather than merely failing.

**Budget, all four locales:** CA 106/108, PT-BR 105–106, ES 104, EN 93–94. **The slack is spent** —
widening the mood clause breaks Catalan first, then Portuguese. Two locales never used a reserved
scale word at all (ES `más cargada`, PT-BR `com mais peso`); only EN and CA did, both comparatively.

**Still true of Phase 3: nothing has been seen on a device**, and designer's §12.6 stands — if the
composition event does not land, **cut the card rather than fatten the sentence.**

## Phase 4 — the leaning, and the precedent Tiago set (2026-08-27)

Branch **`claude/eco-phase-4-leaning`**, off `main` @ `481282a3` — deliberately **not** stacked on
the privacy branch. Stacking is what went wrong with PR #125, whose base was never retargeted.

**The decision that had to come first.** Phase 4's leaning is an explicitly provisional
environment→mood claim at **~12 entries** — *"so far, your lighter days have leaned warmer."* That is
the same class of claim **both specialists refused for the moon and Tiago overrode** in Phase 3, so
Phase 4 was where that override either became a precedent or stayed a one-off. Asked directly,
before any work started, Tiago chose **precedent**: 4a ships as specced at n≥12. Tides may now make
provisional claims about the user's inner life at low evidence, **provided the guardrails hold** —
the no-flip rule (a leaning contradicting last week's says nothing at all), one leaning per week,
and an explicitly provisional register.

He also approved running the **4b null simulation**, which the roadmap says decides the gate
loosening on evidence rather than judgement.

### The designer's ruling: add nothing — `.claude/design/phase-4-leaning-spec.md`

The roadmap asked for the leaning to be *"visually distinguishable from a mature pattern."* The
ruling is that **it cannot be, in principle rather than by preference.** A visual signature needs a
contrast set in the same view; the leaning and the pattern are **never on the same screen, never in
the same week, and — per the one-way-door ruling — never in the same lifetime of a user.** There is
nothing for a treatment to be read against. [[Light Chapter|light-chapter-spec.md]] §16.2 had
retired the page's last typographic signature a day earlier because at **n = 2** it read as drift,
on device, to Tiago. This is **n = 1**.

**What separates them is standing and support**, both already in the page:

| | mature pattern | leaning |
|---|---|---|
| standing | **pin** — every day, forever | **rotation candidate** |
| beneath it | the gathering archive line | **nothing** |

`select-notice-statement.ts` carries its own sorting test in a doc comment — *the rotation holds
what is true every day, the pin holds what has a moment* — and a leaning has no moment.

> [!warning] The finding that only came from rendering
> A leaning day **with** the gathering footnote is geometrically identical to a pattern day — content
> ink 312 / top 269 / bottom 557, **to the pixel**. And it is worse than redundant: the shipped
> gathering copy is a **count** (*"Este lugar guarda ya 14 noches"*), so under *"puede que no siga"*
> it reads as **the sample size defending the claim** — a confidence indicator assembled by accident,
> which is the banned shape arrived at without anyone drawing one. `showGathering` gains
> `&& daysStatement !== 'leaning'`, the same one-token change already made for `'moon'`.

**The transition is three withdrawals and no announcement** — the hedge falls out of the sentence,
the chapter stops rotating, the archive line returns. All three are consequences of rulings made for
independent reasons. Binding on `tides-psychologist`: each leaning is authored **from** the shipped
`PATTERN_COPY` body for its family, so the reader feels a hedge **falling away** from a sentence they
already know rather than a new claim arriving. Since nothing visual carries the provisionality, the
copy is the only thing that does — 12 leaves × 4 locales.

**Copy budget, measured against the shipped TTF:** hard ceiling **3 lines** at 20pt/312dp = 107
chars (PT-BR binding); target 2 lines = 66. Deliberately **not** tighter than the mature pattern —
the extra length *is* the hedge, and capping below the pattern would delete the thing carrying the
provisionality in order to look provisional.

### Two code findings, both verified against source before they were acted on

1. **The leaning would fire a push notification every week.** `authed-app.tsx:164` feeds
   `useNewInsightTrigger` the raw `activeInsights.insights` array, and the hook filters only on
   unseen ids (`currentIds.filter((id) => !seen.has(id))`) — **no template filter**. A weekly-
   regenerating hedge would consume ~half the 2/week cap in perpetuity, for a line with a ~50% chance
   of not being on screen. **Ruled: exclude `leaning-` rows from the trigger.**
2. **The copy-budget lint has no home.** `packages/patterns` cannot reach `cormorantItalicLineCount`
   (it lives in `apps/mobile/src/modules/widget/`) and cannot take `@tides/styleguide` either, which
   **peer-deps `react-native-reanimated`**. Ruled: move the advances table to `@tides/utils`
   (dependency-free), re-export from the widget path.

### The copy, and the two families that should not ship — `.claude/design/phase-4-leaning-copy.md`

**The mechanic is one grammatical operation, not a rewrite.** Each leaf is the shipped
`PATTERN_COPY` body with exactly three things done to it: a fixed opener (*So far,* / *Hasta ahora,*
/ *Fins ara,* / *Até agora,*), the verb moved from **present habitual into present perfect**, and a
fixed closer. Nothing else changes. That is what makes the hedge falling away something the reader
**feels without parsing** — `parecem andar juntos` → `têm andado juntos`, and back on the day the
pattern matures.

**48 strings, measured rather than estimated.** Every one renders in ≤3 lines at 20pt/312dp in its
own locale (worst case 99 chars against the 107 ceiling) and passes the shipped `copy-lint.ts`. The
harness reproduces the spec's reference figure exactly — 64 shipped pattern bodies → 55 at 2L, 9 at
3L — so the measurement is the gate.

> [!danger] Two of the twelve families should not ship — both verified against the code
> **`apparentTemperatureC` folds into warmth.** `manifest.ts:29` already extracts
> `temperatureC ?? apparentTemperatureC`, so it has **no mature sibling to fall into** — both
> directions would mature into `pattern-warmth`, breaking the transition mechanic for a sixth of the
> catalog — and no reader distinguishes *"the warmer days"* from *"the days that felt warmer"* three
> weeks apart.
>
> **`pressureHpa` holds, and this one is decisive rather than a judgement call.**
> `catalog-completeness.spec.ts:46` **asserts** that `pattern-pressure` lives only in
> `UNVETTED_COPY` — both the astrologer and the psychologist already ruled the pair silent when the
> mature catalog was authored. Shipping a pressure leaning would **claim at n≈12 what the engine
> refuses at n≈45.** Strings authored anyway, so turning it on is one line.
>
> **12 leaves → 10.**

> [!warning] The hedge does not survive the four languages equally
> ES and PT-BR force a **subjunctive** (`puede que no siga`, `talvez não continue`) — provisionality
> sits in the morphology and cannot be skimmed. Catalan's `potser` takes the **indicative**, and
> English has **no mood morphology at all**. So **English is the weakest carrier, and English is the
> locale reviewers read** — the register will be judged in its worst form. Both available
> strengtheners are barred (dash-aside, a third hedge), so it ships at measured strength as a
> **named asymmetry** rather than being quietly patched. Catalan compensates structurally: `Fins ara`
> never moves from first position.

**Three collisions fixed in the copy**, all of the reuse-a-live-word class this repo keeps hitting:
`ca` **`xafogós` → `espès`** (it is `notice.week.band.hot`, the *hot temperature band*, rotating in
the same slot — a Catalan reader would take a humidity claim for a heat claim); `ca` **`serens` →
`clars`** (`serè` is live as a **mood** word, the same rejection Catalan already made once); and
`inquiet`/`tranquilo` avoided entirely.

**One collision routed to `designer`, not fixable in copy:** `leaning-cloud` and `leaning-rain` can
render **directly above Phase 5a's room sky using the same word** — *cubierto* / *tapat* /
*encoberto*, *lluvia* / *pluja* / *chuva* — 48pt apart, the second in **present tense about right
now**. That is the gathering-footnote defect **relocated one chapter down**: a line that has just
disclaimed itself handed present-tense corroboration it did not earn. Pre-existing (the mature
pattern has identical exposure) but it lands harder under a hedge.

**A find rather than a problem.** The mature `cloud.lower` body carries an image in all four locales
— *like a room with the curtains drawn* — that no hedge fits around, so the leaning drops it. Which
means that on the day the pattern matures, **the sentence gains its picture.** The withheld-then-
given transition happening inside the words, arrived at from the line budget rather than from a
decision.

**On the budget, reported rather than engineered away:** the 2-line target lands at **63%** of
strings, not 86%. That is the spec's own prediction — the frame costs 23–27 chars against 71-char
bodies, and *the extra length is the hedge*. Reaching 86% would mean deleting the opener or closer
from a third of the leaves, which the spec explicitly rejects.

### 4a is built (2026-08-27) — and four of its own tests were green for the wrong reason

Seven commits. Server **1662** · mobile **3033** · patterns **221** · translations 46 · typecheck
15/15.

**Four weather families ship, not six.** `warmth · humidity · rain · cloud` × 2 directions × 4
locales = **32 strings**. `apparentTemperatureC` folds into warmth (`manifest.ts:29`) so it has no
mature sibling; `pressureHpa` stays held because `catalog-completeness.spec.ts:46` asserts
`pattern-pressure` lives only in `UNVETTED_COPY`. Sixteen further strings are authored and
deliberately **unwired**.

> [!warning] The copy does NOT live in `packages/translations`
> It lives in **`packages/patterns/src/catalog/leaning-copy.ts`**, mirroring `PATTERN_COPY`'s shape
> minus `title` — because **`get-pattern-card` re-resolves pattern copy server-side by requester
> locale**. Putting it in translations breaks locale re-resolution and duplicates the catalog. The
> four-locale-or-fail guarantee comes from a **catalog spec asserting all 32 leaves**, not from the
> `Record<TranslationKey, string>` shape. An earlier handoff said the opposite; it was wrong.

> [!danger] Four gate tests passed under mutation — they were green for the wrong reason
> This is the transferable part, and it is the same lesson as the weekly-sweep defect: a green suite
> proves nothing about a guard.
> - **Coverage** was asserted on a window whose arms had *already* fallen under five — so the **arm
>   floor** did the failing, not the coverage gate.
> - **Gap floor** was asserted on a *flat* window, which a bare `gap === 0` check also satisfies.
> - **Largest-gap selection** put the winner **first** in the family list, which "take the first
>   candidate" also satisfies.
> - **Entry floor** — and this one was a real finding, not just a bad test: **`minEntries: 12` is
>   unreachable inside `detectLeaning`.** Five per arm on a tertile split already demands fifteen
>   weather-bearing days, so no window can reach the check. Dead code, removed; the floor binds in
>   the **dispatcher**, before a window is assembled.
>
> All rewritten, then all six engine mutations go red. **15 mutations run across server, client and
> engine.**

**Two method points the roadmap left ambiguous, resolved:**
1. **The mood measure is `intensity`, not `moodSlot`.** §4a says *"median mood (`moodSlot` valence,
   `intensity` arousal)"*, which is ambiguous; every shipped `PATTERN_COPY` direction is
   intensity-derived. A valence-derived leaning could say *higher* where the pattern says *lower* —
   **a flip at maturity, which is precisely what the no-flip rule exists to prevent.**
2. **`minMedianGap = 1.0`** — a full step on the 1–5 dial, set conservatively and named as such in
   the code. On an integer dial with ~5-day arms medians land on 0.5 steps, so a 0.5 floor would let
   the leaning speak most weeks. **This is the number Tiago will move once there is device data.**

Plus one guard the roadmap does not name: a tertile split whose arms **do not separate on the
variable** returns null. Precipitation proves it — two thirds of a window can read 0mm and the
"rainiest" arm is as dry as the driest, so without it the sentence names a dry day rainy.

### Two Tiago rulings on 4a (2026-08-27)

**The leaning moves out of `items` into its own envelope slot beside `moonRecurrence`.** §7's storage
ruling did not survive the old-client consequence: a shipped **1.0.0** client has **no template
filter** in `useNewInsightTrigger`, so an opted-in user would get a **weekly push for the least
confident sentence the app says** — invisible to us, and spending roughly half the 2/week cap, which
`CLAUDE.md` treats as a **commercial asset**. The schema comment already sets this precedent, and the
change is **additive**, so the breaking-change rule is untouched. The client-side exclusion stays as
defence in depth. A test asserts a `leaning-` row **never appears in `items`**, which is what stops
someone tidying it back in later. *(Not-opted-in users were never at risk — `DEFAULT_NOTIFY_PREFS` is
all-false and never migrated. And `deriveEcoCardMeta`'s `hidden: true` fallback predates the store
build, so an old client renders nothing rather than a blank card.)*

**The one-way door widens to any served pattern**, not just `core`. If a premium or astro pattern was
served and read, the reader has already seen Tides speak with **earned confidence** about their
weather; a hedge afterwards is the same regression the ruling forbids, one tier over — it reads as
the app losing its nerve.

**Both rulings landed** (`b32f5faa`, `cdfb748c`). Server **1671** · mobile **3031** · patterns 221 ·
typecheck 15/15. **21 mutations across the task, every one red then restored.**

The envelope move went further than the instruction in two ways worth keeping: the leaning is **not
derived at all on the bare-array path** (mirroring `moonRecurrence`, the read sits *after* the
`withRoomSky !== true` return), so old clients also lose a DB round-trip per `/insights/active`; and
the reason was appended to the **schema comment** — *"It must never be moved back into `items`"* —
because that is where someone tidying will actually be standing. The guard is 12 assertions: **no
`leaning-` row in `items`, across four locales × three tiers**, each also asserting the slot is
populated so the test cannot pass by the leaning being absent entirely.

The door predicate reads real rows rather than counting, and **the reason is a test-quality one**:
`count()` is cheaper, but it made the three per-tier tests identical to each other and to a
tier-blind assertion — three copies of one test that *look* like they honour "core, premium and astro
each close it independently" while proving nothing. That is the same shape as the four gate tests
above. Re-narrowing to `=== 'core'` now turns the **premium, astro and unreadable-tier** tests red.
Cost: pulling ids over a set that is at most ~52 rows a year, queried only until the door shuts.

`selectLeaningRow` was **deleted** rather than kept as scaffolding once the leaning left `items`
(mobile 3033 → 3031). `isLeaningRow` stays — it still guards the sky-card filter.

### §15 — the room does not name what the chapter above just named (2026-08-27)

The leaning and the room sky can render **48pt apart using the same word**, the second in **present
tense about right now**. *"Pre-existing, ships as is"* was available and **measurement took it off
the table**, not taste.

> [!warning] The 48pt is not separation, and invoking it as separation contradicts the page's own law
> [[Light Chapter|light-chapter-spec.md]] §16.3/§16.4 built that outer margin at **3–4× the chapter
> pause precisely so Gestalt proximity groups the two chapters as one composition**. At **200% font
> scale the ratio inverts to 1.2 : 1** — the chapters are bound to each other more tightly than the
> page is to its edges, and seven lines read as continuous prose. Catalan's worst case is **110pt
> between two verbatim instances of *"el cel tapat"*** — and Catalan is not the longest locale.

**The rule:** chapter III does not name the condition chapter II has just named. **The room yields;
the light note speaks in its place** — guarded so the room only yields when `lightKey !== null`, or
chapter III is left with a rubric and nothing under it.

**One rule, template-keyed, covering the leaning *and* the mature pattern.** The mature case is the
**worse** one, not the milder: it is a **pin**, it speaks every day, and *"the day before rain weighs
on you"* above *"right now most of Tides is under rain"* composes into a **weather-derived forecast
of the reader's mood**, which `philosophy.md` forbids outright. Template-keyed rather than
direction-keyed accepts ~1 day/month of over-suppression deliberately — a direction-keyed map rots
the first time a variant is reworded across four locales (the `WeatherFamily` lesson).

**Two corrections to how the collision was first reported:** the echo surface is **9 of 13** room
strings, not 2 — `clear` is in it because the cloud sentences name it themselves (`leaning-cloud
.higher` ends *"…que el abierto"*; `most.clear.v2` is *"tiene el cielo abierto encima"*). And the
harm that fires **without a second inferential step** is **attribution collapse**, not corroboration:
§16.5 spent a chapter keeping *your days* and *the sky now* attributed separately, and a verbatim
collocation undoes it in one word. That is why the rule keys to the **boundary**, not the register.

**Worse in audio than on screen.** A VoiceOver user has no 48pt pause and no outer margin to group
by, so hears *"el cel tapat … el cel tapat"* back to back. This ruling is the only thing addressing
it.

**Implemented at 399/400 lines**, and the ceiling behaved as a ceiling should: the in-file import is
112 chars against `printWidth: 100`, prettier wraps it to five lines, and the honest arithmetic lands
at **402** with no formatting that avoids it. Rather than shave unrelated lines, the predicate went
into a **sibling module** (`room-echoes-statement.ts`) — §15.7's other sanctioned option — and the
deviation was reported with its arithmetic. **One line of headroom remains.**

> [!danger] 🔴 A shared rotation seed — two instances of one bug class, one day apart
> **`notice.room.most.{clear,cloud,rain}.v1` are unreachable for every located user.** Verified:
> `selectSkyStatement` picks `roomSky` at index **1** of `['light','roomSky']`, and
> `select-room-sky.ts:58` calls `cyclePick(variants, seed)` with the **same** `localDayOfYear(now)`
> seed — so every day the room shows, the seed is odd and `cyclePick([v1, v2], odd)` is always `v2`.
> **Twelve authored strings dark**, and the variant it does pick is **the phrase-colliding one**
> (`cloud.v1` es = *«bajo las nubes»*, no shared token; `v2` = *«el cielo cubierto»*). The rotation is
> **deterministically selecting the worst sentence it has**.
>
> **Also: the two chapters rotate in lockstep** — both selectors take the same seed and resolve
> `index % length`, so **5 of 8 eligibility configurations are phase-locked** and the leaning never
> appears without the room beneath it.
>
> **The generalisable shape, and it has now bitten twice in two days:** *a shared seed whose parity
> never varies, against a two-element list.* The other instance was `localDayOfYear + entryCount`
> advancing by 2 per day, leaving a card permanently unreachable at arity 2. **Worth sweeping for a
> third.**
>
> **Filed unbundled** in `TODO.md` and §15.10 — fixing the seed reduces how often §15's rule fires
> but **cannot replace it**, because the mature pattern is a pin and never rotates. Changing the seed
> moves rotation across every chapter, so it needs its own round and its own blast radius.

### The `use-notice-view.ts` split — and what the green suite was actually worth

**399 → 277 lines**, suite **identical** at 3066/334, typecheck 15/15. Two pure functions extracted
to `lib/`: **`derive-hero-props.ts`** (70) and **`notice-enter-choreography.ts`** (106).
`Notice.view.tsx` untouched; the hook's 47-key return shape unchanged.

**The seams, because the boundary matters more than the count.** `deriveHeroProps` was the *only*
place in the hook that knew a **wire shape** — the `contextJson` unknown-parse, the sigil, the
constellation, the week-range formatting — while everything else works in booleans and
already-composed bodies. `noticeEnterChoreography` separates the hook's two jobs: deciding *what*
the page says, and deciding *when each part arrives*; the second is a pure function of the first's
presence booleans plus `reduceMotion`, reading no content. The `useMemo` stayed in the hook —
memoization is wiring, and moving it would have been the **banned hook-wrapping shape** from
`CLAUDE.md` (never write a hook whose body is other hook calls re-exported).

> [!danger] The entrance choreography has **no** test coverage, and did not before the split
> Both Notice spec files mock `useReduceMotion: () => true`, so every builder takes the
> `if (reduceMotion) return FadeIn.duration(duration.normal)` early return. **Nothing in the repo
> ever evaluates `enterAt`, `enterSequence`, `skyCardEnterAt`, the stagger arithmetic or
> `lastCardLanded`.** Reordering the slot sequence or dropping a `withInitialValues` leaves the suite
> green. **`deriveHeroProps` is in the same position** — both specs return `status: 'absent'` with
> `isPremium: false`, so it returns `null` on line one.
>
> So for the risky half of this refactor the green suite was worth **nothing**, and it was verified
> instead by a throwaway harness comparing old against new across **all 1024 combinations** of the
> seven presence booleans × `reduceMotion` × four card counts — with the *harness itself*
> mutation-checked. Permanent specs for both modules were then added, because the "test count must
> stay identical" instruction was a drift-detector for the refactor and was wrong as a standing rule.

**The hole is now closed** (`4b2d36e0`): 30 permanent cases across
`notice-enter-choreography.spec.ts` (12) and `derive-hero-props.spec.ts` (18), suite **3066 →
3096**, with **no source file touched** — which is what makes them tests rather than a description
of whatever the code happened to do. **Six mutation probes, all killed**; the useful signal is
`skyCardEnterAt` ignoring the chapter count failing **three** cases, because nothing had ever
checked that the stagger depends on chapter count.

Two choices worth inheriting: the **256-combination ordering invariant runs inside a single case**
rather than as `it.each`, since 256 near-identical test names make the suite output worse without
making it stronger — it asserts the present chapters, read by delay, are the canonical page order,
so a reordered `enterSequence` fails even where the arithmetic is untouched. And the
malformed-`contextJson` case with **`weekStart` as a number** asserts two behaviours separately that
happen to share one expression: the card keeps `weekStartIso: null` because that value travels
outward, while `formatWeekRange` still receives the raw value and decides for itself.

**Three findings recorded, not fixed:**
1. **The hook returns 47 values against the global 4-value rule.** The split reduced the *file*, not
   the *interface* — and the interface is **why** the file grows, since every new Notice element adds
   a return key. Breaking it means `Notice.view.tsx` calling several hooks directly, which is the
   shape the rules actually want and a larger decision than a refactor round.
2. **Two independent `new Date()` reads** feed `selectDaysStatement` and `selectSkyStatement`, so a
   render straddling local midnight could seed the two rotations from **different days**.
   Microscopic and pre-existing — but it belongs beside the shared-seed defect above rather than
   being fixed alone.
3. `buildMoreLinkEntering(0)` computes a negative term; currently **unreachable**, since
   `moreLinkEntering` is only consumed when `hasTail`. Latent, preserved verbatim.

**Superseded:** `use-notice-view.ts` is at **396 lines**, four under the §5.8 ceiling — the
next addition to Notice trips it, and it needs its own round.

### 4b — parameterised, not loosened

The simulation harness is committed (`9abbb3a1`). `detectPatterns` now takes an optional
`tuning: PatternTuning = DEFAULT_TUNING`, so both gate sets can be evaluated **without editing
`GATES` or `FLOORS` in place** — and `DEFAULT_TUNING` is literally `{ gates: GATES, floors: FLOORS }`,
verified unchanged at `globalMinEntries: 60`, `continuousMinN: 45`, `FLOORS.rho: 0.3`. **No
production constant has moved.**

The null construction shuffles mood against **real** weather series (275KB of it), not synthetic —
weather's day-to-day persistence is exactly what manufactures a spurious correlation, so synthetic
series would have quietly made the test easier to pass. **A fail is a clean outcome**: the roadmap
has 4a shipping either way, and if the bar turns out ill-posed — near-zero surfacing at both gate
sets, so the comparison cannot discriminate — that is a finding about the test, not a pass.

Remember: `GATES.globalMinEntries` is mirrored as `MATURITY_MIN_ENTRIES` in
`dispatch-pattern-if-due.use-case.ts`; **both must move together** if the simulation clears it.

## Phases 2–4 are on `main`, and Phase 6 is briefed (2026-08-28)

**PR #133 merged — `main` at `a648c107`, no open PRs.** It carried Phase 4, the rotation-seed
fix (#134, which had merged into the Phase 4 branch rather than into `main` — worth knowing when
reading that PR's history), and the vault notes. Phases 2 / 3 / 4 / 5a are therefore all on
`main` and **none of them has been seen on a device**. That debt is unchanged by the merge.

**Phase 6 now has a start-here prompt** — `.claude/design/PHASE-6-SESSION-PROMPT.md` *(removed 2026-10-07, in git history)*, in the
shape of the widget session's. It exists because Phase 6 begins with a **design round, not an
implementation**, and a design brief needs facts a roadmap entry does not carry:

- **You has no graphic at all.** The only SVG anywhere under
  `apps/mobile/src/modules/tides/you/` is `chrome-glyph.tsx`, a button icon; the natal chart is
  narrative prose with no wheel and no diagram. The brief is *"there is nothing here"*, not
  *"improve this"* — which is a different task to hand a designer.
- **`moodSlot` is nullable** (`schema.prisma:147`) while `intensity` is not, so valence is
  optional on older entries and arousal is not. What a null-valence entry does to the field is a
  design question; left to the build round it ships as an accidental fallback.
- **The legal gate binds step 3 only.** `privacy.md` is still **1.5.1** with no `3.7-bis`, and
  §3.2 still carries the bold *"we do not profile you"* that `UserMemoryFact` falsifies. Any map
  element reading `themes` / `keywords` / `moodSignal` is gated on privacy 1.6 **Block A**; steps
  1, 2 and 4 carry no gate. See [[Privacy Policy]].

Four decisions are marked Tiago's and left undrawn: whether the map absorbs or sits beside
`AvatarMonogram`, how the two portraits share a surface that has never held a graphic, what the
one-portrait layer-off state looks like, and the rolling-window length for position and dispersion.

**A pointer had drifted.** The natal-chart TODO was cited as `TODO.md:332` in the spec, the recap
and this note; the file has since grown and 332 is now an i18n item. All three now cite the item
by title. A line number in `TODO.md` has a short shelf life.

## Phase 6 ran its design round (2026-08-28)

The round produced two drawn objects and, before either, a correction to the phase's own premise.

**The valence axis runs backwards.** `moodSlot` 0–4 is `bright → at ease → okay → restless → sad`,
so it *ascends in heaviness* — `select-light-reflection.ts:92` names it `heaviness` and is right.
Plotted naively as valence the portrait is mirrored, and nothing throws, no test fails, and the map
simply describes every user as their own opposite.

**The palette already encodes arousal.** `MOOD_WORD_COLOR_IDX = [4, 3, 2, 0, 1]`
(`tides.layout.ts:53`) is deliberately non-monotonic: `restless` takes the warm agitated brown
`#b07d57`, `sad` the cold blue-grey `#7b8a9a`. The five descriptors already sit at distinct
circumplex angles, so **the affect map needs no new colour system** — it is made of the shipped orb
palette. And `intensity` is `barely → fully`, which is *magnitude*, not arousal.

**So the map is polar, not Cartesian** — angle is which word, radius is intensity. That buys the
bans structurally rather than by restraint: no axes means no axis label to judge and no quadrant to
read an "ideal zone" into. It also lands in the `MoodOrb` / `MoonDial` radial family instead of
reading as a scatter chart.

**The natal object is not a wheel.** The astrologer's verdict, measured rather than asserted:
houses need birth time *and* place, and `get-natal-chart.ts:136` nulls the angles without them, so
no-birth-time is the common case; Placidus sectors run 21.2°–47.8° at Barcelona but **4.8°–62.9° at
Reykjavík**, so a layout validated at one latitude breaks at another; and a wheel is *made of
dividers*, which Pillar II bans. What replaces it is **the ecliptic ring** — ten bodies at true
longitude, no sectors, no chords, no numerals — saying where the sky gathered and where it left
itself empty. Zero new glyphs; the natal Moon reuses `MoonPhase` at its natal illumination.

Three engine traps recorded because they would have shipped silently: `get-natal-chart.ts:186-195`
substitutes `0° Aries` for any unreadable body, which **drawn** is a false stellium at the first
degree of the zodiac; `getNatalHouseCusps` checks only for birth *time*, so called directly it
returns cusps computed from where the user lives now; and a missing birth time swings the Ascendant
**44°**, which makes an absent axis *absence*, never a fuzzy horizon.

**The four reserved decisions are settled** (engagement-forward, per Tiago 2026-08-28): the map
**absorbs** `AvatarMonogram` — an avatar built from your own life changes every check-in, a letter
never does; the two portraits **stack** with the map first, because the half that changes goes
first; layer-off users see **one portrait, full-bleed**, with no placeholder advertising an absence;
and the window is **30 days for the portrait, all history for the trace** — 30 so a check-in
visibly moves it, the full trace so the archive becomes something seen rather than counted.

One engagement mechanism was available and refused: a number on the dispersion or a count on the
trace. Both are meters in costume. Flagged to Tiago rather than silently dropped.

Left open for Tiago: whether the natal axis is drawn only for users who know their birth time — the
closest this design comes to a visible have/have-not.

**The first drawing was rejected, and the reason generalises (Tiago, 2026-08-28).** The map's
aggregate was drawn as a bright core sitting at the 30-day centroid — so it moved around inside the
circular field. His verdict: the circles and the dots are right, *"the orb moving around the chart
doesn't feel right. It feels like it's wrong, that it's not aligned."*

The diagnosis worth keeping: **the eye takes a circle's centre as its origin**, so a bright mass
sitting off-centre reads as a registration error rather than as a position. The information was
true and the perception was wrong, and on a surface whose whole job is to feel inhabitable, the
perception wins. Any future radial object on any Tides surface inherits this — a circular frame
promises a centred subject.

Four centred candidates replaced it, each with its own cost: **A** the centre holds and only the
field's reach and colour change; **B** a bloom whose silhouette *is* the portrait; **C** concentric
arcs per word, precise but closest to reading as an instrument; **D** the dots alone with a thread
through them, most honest and nearly silent in week one. B is the standing recommendation — it is
the only one where what changes between visits is the *shape*, which is the return-motivation the
phase exists for.

**Dispersion encodes confidence, not variability (2026-08-28).** The first drawing derived the
glow's radius from the standard *deviation* of the recent window — and the artboard whose whole
purpose was to show the glow condensing drew it **growing**: 89.8 → 94.5 → 70.4 across a first
week, two months and a year, with the same reversal on the demo slider at 5→7, 12→20 and 90→240.

The cause was a conflation, not a typo. Standard deviation measures *how varied a person is*; the
roadmap asks dispersion to express *how well their centre is known*. Those are different claims,
and the dot field already carries the first one — so the glow and the dots were encoding the same
thing and disagreeing about it. At small n the deviation is noise, and it swamped the confidence
term entirely.

The rule that follows, and it binds whichever candidate is chosen: **the glow says how much is
known (a function of accumulated history, monotone by construction); the dots say how varied you
are.** One encoding per claim. Any element that would need a number to be legible is a meter and
is out regardless.

**Direction chosen, and the cost of the fix named (Tiago, 2026-08-28).** Of the four centred
candidates he took **A (the centre holds)** and **D (constellation)**, D especially — then named
what removing the wandering orb had cost: *"as a user I can't really understand at which point I
am."* Killing the off-centre mark removed the only element that said **you are here**, and D is the
worst case because it carries no aggregate mark at all. Beautiful and unreadable is still
unreadable.

He sent a competitor panel (Nailted) as the thing he *could* read, with the explicit instruction not
to copy it and not to drop what exists. Worth recording why it is not a model: it answers the
question with a labelled *"You're in the ideal zone"*, red/green/blue quadrant fills, and a **50%
"Position accuracy"** ring — three of the [[Not in v1|hard Nevers]] in one composition. **The
question it answers is legitimate; the three mechanisms are not.**

The two observations that came out of studying it, and that generalise:

- **Its blob is only legible because the field around it is labelled.** The zone names and the axis
  arrows do the explaining; the mark itself carries almost nothing. Copying the mark without the
  labelled field would import the weakness and not the strength.
- **Its accuracy ring says what our dispersion glow already says, with a number.** So the gap was
  never a missing mechanism — **it was a missing caption.**

Four answers were drawn (`.claude/design/phase-6-canvas/Candidate[EFGH].dc.html`): the word you live
in most **lights up** while the rest recede; a **contour** drawn around where the days actually
crowd, anchored to real dots rather than floating; the centre **holding still but taking your
colour**; and the **ring rotating** so your answer always sits at the top — the last carrying the
serious cost that labels then move between visits, so the map stops being comparable to yesterday's
on a surface whose job is remembering what it felt like before.

**All four carry one plain line beneath the drawing — *"Mostly okay. Often sad."*** That is the
standing recommendation: words answer *where am I* better than a mark, and Tides is a prose-first
app, so the drawing carries texture and the line carries the answer. Two rules bind it: it states
**frequency only** and must never claim a trend from a frequency count (a first draft read *"more
sad than before"*, a change claim derived from a count, and false); and it uses the user's own five
words, never new vocabulary.

**The design is chosen (Tiago, 2026-08-28): candidate G, with four additions.** The words are listed
outside the graphic on a three-tier ladder — dominant fully lit, second at 80%, the remaining three
at 50%; the graphic breathes rather than sitting static (slow wedge cycles, a dot shimmer, both
frozen under reduce-motion); and faint rings mark each intensity level so the dots read as landing
on something.

**The rings turned out truer than the request.** `intensity` is an integer 1–5, so the dots already
sat at exactly five radii — 16, 37, 58, 79, 100 in the 288 box. The rings reveal structure that was
always there. They are **grid, not gauge**: no value, no fill, no progress, no numeral, which is the
distinction that keeps them clear of the ring ban. Anyone re-litigating "isn't that the banned
ring?" should be pointed here — the banned object is a completion meter.

**Two corrections the designer made to the first build, both worth keeping as rules:**

- **No word may wear the 12 o'clock crown.** `bright` was drawn at the top, and a crown position
  implies a best — an evaluative claim smuggled in by geometry. The ring is rotated 36° so the seam
  falls there instead, which incidentally makes the horizontal a genuine non-evaluative split:
  activated above, settled below.
- **Size at the centre carries confidence, never magnitude.** A magnitude drawn as a size in the
  middle of a circular field is the closest thing in this design to a gauge. The centred hue says
  *which*; the haze radius says *how much is known*; nothing says *how much is good*.

Also settled in the spec: the per-entry angular jitter must be hashed from `entry.id`, never a
per-render PRNG, or the portrait reshuffles on every open — which both destroys the return beat and
misrepresents the person as unstable. The trail connects **10** entries, not 30 (thirty is a
scribble), and it is compliant because [[Philosophy — Three Pillars|Pillar II]] bans lines that
*separate*, not lines that *connect* — the `ConstellationField` precedent.

**A build-round constraint, recorded early:** the client does not hold the archive (`PAGE_SIZE = 15`),
so this needs an additive endpoint, server-recovered `moodSlot`, and a cache-first field that
cross-fades rather than remounting.

**On the gyroscope (Tiago asked; deferred).** `expo-sensors` is not installed and `MoodOrb`'s
`tiltX` is gesture-driven, not sensor-driven, so there is nothing to reuse: it means a new native
dependency, an EAS build, an `NSMotionUsageDescription` string in four locales, and a continuous
sensor read while the screen is open. Deferred as a transform on the whole group — addable later
with zero design lock-in. **No ambient haptics** either: Tides pairs a Light impact with a visual
change on commit, and a continuously buzzing graphic breaks both that rule and the battery.

**The three open decisions were adjudicated (2026-08-28).** Recorded in
`.claude/design/phase-6-open-decisions.md`:

- **The sentence stays frequency-only** — accepted by Tiago (*"don't compare with last month for
  now"*). The engine-gated middle turned out not to exist; see
  [[Pattern Detection (v1.5)#The engine has no self-versus-self drift test (verified 2026-08-28)]].
- **The natal horizon axis is absent, unremarkably, when birth time is missing** — and the
  conversion argument for showing a ghosted version dissolves, because **birth time is free user
  data**. The veiled-preview override is sanctioned for *paywalled depth*; a ghosted axis would be a
  **data-solicitation prompt wearing the paywall's clothes**, soliciting more sensitive birth data
  in a product with open privacy-document problems. The disclosure belongs on the birth-**time**
  field in Settings, where the data is actually entered. The map stays silent.
- **`colors.text.tertiary` 0.48 → 0.52** (4.34:1 → 4.85:1), in its own small PR merged **ahead** of
  the affect-map PR rather than deferred to a later pass. Honest framing: the European Accessibility
  Act very likely does **not** bind Tides (microenterprise exemption) and neither store gates review
  on contrast — do it because it costs an afternoon, not because a regulator is coming.

**Phase 6 ships the map alone — the sky is deferred (Tiago, 2026-08-28).** *"Let's forget about the
sky and the astrology for now."* Ratified after checking the cost, which is lower than it looked:
**the natal object was never shipped.** It existed only in the spec and the canvas artboards, so
dropping it removes nothing from any user's screen. And the premium branch at `You.view.tsx:80-102`
replaces the free **prose**, not the map — the map sits in the avatar position above that branch —
so a premium user gets map + sentence + name + `NatalStory`, strictly more than today and never less
than free. No regression guard needed.

What the deferral buys is the trap-dense half of the phase: the `0° Aries` false stellium, the
house-cusp guard bypass, the client/server chart divergence, the 44° Ascendant problem. It also
makes You **reachable by every user with zero astrology-layer checks**, which is what step 4's
`resolveAvatarTarget` opening actually wants and what the [[Astrology Layer]] detach rewards. The
half that ships is the half that changes daily.

**The design is frozen, not discarded.** Spec §11, `phase-6-natal-chart-semantics.md` and the drawn
artboards all stand, each carrying a deferral header. The `TODO.md` item was **rewritten**, because
its nature changed: it used to say *"needs designer + astrologer + fullstack, do not start without a
dedicated session"*, and that is no longer true — the design round already ran. It is now
**implement-only**, with a designated slot below the map, so the page-competition problem the
2026-08-26 absorption solved cannot recur.

Two things go quiet with it: **§11.4 comes off Tiago's ratification list**, and the Settings
birth-time disclosure line is **not built now** — its motivation left with the object, so it revives
with it.

**The plain consequence, stated because it is his own complaint:** deferring the sky means the natal
prose Tiago called *"poor, not very visual"* on 2026-08-19 **stays exactly as it is** for the
interim. The trade is judged right — the map fixes the page's first impression, which is where that
complaint actually bites — but it is his to accept.

**The build round has run and is complete (2026-08-28)** — 83 commits on `claude/phase-6-map-on-you`, typecheck green across 15 workspaces, 3311 mobile + 1703 server + 50 translation tests. **Both `PHASE-6-SESSION-PROMPT.md` *(removed 2026-10-07, in git history)* and `PHASE-6-BUILD-SESSION-PROMPT.md` *(removed 2026-10-07, in git history)* are now spent.** The live prompt is **`.claude/design/PHASE-6-VERIFICATION-SESSION-PROMPT.md` *(removed 2026-10-07, in git history)***, and it starts from the one thing that matters: **none of this has run on a device.** The twelve build findings ratified during the round are indexed at spec §18.

*Process note worth keeping:* a `/goal` condition is evaluated **literally**, so a clause naming something only Tiago can do — *"open a fresh session and paste the prompt"* — is permanently unmeetable by an agent and blocks every turn until the goal is cleared. That happened on 2026-08-28 and cost a long tail of the session. Phrase goals as the **deliverable**, never as the ritual for starting it.

Artefacts: `.claude/design/phase-6-affect-map-findings.md`,
`.claude/design/phase-6-natal-chart-semantics.md`, `.claude/design/phase-6-canvas/`.

## The build round is under way (2026-08-28)

Implementation started on `claude/phase-6-map-on-you`, which until now was documentation only. What is
settled and landed so far:

**The You composition is closed, email included.** The amended order is
`chrome → map → sentence → name → email → [existing free/premium branch]`. The map absorbs
`AvatarMonogram`, so the old horizontal *avatar + left-aligned name/email* row dissolves into a centred
column, and **email had no specified home** until now — the deferral said only that the row *stays*.
It sits directly under the name in a centred identity block, `spacing[3]` apart, keeping
`typography.label` and `colors.text.tertiary`.

The register cost was **paid in spacing, not in ink**. Keeping the row means the composition does not
reach zero DM Sans, and all three softer levers were refused with reasons: a quieter colour would drop
it to `text.placeholder` at **2.6:1** — actively undoing the AA fix below; the only smaller DM Sans
tokens are `uppercase`, which distorts an address; and Cormorant on an email reaches the goal by
breaking the rule that produced it. What was spent instead is the 2 pt gap that fused name and email
into an iOS-style account header — opened to 12, it costs the row its *grammar* without costing its
*legibility*. **Foot-of-surface placement was refused** because the row must sit outside the
free/premium branch, so relocating it would add a root-level sibling: a larger change than the
placement it serves.

**`text.tertiary` shipped ahead of the map**, as its own commit, for the reason in
[[Color & Sage Discipline]] — and the two rounds cross-checked each other: the 0.48 → 0.52 raise is
exactly what carries this email row over 4.5:1.

**The mirror trap now has a test, which is the only thing that could have caught it.** `moodSlot`
**ascends in heaviness** (0 = `bright`, 4 = `sad`) while valence runs *backwards* along it, so code
reading it as "higher is better" draws every user as their own opposite — **no crash, no failing test,
no visible symptom**. The geometry pins each slot's resulting *core hex* against the spec table and
asserts the heaviest slot lands lower-left, so a change to `MOOD_WORD_COLOR_IDX` or a rename in
`palette.ts` breaks a test instead of silently mirroring the portrait.

Two related disciplines came out of the same build. The orb key is **derived** from the shipped
`MOOD_WORD_COLOR_IDX`, never retyped — and the boundary cost of that is now paid: `MOOD_ORB_KEYS`
moved to `common/lib/` in Phase 7 wave 0 (2026-08-31), so the affect map no longer reaches across
`you/` → `widget/` for it. Two things the `TODO.md` entry got wrong, found by doing it: there were
**seven** importers, not three, and `PALETTE_BY_INDEX` was **already** in `common/` rather than under
`modules/tides/`. The second one matters — it means the rejected alternative was never a promotion,
only an export, so its "fewer moving parts" framing always read better than it was. ⚠️ The move
relocated the duplication rather than removing it: `use-orb-breaths.ts` still keeps its own copy, and
the two are identically *indexed* but differently *shaped* (a `Record` of palette objects, not a key
list), so they are not the one table the entry implied. And the returned geometry carries
**no `nOlder`, share, percentage or previous-window comparison** — the trace layer is capped by *node
count*, so there is no number a later component could accidentally render into a meter.

**The arrival halo got a recency condition, and a standing constraint came with it.** The bloom on the
newest dot was guarded only by a persisted `lastAnnouncedEntryId` — which is null after a reinstall or a
sign-in on a new device *while the archive is intact*, so it would have fired for a forty-day-old entry
while meaning "today landed." It now also requires the newest entry's **local civil day** to be within
**0–2 day-keys** of today (via `localDayKeyOf`, never a UTC compare and never a 72-hour subtraction — an
hours window puts the boundary in an arbitrary place). Its claim narrowed with it, from *today landed* to
**"the newest light is recent, and it is this one."**

That firing condition sits close to a line: a bloom that appears only when a recent check-in exists is
nearer to *rewarding the check-in* than one firing on any unseen id. It stays on the right side of
[[Engagement Mission]] only because of three properties, and the ruling **depends on all three**: it is
deterministic and one-shot (no uncertainty, so not variable reward); it **cannot be lost** (no counter,
no accumulation, no penalty for a gap — a record of presence, not a streak); and **it is never promised**
— named in no copy, no a11y string, no hint, no notification.

> **If the halo is ever given a name in the product, it becomes a reward and this ruling is void.**

The test left for future variants of it: *could the user fail to get it, and would they feel the loss?*
Both must be no — and the second is only no because they were never told it was there.

**The map's window is thirty *entries*, never thirty days — and no calendar window enters the feature
anywhere.** The spec had said both (§3.2 read "30-day window"; §4.1 and the node budget counted 30 marks)
and the token `recentWindow: 30` carried no unit, which is how a document disagrees with itself. Struck as
a drafting error, and the tokens renamed `recentEntries` / `trailEntries` so it cannot recur.

The governing reason is [[Product Promise|*my portrait*]], not implementation purity. §2.4 already hashes
jitter from `entry.id` because a portrait that reshuffles on its own destroys ownership — *the user cannot
tell whether it moved because they checked in or because it always moves.* **A calendar window is that same
defect one layer up:** the sentence would rewrite itself with the passage of time, so a user who skips three
weeks opens You and finds their line changed having done nothing.

> **The portrait changes when the user adds a day, and at no other moment.**

Generalised into a standing rule: **`now` may condition a transient beat; `now` may never condition the
portrait.** The arrival halo keeps its `localDayKeyOf()` read because it is motion that fires once and
writes nothing back. A consequence worth having: **the map's geometry contains no day-boundary comparison
at all**, so it has no timezone hazard to get wrong.

The cost is the sparse user — two entries a month means a 30-entry window spanning fifteen months, and
*"Mostly okay."* would wear the tone of a statement about now. **Paid by fixing the claim, not the data:**
no temporal adverb may appear in any variant (so `.even` loses *"lately"* in all four locales), and no
leader is named from fewer than three days — below that the line falls to the existing "the weather you
have kept" with every label receded.

**The map draws itself in 210 native views at 800 entries**, against a hard 230 budget —
`react-native-svg` allocates a native view per node. The trace decimates by **uniform stride across the
whole chronological span** (so every era is represented, not just the recent end) and raises each kept
dot's alpha to conserve total luminance: an 800-day archive reads *denser and brighter* than a 200-day
one at the same node count, which is how **visible stored value** survives decimation. **No SVG filters
anywhere** — every soft edge is a `<RadialGradient>` stop, because Android's SVG has no filter support
and drops blur silently (the same trap the widgets hit).

**The sentence is rendered by `AffectMap`, not by `You.view` — and that is load-bearing, not a
convenience.** §12's render order puts it outside the 288×316 box, but §7.1 stages it *inside* the
arrival at t=260 and §10.5 requires it to cross-fade with the field rather than swap. Neither is
possible from the composer. The component therefore emits `[box][spacing[3]][sentence]` and the composer
places the identity block after it. **Anyone "tidying" the sentence up into `You.view` breaks the
arrival staging and the cross-fade at once.**

**The map reserves its own footprint while the field is unknown — and draws nothing in it.** The
component originally returned `null` whenever it had no field, which conflated *known-empty* with
*not-yet-read*. On a first uncached open that meant the name, email and natal prose painted high and then
slid down ~354 pt under the reading eye — on **every user with entries**, and it is the exact defect the
spec's own cross-fade rule names (*"a portrait that pops or re-lays-out on refresh is a worse defect than
a stale one"*). No build agent reported it; `designer` found it reading the finished code.

The fix is an empty, accessibility-hidden `View` at the map's exact height — **no skeleton, no shimmer,
no spinner, no placeholder haze, no text.** Standard UX guidance here says *show a skeleton*; that is
overridden by the ban on ever captioning a missing thing, and by the calm posture. The space is held; the
space stays empty. **Known-empty still renders nothing and reserves nothing** — a user with zero
check-ins sees no hole where a portrait would be.

> Reserve for what is **unknown**. Draw nothing for what is **absent**. Those are different states and
> collapsing them is how the reflow shipped.

**Deliberately not built:** the `natalSky` size tokens and every `you.sky.*` string. The spec lists
them beside the map's own, but the sky is deferred and shipping its tokens now would be dead code.

## Phase 6 merged, then the first device launch found two fatal crashes (2026-08-31)

**Phase 6 merged to `main` via PR #136 on 2026-08-29**, on tests and typecheck alone — the device
pass had never happened. It happened on 2026-08-31, on a Xiaomi 17 Ultra against the local Docker
server with 215 seeded entries, and **the affect map crashed the whole app on the You screen within
minutes.** Then the fix for that crash crashed it again, differently. Both were live on `main`; both
were invisible to **5,014 passing tests**.

1. **`IllegalArgumentException: ending radius must be > 0`.** `arrival.haloRadius` initialises to
   `0` and animates up; the halo `Circle` is filled with an objectBoundingBox `RadialGradient`, so on
   the first drawn frame the gradient's box is degenerate and Android's constructor throws rather than
   degrading. The render gate is `field.newest && haloArmed` — **a recent check-in** — so it crashed
   precisely the returning users the arrival halo exists for, and a user with no recent entry never
   saw it.
2. **`[Worklets] Tried to synchronously call a non-worklet function`** — introduced *by the fix*,
   which extracted the radius expression into a module function so it could be unit-tested. See
   [[Motion]] for the full lesson; it is the second occurrence of a defect first recorded 2026-08-24.

Fixed by inlining `Math.max(…, MIN_GRADIENT_RADIUS)` into the worklet body — no timing constant, no
`withTiming`, no arrival curve touched — plus a source-shape test validated by reintroducing the bug.
Branch `claude/fix-affect-map-halo-radius-crash`.

**🔴 And what shipped is not the design Tiago chose.** The design round ended on
`annotations[id="chosen"]` in `canvas.json`: **Candidate G plus four additions** — the five words
listed *outside* the graphic on a three-tier ladder (dominant lit, second 80 %, rest 50 %), slow
breathing on the **wedges**, a shimmer on the dots, and **five faint rings** at the intensity radii
(16/37/58/79/100), *"grid, not gauge: no value, no fill, no progress, no numeral."* None of the
structure was built. `wedge` appears **zero** times in the You module; there is no ring geometry
anywhere; the words sit in a ring *around* the graphic instead of a ladder beneath it; the dots are
joined by **Direction D's** trail; and the layer-off line *"Every day you have held is in here
somewhere"* never entered `packages/translations`. The spec bans the shimmer outright, in three
places.

`phase-6-affect-map-spec.md` was written in the **same commit** that recorded the choice
(`92319170 docs(design): candidate G chosen, and no word wears the crown`), and describes a different
object; the build then correctly implemented the spec, so nobody downstream had reason to look. The
failure mode worth naming: **the spec dropped three of four chosen elements without recording a
refusal.** A refusal with a reason is legitimate — §14 exists for exactly that — a silent one is how
this happened. Redesign round briefed in `.claude/design/PHASE-6-REDESIGN-SESSION-PROMPT.md` *(removed 2026-10-07, in git history)*; the
spec's non-geometry work stays.

**What the map looks like, now that anyone has seen it.** Field centred on the screen's centre line
(measured 599.5 from the edge-anchored side labels, 601 from the centre-anchored top pair, against a
600 screen centre) — the horizontal geometry is right. The **vertical** centring of the label ring,
the known risk after a ~6.6 px lopsided ring shipped once in the artboards, **remains unsettled**:
mirrored pairs differ by 7–9.5 px, but that is fully explained by descenders (*inquieto*'s q,
*a gusto*'s g), and ink centroids cannot recover a layout box. Settling it needs instrumentation or a
designer's eye, not a screenshot.

**The seed scripts are not fit for affect-map QA**, found the same session: `seed:account` leaves
`moodSlot` **NULL** on every row (it was built for pattern detection, and the map reads `moodSlot`
for angle), while `seed-journey` sets it but makes `moodSlot` and `intensity` **perfectly
correlated** — one diagonal arm instead of a field. Both need a fix, or affect-map QA needs its own
seed.

## Phase 7 is in flight, and 5b is now last (2026-08-29)

Tiago moved Phase 7 ahead of 5b and named **5b the final phase**. The reasoning is the one that put
5b behind a legal read to begin with: it is the only phase whose content comes from *other users*, so
it carries a compliance surface no other phase does, and there is no reason for it to gate work that
is purely about the individual. Phase 8 stays unscheduled.

**The round is organised as three rounds, mirroring Phase 6** — gate-and-spec (docs only), build,
then check. Roster and dependency graph: `.claude/design/PHASE-7-ROUND-PLAN.md` *(removed 2026-10-07, in git history)*.

The gate leads, because the roadmap's own rule is absolute: *`tides-legal` confirms the choice
**before** authoring starts.* Round A therefore opens with three parallel agents — the legal ruling
(Art. 9 verdict, health-app verdict, the **device-only vs. server-synced storage fork**, the shape of
a compliant consent, the clauses to draft), a facts pass on WHO-5 itself (licensing **for
adaptations**, which official translations exist — Catalan is the expected gap — and the nuance that
WHO-5 carries published depression cut-offs despite being framed as a wellbeing measure), and a
read-only map of the code surface the build will touch. `tides-psychologist` authors the items and
`designer` specs the surface only after the ruling lands.

**Round A closes on Tiago, not on an agent.** Three decisions cannot be made by the crew: whether the
answers leave the device, whether the questionnaire is free or a [[Tides+ Monetization|Tides+]] depth,
and whether its output annotates the affect map or stands beside it.

**The branch question is settled (2026-08-31): Phase 7 builds off `main`.** The instruction to branch
off `claude/phase-6-map-on-you` is dead — Phase 6 merged (PR #136), the two fatal crash fixes and the
whole redesign merged (PR #137), and the masthead and breath merged (PR #138). `main` now carries the
device-verified You surface, and `claude/phase-6-map-on-you` held only the Phase 7 documents, which are
merged into `claude/phase-7-questionnaire` rather than left stranded.

Two constraints carried into the build: a 10-item flow must show its shape **without a completion
counter** (a progress bar is a hard Never — `designer`'s problem to solve, not a rule to negotiate),
and anything the questionnaire stores must appear in the **export and deletion** paths in the same PR.


## The lines held

Everything above is checked against the [[Engagement Mission]] bans and the [[Not in v1|Never list]]: no streaks, no meters, **no accuracy percentage or ring** on the map (a completion bar in costume), no evaluative zones, no numeric cross-user comparison. The collective-mood card is **floor-gated, never fabricated** — a faked value would be Barnum personalisation, which is banned by name, and a deceptive-behaviour risk on Play.

Research note: no app in the category (Daylio, Bearable, How We Feel, Finch, Exist, Welltory, Oura, Whoop, Apple Health) ships a cross-user mood aggregate at all. Apple Health ships a dead Trends tab for up to 180 days; Welltory sells silence as a trust feature. The case for filling Notice is narrower than "the tab looks empty" — it is that one tab has structurally nothing and one surface will not open.


> **Where Phase 7 lives (resolved 2026-08-31).** The six documents under `.claude/design/phase-7-*`
> and `.claude/legal/phase-7-instrument-assessment.md` were stranded on `claude/phase-6-map-on-you`
> for two days — not on `main`, so a session grepping the working tree found nothing and could
> conclude Phase 7 had not started. They now live on **`claude/phase-7-questionnaire`**, branched off
> `main` and carrying the merged doc commits. `PHASE-7-ROUND-PLAN.md` *(removed 2026-10-07, in git history)*'s branch instruction is stale
> and superseded: PRs #136, #137 and #138 all merged, so `main` holds the device-verified You surface
> and Phase 7 builds off it. See [[Design Specs Index]] and `.claude/design/PHASE-7-SESSION-PROMPT.md` *(removed 2026-10-07, in git history)*.

## Round A is complete — and Phase 7 is not the feature the roadmap described (2026-08-29)

Five documents, all docs-only: `phase-7-instrument-research.md`, `phase-7-surface-map.md`,
`.claude/legal/phase-7-instrument-assessment.md`, `phase-7-items-en.md`,
`phase-7-questionnaire-spec.md`. The legal gate is in [[Legal & Privacy]]; what changed for the
*product* is here.

**The instrument is six original items, not ten WHO-5-adjacent ones.** The copyright ruling forced
original authoring; the psychologist then argued the count down from ten and the designer ratified
it. The argument is worth keeping: *ten questions is a form, six is a conversation* — and **the
no-result ending is what caps the length**, because the longer the flow, the more the user is owed
at an ending that by law gives nothing back. The construct is *the felt texture of a recent stretch
of living*, in six facets — tempo, weight, movement, contact, agency, legibility. Two of those have
no instrument neighbourhood at all. **Rest is absent from every item, option and line of framing** —
it is a symptom domain in PHQ-9 *and* WHO-5 item 4, so nothing goes near a bed.

**The no-score rule is enforced by construction, not by discipline.** No two items share a response
set; the counts run `5 / 4 / 5 / 4 / 4 / 3`, three of them genuinely unordered. There is no common
unit, so a total is not merely banned — it is **undefined**. An implementer would have to first
invent numbers for unordered textures and then a common scale across six incompatible sets. Since
"no score is ever computed" is load-bearing for the health-app verdict, making it structurally
unavailable is the design's best move. The response control inherits this: it must **not imply a
ladder where none exists**, or the *control* would assert an ordering the items removed.

**The emotional hole is solved at the opening, not the ending.** The framing says out loud, before
item 1, that nothing comes back — so the ending is a **kept promise, not a withheld answer**. A
residual hole for someone answering in a raw state is named rather than written around.

**The host needed no spike, and the surface map's open question was moot.** It asked whether a
second `NavigationContainer` may nest inside the app shell. It never has to be answered: **the
authed app has no `NavigationContainer` at all** — `authed-app.tsx` composes absolutely-positioned
siblings with their own transition hooks and `BackHandler` subscriptions, and React Navigation's
stack lives only in the pre-auth wizard. The flow is a full-screen sibling overlay in a pattern
already shipped four times.

**Designer decisions that reach beyond Phase 7:** the questionnaire is **free** — the designer's
ethical argument was tested against the business at Tiago's request and the free verdict stands on
harder grounds (`.claude/design/phase-7-monetization-ruling.md`, 2026-08-30): gating would have been
legally defensible, but the feature is designed to return nothing visible, so a gate would sell an
absence — [[Tides+ Monetization]] records it; the stanza is unchanged and no `isPremium` read may
appear anywhere in the Phase 7 build; the offer appears on a
**three-appearance budget**, never counted or referenced, judged compliant on the same reasoning
phase 6 used for `n ≥ 5`; and only **one** map channel is wired (dispersion), leaving the position
priors of three items deliberately unspent rather than inventing coordinates for phrases.

**Ten flags are open in the spec's §17 and eight lawyer questions in the assessment's §10.** Round A
closes on Tiago, not on an agent.

## Round A closed, and round B is building (2026-08-31)

**Tiago answered all four open decisions, and every one landed on the documents' own recommendation** —
so §17's alternatives are now *refused*, not pending, and they are frozen in a decision block at the head
of spec §17 rather than left to be remembered:

| decision | ruling |
|---|---|
| the storage fork | **server sync** — one row per completed response, `onDelete: Cascade`, carrying the item-set and consent-copy version identifiers |
| `creditPerAnswer` | **3**, shipped as specified, **tuned in round C on a device at n = 3 and n = 30**; bounds unchanged (never below 2, never above 3) |
| the offer's placement | **between the identity block and the natal branch** — referential adjacency beat compositional purity, because after the branch a premium account with a long `NatalStory` very likely never scrolls to it |
| the Settings door | **survives a decline and a withdrawal** — a row three levels inside Settings is an affordance, not an offer |

⚠️ **The storage ruling carries a condition, not just a verdict:** server storage is licensed **only**
because the answers stay in the EU and never enter an AI prompt. If either changes the ruling is void and
re-runs. That is a permanent engineering constraint, not a preference.

**The branch confusion is over.** Every Phase 7 document spent two days stranded on
`claude/phase-6-map-on-you` — not on `main`, so a fresh session grepping the working tree found nothing
and could conclude Phase 7 had not started. They now live on **`claude/phase-7-questionnaire`**, off
`main`, which carries the device-verified You surface after PRs #136, #137 and #138 all merged.

**Round B's slice list is `.claude/design/PHASE-7-SLICE-LIST.md`** — five waves. **Wave 0 is the
inherited bug list and it leads**, for two reasons that are not housekeeping: the `isSuccess`-ignores-
`enabled` defect is **the exact shape that breaks *"nothing is written until an explicit end-of-flow
act"***, so it must close before a write path exists; and the `natalStoryCache` residue is ruled first so
that two consent-gated stores with withdrawal paths follow **one** pattern rather than two.

**What round A did not close, and what still gates the release:** the eight lawyer questions **L1–L8**
(**L1 can end the feature**; **L7 goes to an IP lawyer, not the DP lawyer**), and two Console facts only
Tiago can read — **V1** the Play category, developer account type and Health apps declaration, and **V4**
the Apple category contradiction. Round B builds against an open L1 deliberately; **nothing reaches a
real user until it is answered.**

**Phase 7 also inherits the You-surface bug list (Tiago, 2026-08-31).** Eight open `TODO.md` items were
carried through Phase 6 twice and are now in scope, listed in `.claude/design/PHASE-7-SESSION-PROMPT.md` *(removed 2026-10-07, in git history)*.
Two of them bear on Phase 7's own legal gates rather than being housekeeping:

- ⚠️ **`isSuccess` ignores `enabled`** (`use-query.ts:81`) is **the exact shape that breaks *"nothing is
  written until an explicit end-of-flow act"*** — any hook pairing a store-backed `useQuery` with an
  effect keyed on `isSuccess` writes *while disabled*, on store-resident data, with no network call to
  make it visible. Swept in one file only so far. The sweep belongs **before** the flow is built.
- ⚠️ **The mood dictionary's gender exposure** is why the standing rule is **never predicate a mood word
  of the user**: ES exposes one word, CA and PT-BR two each, and the Catalan one is `trist` — the
  heaviest in the set and the likeliest to be read in a low moment. A frame like *"the days you felt
  ___"* makes the frozen adjective agree with **whoever is reading**, and a screen-reader announcement
  has no visible label to reinterpret against. Phase 7 authors new copy about felt states, so it is the
  most likely place to amplify it.

Sequencing note: the **`natalStoryCache` residue** is fixed *before* the build, because Phase 7 adds a
second consent-gated store with a withdrawal path and the residue question should be answered once, not
twice. `TODO.md`'s release gate, App Store unknowns, i18n sweep and the Phase 3/4/5a items stay out of
scope.

## The page becomes objects — the card round (2026-09-02, Tiago)

Tiago rejected the prose-led plan for the layer-off page: *"Tides needs more graphics, the app feels
like a bunch of text to read… The elements must be presented in cards… I'm tired of TIDES full of
texts and sentences, it starts to boring me."* Two follow-up rulings settled the register: **real
numbers, drawn beautifully** (the digit ban is lifted on Eco) and **prose becomes card captions**
(the existing sentences survive *inside* cards, not as the page's floating content). New spec:
`.claude/design/eco-cards-spec.md`.

**The diagnosis, which is not "we needed boxes."** The layer-off page contained **zero drawn
objects** — every element was a sentence — while [[Screens|Journey]] already renders `RailNode` with
a 40pt moon (64 today) and a mood wash. Tiago pointed at Journey because Journey has *figures*.
Underneath that: the screen **changed species**. An astrology insight screen *publishes* —
calendar-driven, always-on, needing no user data, which is why Co–Star, CHANI and The Pattern have
no empty state. A mood tracker's *computes*, and computed surfaces need entries (45 for a pattern,
12 for a leaning). Eco was publishing; the detach made it computing; nobody re-composed it. Daylio,
the one competitor with the same problem, answers it with a bare *"We need more data"* and survives
only because Stats is not the landing tab.

**Three rulings retired**, each with its reason recorded rather than silently dropped:

| retired | why |
|---|---|
| `justifyContent: 'center'` (2026-08-26b) | gave `free ÷ 2`, so the first line landed at a different height every day — a float, not a frame — and left the header scrim with nothing to catch |
| the one-line-per-chapter law | written for a page of sentences; **superseded by**: *one card, one graphic, one number, one caption. Blocks add cards; a card adds exactly one caption.* Card count capped at **five** |
| `eco-page-composition-spec.md` §9's outer-margin tier | existed only to describe the centring; a derivation for a deleted property is how the property returns |

**The register rule that keeps it from being a dashboard:** a dashboard answers *"what are all my
metrics?"* — uniform tiles, the reader compares. An **almanac** answers *"what was remarkable?"* —
a few singular facts, each its own object, the reader remembers. Enforceable: one subject numeral
per card · one column never a grid · **every card a different shape family** (disc-row, arc, dotted
curve, filled area, glyph — this is the answer to "three identical rectangles") · no axis, gridline,
legend, ring or draw-on animation · **a card with no data is absent**, never a placeholder.

**Five cards:** THE MOON (112pt disc, illumination as the numeral, the four nearest stations dated
beneath — today marked by *scale*, not a travelling dot, which removes the progress-bar risk
structurally) · THE LIGHT (solar arc whose *height is the season*, sunset as the numeral) · THE
WARMTH (dotted curve, week's high) · THE AIR (filled area, `1021 → 1004`) · THE ROOM (glyph, and
the sanctioned card with **zero** numerals, because quantifying the room is the comparison ban).
The gathering line closes the page **unframed** — it has no surface because it is not a
measurement.

**Findings become captions, not cards.** A `leaning-warmth` or `pattern-warmth` *replaces* the
descriptive caption under THE WARMTH; pressure findings go under THE AIR. Semantically exact (the
claim sits on its own evidence), compositionally free, and the strongest "visible stored value"
available: the card you have watched for a month quietly starts speaking about you — no badge, no
meter, no arrival animation. This **supersedes `EarnedCard`**, which was specced and is not to be
built.

**Mood never appears in any Eco card** — not as value, superlative, or colour. Colouring the
curve's seven dots by mood was rejected: seven points is far below any threshold at which a visual
relationship is trustworthy, and inviting the eye to find one does what the engine's BH-FDR, effect
floors and replication exist to prevent, with none of the safeguards. *Echoes draws what was around
you; it never scores you.* This also settles the evaluative-framing risk — no "best day."

**Blocks are switchable, with a floor.** Five switches (`light`, `warmth`, `air`, `room`,
`findings`); `moon` and `gathering` are not switchable and together form **`ECHOES_FLOOR`**, a
named constant. Card off → the page is shorter; voice off → captions revert. Order is fixed by
spec, never by enabling order. Prefs are **client-side** beside `notify-prefs` — display
preferences with no consent dimension, so **defaults are on and a corrupt read resolves on** (the
inverse of `DEFAULT_NOTIFY_PREFS`, deliberately: resolving off would silently empty a working
page) — **but an explicit `off` is never migrated back on.** No master switch.

**Pillar II is deliberately widened**, and the boundary must stay written down or the register will
migrate: cards have *no borders* and are separated by 20pt of canvas, so they are grounds for drawn
objects rather than separators — **but Eco is now the app's object-dense surface, and Today and
Journey do not follow.**

### THE AIR broke the rule stated one section above it (2026-09-02)

`§1` rule 1 is *"one subject numeral per card."* THE AIR then specified the pressure **range** —
`1021 ⟶ 1004` — which is **two**. A typeface measurement is what made it visible, not what caused
it: DM Sans sets `0` at 693 units and `1` at 302 (**2.29×**), and no bundled weight carries `tnum`,
so the two halves differ **23%** in width and the chevron between them would sit visibly
off-centre, shifting daily. The widths were the symptom; the rule violation was the disease.

The card now shows the week's **swing** (`max − min`, always positive) as a single centred value
with `hPa` stacked beneath. Better on five counts: it obeys the rule · the alignment problem
**disappears** rather than being managed · the chevron primitive is deleted · *"the air moved
through 17 hectopascals"* is a fact a reader can hold, where a range makes them do subtraction · and
it makes the graphic **load-bearing** — the filled area becomes the only carrier of direction. The
numeral says how much, the shape says which way. New gate `AIR_MIN_SWING_HPA = 6`, a **floor and
not a fact**, tunable on device.

> **Invariant now on the card system: Eco cards never place two numerals in a relationship that
> requires equal digit advances.** Every numeral is either the single centred subject of its card,
> or independently centred under its own mark. A future card proposing a column of numbers must
> solve alignment explicitly — the remedy is the house pattern (`sizes.stepper.numeralMinWidth`):
> `minWidth = maxDigits × 0.693em × fontSize`, since `0` is the widest digit.

`fontVariant: ['tabular-nums']` was **stripped** from the three new tokens rather than kept for a
later upgrade — there is no upgrade, since no Google-Fonts DM Sans carries `tnum` at any weight, so
the path is sourcing a different TTF. And an inert declaration that looks like a guarantee is a
**false affordance**: it invites the next agent to build a column believing alignment is handled,
which is exactly what nearly happened here. See [[Typography]] for the measurements and the ~20
pre-existing sites.

### Built so far, and the two constraints that are typed rather than trusted (2026-09-02)

`MoonPhase.mirrored` (southern hemisphere, default `false` so nothing shipped moves) · the three
`card*` type tokens + `colors.text.measure` · the **`EchoCard`** shell · **`solarEventsFor`** ·
`select-week-series.ts` · **THE WARMTH** and **THE AIR**. 4107 mobile tests, 302 astro.

**Two card-system rules are enforced by the type system, not by convention** — the reason being that
convention-enforced rules decay and these two are what keep the page an almanac:

```ts
type EchoCardBody =
  | { measure: EchoCardMeasure; caption?: never }   // numeral ALWAYS carries a caption
  | { measure?: never; caption: string }            // THE ROOM: caption, no numeral
```

A numeral cannot exist without a caption — *a number without a sentence is a metric; a number with
one is a fact about your life*. The stacked line's **unit-or-note** exclusivity is a four-member
union in the same shape (*three values is a dashboard tile*). Both are pinned with
`@ts-expect-error` on the declaration, so `tsc` **fails** if either is ever loosened.

**Open, surfaced by pairing the two week cards on one screen:** `selectWeekWeather` (the caption)
bands on `apparentTemperatureC ?? temperatureC`, while THE WARMTH's numeral and curve use
`temperatureC` only, per the ruling that apparent is never substituted silently. Both are
individually right; together, on a windy week, the caption can say the days ran *mild* while the
numeral shows a real-air high outside that band, with nothing telling the reader the two sentences
measure different things. With the designer.

### The chart was going to lie, and the label was the patch (2026-09-02)

Asking the designer *where to put THE WARMTH's low* surfaced something worse than a misplaced label.
**Normalising the curve to its own min/max makes it lie:** a week that ran **21–22 °C** draws with
the same dramatic peaks and valleys as one that ran **8–24 °C** — identical shapes, wildly different
weeks. The classic sparkline lie. The low annotation was only ever a way to let the reader
**calibrate a curve that should not have needed calibrating**.

**Fix: `WARMTH_MIN_SPAN_C = 6`** — the 64pt band always represents at least 6 °C, so a narrow week
occupies proportionally less of it and reads **truthfully flat**, while a wide week normalises to its
actual range and fills it. The curve then carries **magnitude and shape**, the low earns nothing on
screen, and it drops to the `accessibilityLabel` where it costs no pixels and still reaches a reader
who wants the range.

**One implementation detail the design note did not state, and it is load-bearing: the series is
*centred* in the band, never anchored to its floor.** Flooring the span and then anchoring to the
bottom would make a narrow week hug the base of the card rather than read as flat-and-centred — the
same lie in a different direction, since the reader would infer a low week rather than a still one.
Floor the span, centre the series.

> ⚠️ **`WARMTH_MIN_SPAN_C` and `AIR_MIN_SWING_HPA` both equal 6 and are unrelated. Never unify
> them.** THE AIR needs no span floor: its gate excludes the flat case **by absence**, and above the
> gate its numeral carries the magnitude normalisation loses. Two cards, two routes to the same
> honesty — which reads as inconsistency to anyone who does not know why, hence writing it down.

**And the general lesson, which outlives this card:** a normalised chart with no scale is a shape
without a size. Either the numeral supplies the size (THE AIR), or the normalisation needs a floor
(THE WARMTH). A chart on this page may never be free to imply drama it does not have.

### "A number the user can falsify must be the number they would check" (2026-09-02)

The caption and the curve on THE WARMTH were measuring different things — `selectWeekWeather` banded
on `apparentTemperatureC ?? temperatureC`, the numeral and curve used `temperatureC` only. Both were
individually right; together, on a windy week, the caption could say *mild* while the numeral showed
a real-air high outside that band.

The deciding test is worth keeping as a general rule:

> **A number the user can falsify must be the number they would check.**

`24°` — bare degree, no scale letter — is read as air temperature and checked against memory or a
weather app; apparent sits 4–6 °C away in wind, so the card would show a number the user *knows* is
wrong with no way to discover why. That also rules out the tempting inverse (make the whole card
apparent-throughout, since *THE WARMTH* is a good name for a felt quantity).

Splitting the registers — *caption says how it felt, numeral says what the air was* — maps
seductively onto Cormorant-is-felt / DM-Sans-is-done and **fails**: two quantities on one small
surface, asking the reader to hold the distinction, on the app's calmest screen. [[Philosophy —
Three Pillars|Pillar I]] says one focus.

**Banding moves to `temperatureC` globally, never behind a parameter** — if Journey and Eco band the
same week differently, one week gets two words on two screens, the same defect one level up.
`apparentTemperatureC` stays a caption fact and a pattern-engine input; it simply never sets a band
or a numeral again. **No string changes in any locale** — that part held.

> 🔴 **"Second-order" was wrong, and measuring it is what showed why.** The ruling called this *"a
> re-binning, not a re-authoring"*. Measured against a year of hourly Open-Meteo archive data for
> Barcelona, São Paulo, Lisbon and Mexico City — 1,436 trailing-7-day windows, 20:00 as the day's
> check-in — **29.2% of weeks produce a different `notice.week.*` outcome** (25.0% change sentence
> *family*; 4.2% swap a word). Per city 22.3 / 29.5 / 30.1 / 34.8%; a sparse writer keeping 4 of 7
> days gives 30.3%, so it is not an artefact of assuming daily check-ins.
>
> **The mechanism the estimate missed:** mean |apparent − air| is only **~1.5 °C**, which is exactly
> why the thresholds look "approximately the same" — but the span family keys on **both ends**
> crossing a boundary, so the shift is applied **twice** and flips a quarter of weeks across the
> 6/13/20/26 lines. **Small per-reading difference, large per-week difference.** Generalises: when a
> classifier keys on a *range*, a per-reading error compounds; estimating from the per-reading delta
> will always under-predict.
>
> **Nothing collapsed.** All five band words survive (`mild` 813→862, `warm` 512→631, `cool`
> 381→298, `hot` 256→203, `cold` 61→9) and family variety holds (`narrow` 353→373, `moderate`
> 691→730, `wide` 144→85, `wet` unchanged). Two real effects: **`span.wide` drops ~41%** — air spans
> less than apparent, so the catalog's most dramatic sentence gets rarer — and **`cold` nearly
> vanishes in warm cities**, because wind chill was what produced it there.
>
> **And it removed a pre-existing split rather than creating one.** Journey's light reflection
> (`select-light-reflection.ts:207`) **already read `temperatureC`**, so before this the week caption
> was the *only* temperature statement in the app banding on apparent. The ruling was more correct
> than the reasoning that reached it.

### The week was a moving average wearing a week's clothing (2026-09-02)

THE AIR's caption families could **flip on one new check-in** — a reader returning Thursday would
read *"One air stood over the days you kept"* where Tuesday said *"The days you kept did not all
stand under the same air."* Same week, opposite claims. The tempting fixes were hysteresis, or the
leaning's no-flip silence.

**The designer refused both and diagnosed the input instead.** The card is titled with a window, is
called *your week*, and Tiago asked for *"previous week info"* — but it was specced as a **daily
rolling 7-day window**. Every defect followed from that mismatch: one check-in changes the sample so
a verdict flips; the flip lands **precisely on the days the user checks in**, which is a bad reward
for engagement; and the `windowLabel` silently becomes tomorrow's, so the card's own honesty
mechanism is invisible at 11pt.

> **Both week cards now describe the previous complete ISO week (Mon–Sun) and change once, on
> Monday** — window, curve, numeral and caption together. The classifier's input is fixed for seven
> days and **cannot** flip; when it does change, the window changed with it by a full week.

**Why the leaning's no-flip precedent does *not* transfer** — worth recording so it is not reapplied:
the leaning is a **lone sentence**, so its silence costs one line. THE AIR is a graphic **plus** a
numeral **plus** a caption, so silence would either strand a numeral without its mandatory caption or
make a whole drawn object appear and disappear — a far larger perceptual event, firing on check-in
days. **Accepted costs:** Monday is the only day these two change (daily freshness rests on the moon,
light and room cards, two of which live at n=0), and a new user sees no week cards until their first
Monday — correct rather than unfortunate, since they have no complete week.

**The classifier that came with it:** least-squares slope against **elapsed days, never point index**
(index would treat a four-day gap as one step), with `trendRatio = trendSpan / swing` making the four
families **disjoint by construction** — a broad hump has near-zero slope, so it can never be `steady`
unless its swing is also small, and if its swing is large it is `unsettled`. No tie-break needed.

### 🔴 A weekly cadence makes 52 the annual variant budget

**The consequence the designer flagged against its own ruling**, and the reason it was caught in
time: a fixed week takes a user from ~365 highly-autocorrelated verdicts a year to **52 independent
ones**, which makes variant depth matter far more than it did.

> 4 families × 3 variants = **12 strings for an entire year.** With realistic family skew
> (`falling`/`rising` require both a trend ratio and a minimum excursion, so `unsettled` and `steady`
> dominate), a user plausibly sees **6–8 distinct sentences a year, each about seven times.**

**Standing rule: three-variant families are not enough on any weekly-cadence catalog. Five is the
floor.** Requesting more variants while a catalog is still English-only is nearly free; requesting
them after translation is a second commission across four locales. **Ask before the round is
written.**

The acceptance measure is **distinct *resolved strings*, counted after variant rotation, not
families** — bar ≥ 20 across 52 weeks. **If it fails the fix is more authored variants, never
reverting the banding or the window.**

> ⚠️ **Superseded 2026-09-02 — see *Count observations, not strings* below.** This bar measured
> interpolation rather than observation, and the catalog it governed cleared it while making a handful
> of distinct statements. The live measure is **≥ 12 sentence skeletons**, and the remedy is **new
> observation families**, not more variants of the one already there.

### The gap found before building — THE LIGHT needs astronomy that does not exist

The card's numeral is a **sunset clock time**, but `daylightHours` returns a **duration**, and
`packages/astro` has **no sunrise, sunset, solar-noon or equation-of-time function at all**
(verified: zero matches). `WeatherSnapshot.sunriseAt`/`sunsetAt` cannot substitute — they are
history for days the user *wrote*, and this card describes **today**, including for a user with no
entries. Resolution: NOAA solar-position math into `packages/astro` (`feedback_packages_astro`),
taking latitude **and longitude** (both on `User`) plus the device zone, tested against fixture
cities — Barcelona, São Paulo (southern), Belém (equatorial) — and **the polar case must return a
defined result rather than NaN, with the card absent rather than rendering a broken time.**

Also blocking: `MoonPhase.buildLitPath` draws **northern-hemisphere limb geometry
unconditionally**. Wrong today on Journey and Today at small sizes; at **112pt it is an obvious
defect to the PT-BR majority**. A `mirrored` prop defaulting `false` fixes Eco without changing any
shipped surface.

**Open, measured locally but not on prod:** weather coverage. The local (seeded) DB shows 99.9% for
both `temperatureC` and `pressureHpa` — which validates the *query*, not the *cohort*
(`pattern-detection-data-prerequisites.md` §3 records that live coverage has never been measured).
If real coverage is poor, WARMTH and AIR are frequently absent for reasons unrelated to entry
count. Query kept for a prod run.

### Count observations, not strings — the acceptance measure was measuring the wrong thing (2026-09-02)

The bar recorded above — **≥ 20 distinct resolved strings across 52 weeks** — was retired the day it
was tested against the catalog it governed. `notice.week.*` resolves to well over 40 distinct strings
(`${band}` ×5, `${low}`/`${high}` pairs, `${weekday}` ×7) and clears 20 comfortably, while making only
a handful of distinct **observations**. *"…ran from the cool to the warm"* and *"…from the mild to the
warm"* are two resolved strings and **one sentence**.

> **Count live sentence skeletons, not resolved strings.** Interpolation multiplies strings without
> adding observations, and a reader feels the observation. The bar is **≥ 12 live skeletons**.

The recount that followed corrected the numbers in both directions: `notice.week.*` holds **11 sentence
keys**, not 8; **8** are reachable at the card's own gate, not ~5; and the three `single.*` skeletons
were **never live on THE WARMTH at all**, because the card was absent below `WARMTH_MIN_DAYS = 2` and
they were reachable only via the days-chapter path the recomposition removes. So the recomposition
loses a **state**, not three sentences.

**The conclusion survived on better ground.** Span dominance is **structural, not distributional**:
`wet.*` fires only when rain fell on *exactly one* kept day, so every week with zero — or two or more —
rainy days falls through to `span.*` regardless of climate. The problem was never the count; it was the
mass sitting on four skeletons, put there by the precedence itself.

### A guarantee belongs where a test can assert it; a register belongs where it can breathe (2026-09-02)

An earlier brief told the copy round *"the caption is the only place direction exists in words."*
Applied strictly it **fails four of the twelve accepted AIR lines** — and those four are good precisely
*because* they stepped away from direction to say something else.

> **The `accessibilityLabel` carries direction, always, and is asserted. The caption carries direction
> *usually*, as a register choice.**

This required correcting the parity principle too: **the label carries what the card *shows*, including
what the graphic shows.** THE WARMTH's drawn low failed that test; a hidden slope passes it. Generalises
past this page — an unlintable guarantee stated in prose costs more than it buys.

### Four new observation families for THE WARMTH, and the precedence that seats them (2026-09-02)

More variants of the span skeleton would have multiplied phrasings of one idea. The fix is **new
observations**, ranked by singularity — the almanac rule applied to prose, *what was remarkable?*

```
0  ONE DAY          kept === 1                             single.rain.v1 | single.v1|v2
1  THE WATER  most  wet >= ceil(kept × 0.6), kept >= 3      water.most.v1|v2
2  THE DAY APART    gap test, kept >= 3                     apart.peak|dip .v1|v2
3  THE WATER  rest  wet === 1 → wet.v1|v2 · wet >= 2 → water.some.v1|v2
4  THE FELT AIR     >= 3 paired days, one sign, |mean| >= 4 felt.colder|warmer .v1|v2
5  THE SPAN         narrow | moderate | wide                v1|v2, and v3 when kept >= 4
```

Five slots, first match wins, exactly one fires. **Every new slot draws from `span`, which is the
point.** Live total **23** skeletons (26 with `single.*` restored), **no new interpolation slot** —
`band | low | high | weekday` covers all four families, so `WeekWeatherVarKey` is untouched.

- **`WARMTH_WATER_MOST_SHARE = 0.6` is chosen so its sentence is *entailed*, not merely likely.**
  `ceil(0.6n) > n/2` at every kept count 3–7, so *"more days came with rain than without"* is
  arithmetically true whenever the branch fires. **A copy claim a threshold only usually supports is a
  copy defect waiting for a device pass.**
- **`apart` deliberately demotes `wet.v1|v2`** from the top of the order where it ships today. A day
  standing 4 °C clear of the pack is rarer than a single wet day and — unlike rain — is a fact about
  **the curve the reader is looking at**.
- **Structural, true by construction rather than by climate:** slots 1 and 3 catch `wet >= 1`
  exhaustively, so **every week reaching slot 4 or 5 had zero rainy kept days.** That is what licenses
  the dry-stated span variants.

**`single.*` resolved without deleting or building:** drop `WARMTH_MIN_DAYS` to **1**. `selectWeekWeather`
already returns `single.*` at one kept day, so **no locale is touched**. The single-point-curve objection
was already answered by `WARMTH_MIN_SPAN_C = 6` — one mark sits at the centre of a 6 °C band, off-centre
six days out of seven, which is what stops it reading as a placeholder. **THE AIR does not follow; its
gate stays at 3 days.**

### 🔴 THE AIR is in worse shape than the roadmap recorded (found 2026-09-02)

> ⚠️ **Superseded the same day — THE AIR was cut.** All three findings below stand as the record of *why* the card was in no state to ship; none of them is now a task. See *THE AIR is cut* below.

Three findings, none of which were on any list:

1. **The `AIR_MIN_SWING_HPA` 6 → 3 ruling was never implemented.** The direction-classifier round
   lowered the gate to **3** with a full argument (at 6 the gate *"would have starved `steady` into a
   6–8 hPa sliver its copy does not describe"*). `select-week-series.ts:49` still ships **6**, so THE AIR
   is absent on weeks the spec says should render. The spec is also internally inconsistent — **3** in the
   constants table, **6** in §3.4's prose.
2. **The entire direction classifier is unbuilt.** No `AIR_TREND_MIN_HPA`, `AIR_TREND_RATIO`,
   `AIR_UNSETTLED_MIN_HPA` or `AIR_MIN_SPAN_DAYS` exist in code; `select-week-series.ts` computes `swing`
   and nothing else. ⚠️ When it is built: **least-squares slope against *elapsed days*, never against
   point index** — regressing on index treats a four-day gap as one step, and is the named likely error.
3. **The 19 authored EN pressure lines are lost.** Searched the working tree, all branches,
   `git log --all -S`, the vault and the filesystem including untracked files: they survive only as
   **three fragments quoted inside `eco-cards-spec.md`**. THE AIR is a mandatory-caption card carrying two
   numerals, so it **cannot ship** until they are re-authored. There are zero `notice.air.*` keys in any
   locale.

### The dev database is seeded, and it silently invalidates measurements taken from it (2026-09-02)

Recorded because two separate rounds drew conclusions from it before catching this, and the next one will
too. The note above already says local coverage *"validates the query, not the cohort"* — the failure is
sharper than that, because the seeded values are **structurally wrong, not merely unrepresentative**:

- `apparentTemperatureC − temperatureC` is a **uniform ±2 °C jitter** — bounded at exactly ±2.000 across
  447 readings, sd 1.161 (uniform sd = 2/√3 = 1.155), **zero** readings ≥ 4. So THE FELT AIR's family is
  **unmeasurable** here: 0% at any honest threshold, no matter how it is specified.
- Temperature has **no synoptic persistence**. Raw lag-1 autocorrelation looks realistic at **0.765**, but
  **deseasonalised it collapses to 0.023** — the persistence was entirely the annual cycle, and within a
  month the draws are independent. Real weather runs ~0.5–0.7 there. Week spans are therefore **inflated**
  and rain does not clump into fronts.
- Consequence: the ~8% re-banding delta measured locally for `temperatureC` vs `apparentTemperatureC` is an
  artifact. The archive harness measured **29.2%** on real weather. **§3.3's on-device band check remains
  open**, and no constant may be set from this database.

> **The rule: a seeded database answers whether a query runs, never what a classifier will output.** Check
> the generator's distribution before quoting a frequency from it.


### 🔴 THE AIR is cut — the week gets one card (verdict 2026-09-02, after the first device render)

Both week cards were mounted on a device for the first time on 2026-09-02. Every prior round on them
was reasoning without pixels. The render settled a question the reasoning had not.

**The decisive count is a grammar error in the graphic, not a composition complaint.**

> **A filled area means quantity accumulated above a meaningful floor.** That is what a fill is *for*,
> and it is why the eye reads area as magnitude. **Weekly pressure has no such floor** — 1020 hPa is
> not *"twenty above nothing"*, and the band's bottom edge was an arbitrary normalisation artefact.

So THE AIR's three hard edges — vertical walls at the first and last kept day, a flat floor between —
were **not** a defect in the area path's closing segment. They were **the visible seam of a false
claim**, and softening them would have hidden the seam while keeping the claim. THE WARMTH's line
asserts only *relation between adjacent points*, which is exactly what a week of temperature is.

Four supporting counts: the card failed §3.3's own falsifiability test **from the opposite side** —
*"a number the user can falsify must be the number they would check"*, and `9 hPa` is not checkable at
all; two plates both titled `24 – 30 ago` are a 1×2 comparison layout wearing a column's clothes;
Pillar I; and the cost — ~76 authored sentences across four locales **plus** an unbuilt direction
classifier, spent to ship the card that fails the other four.

**Cutting it turns the 19 lost EN pressure lines from a debt into a non-event.** Pressure keeps a home
through §4 — findings replace THE WARMTH's caption — which is the only pressure claim in the product
that was ever *earned*. `AIR_MIN_SWING_HPA`'s 3-vs-6 divergence was settled for the record (**3 was
correct; the code still read 6 and the ruling was never applied**) *before* both numbers die, so a
revival cannot re-litigate it.

### The duplication was the composition reporting a fact about itself (2026-09-02)

On device, THE WARMTH's caption and the `tus días` chapter statement rendered as **the identical
string**, ~1000px apart, because both resolve `selectWeekWeather`.

> **This is not a bug to suppress with a `cardPresent` flag. The card and the statement are one
> object.** §2.4's retirement of the chapter rubrics is therefore a **precondition** of §3, not a
> companion to it.

`selectDaysStatement` / `selectSkyStatement` are simply not called on the card page. They are currently
not gated on `astrologyEnabled` at all (`use-notice-view.ts:79`), and adding that gate **is** the
implementation. Three consumers read `daysStatement` for non-render purposes and each needs its named
substitution: `showGathering`, `useGathering(…, daysStatement === 'week')`, `roomEchoesStatement`.

### The plate is the ground for what is *drawn*, and it ends where the drawing ends (2026-09-02)

The two-design-languages problem — enclosed plates above, floating Cormorant below — resolved without
killing the plates:

> **The seam was never the surface under a drawn object. It was the page's own voice standing on one,**
> while every other sentence in the app floats.

Graphic and numeral keep the plate; **the caption sits on canvas**, bound to its card by proximity —
Pillar II's own mechanism — rather than by enclosure. `material.plateBottom` becomes transparent on a
four-stop gradient with **top corners only**: a pool of light draining downward. This makes §1's
governing sentence — *the graphic is the world, the caption is you* — **literally visible**, and makes a
future caption/statement duplicate impossible to miss in review.

Related device corrections, each found only by rendering:

- **"The plate is bounded by its own light, never by a line" was false on device.** Four visible
  corners; a radius on a visible fill bounds exactly as a hairline does. The claim was aspirational, and
  §2.1 now makes it structurally true.
- **`layout.tabBar.contentClearance` (40) is a text page's number.** The tab pill's top-left radius cuts
  into the plate's bottom-left radius at **zero** clearance. Sparse text never landed there; a plate
  lands there every time. Inset raised to **64**.
- **The empty left third of the warmth band is the card's best moment and read as a bug.**
  `x = dayIndex / 6 × usableWidth` is **calendar-true**, so the gap is Monday and Tuesday — *the shape of
  where the user wasn't*. It stays. **Never stretch it, never tick the missing days, never count them in
  the label.**

### 🔴 Small marks on the sky canvas need an envelope rule, not a judgement (2026-09-02)

The `SkyCanvas` stars show **through** the card plate and are indistinguishable from data dots. Settled
by arithmetic rather than impression: `SKY_STARS` are r 1.2–2.2 at alpha 0.28–0.42, and the day dot is
r 2 at 0.34 — **inside the star envelope on both axes**. One star sits in the warmth band at about the
height the missing Tuesday would occupy, and reads as a sixth reading the line failed to connect.

> **Rule for every card on this page: a data mark must be larger than r 2.2 or brighter than alpha 0.42.**

The plain dots are therefore cut; the high's `r 3 / 0.62` mark clears the envelope and is load-bearing.
⚠️ The most *effective* fix — drawing all seven day positions so the eye locks onto a grid — is the
**illegal** one: it is a calendar showing missed days, which is the streak mechanic in another costume.

### THE WARMTH's catalog is authored — 60 strings, four locales (2026-09-02)

15 new skeletons × 4 locales landed (`83d7fd02`), taking `notice.week.*` to **31 keys in each
dictionary**, key-identical across all four. Two methods from that round are worth reusing:

- **Length was measured against the shipped font, never counted in characters** — the repo's own copy
  budget spec parses the bundled Cormorant advances. It caught a real defect (PT-BR `span.narrow.v3`
  broke to three lines at the widest band) that no character ceiling would have. See
  [[Typography]] and `feedback_char_ceiling_not_width_budget`.
- **Preposition-contraction scanning.** Every token preceding a `${band}` / `${low}` / `${high}` slot was
  checked against each locale's contracting prepositions, so nothing renders `de el frío` or
  `fins a el fred`. This class of bug appears only when a specific band resolves, so it survives ordinary
  review.

Open, carried forward: `apart.dip.v1` says *"every other day you kept"* while the classifier sees only
days carrying `temperatureC`. **Inherited, not new** — every shipped `span.*` string has the same
looseness — so it is tightened across the whole family or not at all.


### THE WARMTH's five-slot selector is implemented (2026-09-02)

`selectWeekWeather` now resolves exactly one of five slots, ranked by singularity. Constants, all
exported and all **starting values tunable on device, not derived facts**:
`WARMTH_WATER_MOST_SHARE` 0.6 · `WARMTH_WATER_MOST_MIN_DAYS` 3 · `WARMTH_APART_GAP_C` 4 ·
`WARMTH_APART_MIN_DAYS` 3 · `WARMTH_FELT_GAP_C` 4 · `WARMTH_FELT_MIN_DAYS` 3 ·
`WARMTH_DRY_MIN_DAYS` 4. `WARMTH_MIN_DAYS` drops to **1**; `AIR_*` untouched and now cut.
Suite green at 411 files / 4182 tests.

**A tie-break on a Mon–Sun window must not use `weekdayIndex`.** It is a **JS weekday, where Sunday
is `0`**, so "earliest day wins" implemented on it names *Sunday* over Wednesday. The fix is a
separate `dayIndex` carrying the day's position in the window. This is the shape of bug that passes
review and fails once a year, and there is now a test that only fails under it.

### A disambiguation clause whose branches are mutually exclusive is dead code with a reason attached (2026-09-02)

The spec gave `apart` a tie-break — *"both → the larger gap wins; still tied → peak."* **The two
branches cannot both fire with unequal gaps, and this is provable rather than observed.** Sorting the
week's temperatures ascending, with `L = a₂ − a₁`, `H = aₙ − aₙ₋₁` and `M = aₙ₋₁ − a₂ ≥ 0`: `peak`
requires `H ≥ L + M`, `dip` requires `L ≥ M + H`. Adding them gives `0 ≥ 2M`, so `M = 0` and `H = L`
— **an exact tie**. So the clause only ever resolves the case its own second half already handles.

> **It holds for every value of `WARMTH_APART_GAP_C`, so no amount of tuning makes it live.** A
> disambiguation rule is worth checking for reachability the same way a variant is: *can both
> conditions actually hold at once?* Written prose makes a two-way choice look real when the
> arithmetic has already collapsed it.

### Three firing conditions that read clearly and implement two ways (2026-09-02)

Named rather than silently resolved, because each has a defensible opposite and the choice changes
what a shipped sentence claims:

- **A zero delta has no sign.** `felt.*` requires "every delta shares one sign"; a day that felt
  exactly as it measured now **breaks the run**, since it did not stand other than it measured.
  Deltas `−6, −6, 0` (mean −4) therefore do not fire. Read as "no delta of the opposing sign", that
  week says `felt.colder` instead.
- **`kept` and "days carrying `temperatureC`" are not the same gate.** `apart`'s minimum is stated on
  `kept` but is only *computable* on temperature days, so it is gated on the latter — strictly
  narrower. On the `kept` reading the branch is arithmetically undefined for a week with three kept
  days and two readings.
- **Dryness is asserted from the absence of a reading.** A null `precipitationMm` is treated as
  not-wet throughout, so *"No rain reached any day you kept"* can ship for a day where rain was never
  measured. Inherited from the `wet` family — but the new dry-stated variants make the claim
  **explicit** where the older ones only implied it.

### 🔴 A week with two kept days and one reading says "the one day you wrote down" (pre-existing)

The precedence has **no slot for `kept >= 2` with fewer than two temperature days and no rain**. The
code falls through to `single.*`, whose copy says *"The one day you wrote down…"* — **false about a
week with three kept days.** Preserved rather than regressed during the five-slot round, and not
covered by any of the five slots. Needs a designer ruling on whether it is a sixth slot, a widened
`single.*`, or silence.


### A value is right for the shape it was chosen against, not for the date it was written (2026-09-02)

`material.plateTop` stood at **0.06** in one section of the card spec and **0.055** in another, with
`palette.ts` shipping 0.055. Recency would have picked 0.06 and been right by accident. The actual
reason:

> The `0.055 / 0.02` pair specified a **two-stop** plate — a lid **and** a floor, visible along its
> whole height. The four-stop ruling **removed the floor**, and that changed the top stop's job: the
> plate now gives itself up and is gone at its own bottom edge, so **the lid is the only place the
> surface is ever declared.** A top stop chosen for a fill with a floor is too quiet for a fill
> without one.

The dead `0.02` bottom sat in the same block, already marked superseded. **The two lines were one
artifact, and keeping half of it is how the contradiction survived** — so both losing lines are
deleted and the palette block now points at the ruling instead of restating the stops. A second
declaration site is the defect; deleting one number without deleting its sibling only hides it.

> ⚠️ **`plateTop` 0.055 → 0.06 must ship *inside* the four-stop change, never ahead of it.** Alone it
> keeps today's visible floor and only makes the box brighter — a regression. The full change is
> `plateTop` 0.06 · new `plateMid` 0.045 · new `plateFade` 0.02 · `plateBottom` to alpha **0**.

Contrast cost computed rather than assumed: raising the plate lifts the composite background, taking
the on-plate numeral from **10.16 → 10.07:1** and small text from **6.87 → 6.81:1**. Both hold far
above the 3:1 and 4.5:1 floors.

### Stale sketches outlive the ruling that invalidated them (2026-09-02)

The plate→caption gap read **16** in the spec's authoritative rhythm block and **20** in all four
per-card ASCII sketches. The sketches were drawn while the caption was still *inside* the plate —
`echo-card/styles.ts` still sets `caption { marginTop: spacing[5] }` = 20 for exactly that layout.
Once the caption moved onto canvas the same span became plate `paddingBottom` (24) **+** 16 = **40pt
of blank**, so carrying `v 20` forward would have halved the air the ruling created.

**The justification was also wrong in a way worth keeping.** 16 was being defended by a ratio measured
against an edge that no longer renders; ink-to-ink it is **40 above / 56 below = 1.4×, not 2.25×**.
What actually binds a caption to its card is not the ratio: **the gap below it terminates at the next
plate's lit lid, while the gap above it terminates in nothing.** That asymmetry does the grouping,
which is why proximity alone is sufficient once the plate stops enclosing the words.

### The card eyebrows are localised, because the eyebrow is spoken (2026-09-02)

`THE MOON` / `THE LIGHT` / `THE WARMTH` / `THE ROOM` existed only inside ASCII art with **no
translation keys anywhere**. Keys are now specified as `notice.card.{moon,light,warmth,room}.eyebrow`,
authored lowercase with the type token applying the uppercase, **≤ 14 characters after uppercasing in
all four cards** — not only the one carrying a window label.

`notice.card.*` is deliberately **not** under `notice.moon.*`: one is what the card is *called*, the
other is what the sky *says*, and sharing a prefix would conflate them.

The "leave them English as brand constants" position was argued and **rejected**, and the clinching
reason is not visual: **the eyebrow is read aloud.** The accessibility label is
`{eyebrow}. {numeral}{unit}, {note}. {caption}`, so an English constant makes a Spanish screen reader
say *"THE WARMTH. 24 grados, martes."* A language mismatch inside a spoken sentence is not a style
choice.


### Deleting a card is the easy half; the hard half is what only existed to feed it (2026-09-02)

THE AIR is removed (`ecd94c0a`): the card, `AirArea`, `WeekAirSeries`, `airOf`, `AIR_MIN_DAYS`,
`AIR_MIN_SWING_HPA`, and `areaPath` — whose only caller, ever, was the area fill. Suite **410 files /
4164 tests**, down 18 from the deleted specs. `pressureHpa` is untouched everywhere it flows: it feeds
the pattern engine, and pressure findings remain a sanctioned replacement for THE WARMTH's caption.

**What the deletion actually turned up, which is the part worth keeping:**

- **`sizes.echoCard.curve.fillAlpha` — a design token whose sole consumer was the deleted fill.** It is
  not dormant, it is **repudiated**: §3.4 rules that any revived pressure card "starts from a line or a
  single mark, never a filled area." A token left behind is a shape waiting to be re-adopted by someone
  who finds it and assumes it was meant.
- **Two doc comments that outlived their referent.** `WARMTH_MIN_SPAN_C`'s comment distinguished itself
  from a now-deleted constant, and `curveVertices`' comment explained `minSpan` entirely in
  **hectopascals** — for a helper that now draws only temperature. Same failure mode as the code: an
  artifact of the cut left in place to be believed later.
- **One test rewritten rather than dropped.** Half of a deleted case asserted something no other test
  covered — that days whose `weather` exists but carries a null `temperatureC` are skipped without
  collapsing the series. Deleting a test because its *other* half died loses coverage silently.

> **A cut is finished when nothing is left that only made sense when the thing existed** — tokens,
> comments, helper exemptions, optional parameters, and shell API arms included. Grep the name, then
> grep what the name *used*.

**Left standing, deliberately, each a judgement rather than an oversight:** `EchoCard`'s `unit` /
`unitPlacement: 'stacked'` API — THE AIR was the only card ever to pass a `unit` (WARMTH uses `note`
through the same slot), so two arms now have no production caller and are exercised only by a spec
fixture reading `'hPa'`; that is shell API, not AIR code. `minSpan` stays **optional** on `CurveBand`,
though making it required would enforce at the type level the rule that future cards follow
`WARMTH_MIN_SPAN_C`'s pattern rather than THE AIR's exemption. And `pressureHpa` on the local
`WeekSeriesEntry` type is now read by nothing — narrowing it is safe and touches no wire contract, but
it is a follow-up, not a deletion.


**2026-09-02 — Echoes almanac roadmap + composition verdict written; card law extended to layer-ON; tail retirement pending Tiago's decision.** The four-state plan for the page (S1–S4), the ruling that the AffectMap stays on You, the reading's placement below the almanac and the phased build now live in [[Echoes Almanac Roadmap]]; this note stays the record of the card round that produced it.

Related: [[Astrology Layer]] · [[Astrology Engine]] · [[Screens]] · [[Engagement Mission]] · [[Pattern Detection (v1.5)]] · [[Tides+ Monetization]] · [[Design Specs Index]]
Source: `.claude/design/eco-substance-roadmap.md`, `.claude/design/PHASE-7-ROUND-PLAN.md` *(removed 2026-10-07, in git history)*, `.claude/design/phase-6-affect-map-findings.md`, `.claude/design/phase-6-natal-chart-semantics.md`, `ASTROLOGY_DETACH.md`, `TODO.md` → *"Redesign the natal story / natal chart surface"*, `.claude/design/PHASE-6-SESSION-PROMPT.md` *(removed 2026-10-07, in git history)*

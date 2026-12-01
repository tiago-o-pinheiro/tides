---
tags: [astrology, product, decision]
aliases: [Pattern Detection, Insights Screen, What patterns are emerging]
---

# Pattern Detection (v1.5)

The feature Tiago says he *"basically created Tides for"*: finding real correlations in a
user's own entries — **does the full moon affect my mood? when I'm down, is it the weather, the
moon, the temperature, the pressure?** — and speaking them back as one gentle sentence, never as
a statistic. Answers the fourth emotional question, *"What patterns are emerging?"*
([[Philosophy — Three Pillars|Pillar I]]). Deferred (screen = v1.5, statistical engine = v2 in
[[Not in v1]]); this note summarizes the future-facing design so it can be built bulletproof.

> [!warning] The one line that cannot be crossed
> **A false pattern is fatal; a false negative is free.** Telling a user "you feel worse on full
> moons" when it isn't true destroys the trust that is the whole moat. Every threshold in the
> methodology is tuned toward **silence**. Ties break to silence. The rigor lives entirely
> server-side; the user never sees a number.

## The 4b gate loosening — landed on a null simulation, not on judgement (2026-08-27)

**The engine's gates moved.** Anything in this note quoting the old numbers is superseded by the
table below; the constants are the source of truth.

| constant | was | now |
|---|---|---|
| `GATES.globalMinEntries` | 60 | **45** |
| `GATES.continuousMinN` (weather) | 45 | **30** |
| `GATES.lunarContinuousMinN` | *(did not exist)* | **45** — see the side door below |
| `FLOORS.rho` (weather) | 0.30 | **0.40** |
| `CYCLE_DAYS` | 14 | **7** |
| `MATURITY_MIN_ENTRIES` (server mirror) | 60 | **45** |
| `lunarMinSpanDays` · `lunarRho` · `lunarR2` · replication split | — | **unchanged** |

**It merged on evidence, as the roadmap required.** 10,000 simulated null users, mood permuted
against **real** Open-Meteo series (10 cities across the ES/CA/PT-BR markets, 2023–2024), each
evaluated under both gate sets on identical data. Surfacing rate **0.86% → 0.49%**; paired McNemar
`p = 2.2 × 10⁻⁴`; cluster-bootstrap over whole weather windows **−0.38pp [−0.62, −0.14]**. Two null
constructions — a plain shuffle and a **circular shift** that preserves mood's own day-to-day
persistence — agreed within noise.

> [!warning] A 500-user pilot returned 0 vs 0
> The null rate at the shipping floors is ~0.5–0.9%, so **anything under ~2,000 users per arm cannot
> separate the two gate sets.** A smaller run would have reported "no difference" and been wrong.
> Remember this before trusting any future gate simulation that used a convenient n.

**The ρ trade holds on all nine correlation templates individually** — no single variable carries
it. Crossings fall from **2.17% → 0.55%** even though the eligible test count *rises* (19,099 →
23,257, because `continuousMinN` at 30 admits more tests). Weakest offset `rain-lead` (2.4×),
strongest `rain` (6×). Isolating the two moves: lowering `continuousMinN` costs a flat **+0.17pp**
at every floor; raising ρ removes **0.50–0.67pp**. Roughly **3–4 : 1 in favour of the tightening**.

**`CYCLE_DAYS` 14 → 7 was measured, not assumed** — the per-evaluation bar does not capture it,
because halving the cycle doubles the chances. It costs ~1.3–2× (less than 2× because consecutive
windows overlap ~96%), and the floor tightening absorbs it: the full package **2.00% vs today's
3.33%**, 6 false dispatches against 12.

### Which reading of the bar — Tiago's call, recorded so it is not re-litigated

The simulation exposed that *"must not surface more false positives"* has two readings, and they
diverge because the 45–59 band is **pure addition** (those users are dark today, so their baseline
is 0% by construction).

| band | today | proposed |
|---|---|---|
| 45–59 | *(dark)* | 1.0–1.6% |
| 60–74 | 1.6–1.7% | 0.4–1.0% |
| 75–89 | 1.5–1.8% | 0.2–0.3% |
| 90–119 | 0.8–1.0% | 0.2% |
| 120–180 | 0.0–0.2% | 0.0% |

**Tiago chose *per user spoken to*:** no individual is ever told more false things than today, every
band the engine already addresses improves, and the new band enters **at or below** what a
60–74-entry user faces today — which is precisely the roadmap's own claim for the ρ raise.

The **total-count-across-the-base** reading was not chosen. For the record: proposed produces fewer
false patterns in total only while **under ~35–42%** of pattern-eligible users sit in the 45–59
band, and a young, growing base skews toward it. That number is answerable from the DB and was
deliberately **not** made a gate.

> [!danger] The side door 4b nearly opened — and the guard that now holds it shut
> `runEntry`'s **`circular`** branch gated on `continuousMinN` (`detect-patterns.ts:141`), and the
> **only** circular entry is `pattern-moon-phase`, which is `lunar: true` (`manifest.ts:114`). So
> dropping `continuousMinN` 45 → 30 would have reached the **lunar** path — while the roadmap's own
> table lists every lunar constant as *unchanged*.
>
> The circular path now has its own `GATES.lunarContinuousMinN`, **pinned at 45**, so "lunar
> unchanged" is literally true rather than approximately true. **`gates.spec.ts` asserts the literal
> `45`**, plus that it stays strictly above the weather gate.
>
> That literal assertion is not belt-and-braces. The exact inverse already happened here: the room's
> sky floor was locked at **30**, a rename introduced a differently-named constant at **8**, and
> **no test asserted the old literal — which is precisely why the rename slipped through**
> ([[Eco Substance Roadmap]]). A split that silently lowers a lunar floor is the same failure in
> different clothes.

**The mirror is now asserted too.** `MATURITY_MIN_ENTRIES` had always duplicated
`GATES.globalMinEntries` with nothing tying them; if only one side moves, none of the simulation's
results hold. A test now binds them.

**The harness is committed and reusable** — `packages/patterns/src/simulation/`, fully seeded
(`Date.now()` and `Math.random()` appear nowhere), so a reviewer reruns and gets the same numbers:
`sim:gates` (~35 min), `sim:floors` (~17 min), `sim:cadence` (~40 min). `gate-sets.spec.ts` asserts
the shipping snapshot, so it fails loudly the day a constant moves again.

**Stated limitations, not hidden:** there is **no real mood data** in the harness — mood is
generated with a plausible marginal and AR(1) persistence φ = 0.35, so if real Tides mood is more
persistent the true null rate is higher **in both arms**. The cadence arm runs only on the 120–180
band. Weather coverage is drawn above the 0.6 suppression gate, so sub-gate users are excluded by
construction.

## What already exists (the groundwork is intentional)
The Prisma schema *reserves* the raw signal for exactly this — `MoodEntry.astroSnapshot`,
`moonPhase`, `moonSign` and the full `WeatherSnapshot` (incl. **`pressureHpa`**) carry the
comment *"Pillar I — pattern detection wants the raw signal preserved at the moment."* So the
data is captured; only the engine and the surface need building. Barometric pressure — the
user's "presión atmosférica" question — is already stored. See [[Insights & Tiers]] for the
existing insight/tier machinery this reuses.

## The value ladder (decided 2026-07-05)
Free/premium is drawn on **compute cost**, giving a four-phase ladder — this also solves the
"3 months is too long to wait" problem and keeps the feature scalable:
- **Week 1+ — Light layer (free, client-side):** cheap mood recaps + environmental *invitations*
  ("three rainy days — how does it sit with you?"; "full moon tonight — notice anything?").
  Descriptive/invitational, **no correlational claim** → honest at any n. Runs on-device (~0
  server cost). The recompense before real patterns arrive. **Never** a streak/counter; **no**
  anniversary repeat (that's Journey's).
- **~Month 2–3 — Basic patterns (free):** same-day weather + **moon-phase** → mood.
- **~Month 3+ — Advanced (Tides+):** lag/lead, de-confounding, long history, deeper reads.
- **~Month 3+ — Astrological moon (Tides+ + birth data):** moon sign / natal-moon.

> [!note] Moon phase is CORE, not astrology (Tiago, 2026-07-05)
> Waxing / full / new / illumination are astronomical facts computed client-side with **no birth
> data** — moon-phase patterns are **free**, beside weather. Only the *interpretive* moon (sign,
> natal contact) is the astrology layer, and it **degrades to silence like any birth-data insight
> today** — not a new toggle, the same graceful degradation the insight stack already does.

## Scalability (the load story)
Only the client-side light layer scales with total installs, and it's free to serve. The
correlational engine runs a **weekly/biweekly, staggered** server batch, **only for mature
users**; free users run a small (cheap) manifest, subscribers the full (expensive) one — so
worst-case compute is bounded by **subscriber count, not install count**. The ~30–45-day cooldown
means most runs write nothing. See `pattern-detection-architecture.md` §8.

## The design set (`.claude/design/` + `docs/post-launch/`)
- **Light layer** — `light-layer-spec.md`: the free, client-side, pre-maturity bridge (§ value
  ladder above); descriptive-only, streak-free.
- **Surface** — `pattern-detection-spec.md`: one pinned, non-dismissable card, sibling of the
  [[Insights & Tiers#Weekly reflection on Journey (2026-06-30)|weekly reflection card]]. No
  numbers, no scores, no charts, **no progress/completion bar** on the pre-maturity holding
  state, one pattern at a time, **silent retirement**. Voice = *"you may notice…"*, Cormorant
  (felt). Likely home: the **Eco/Notice** tab (already asks *"what pattern is gently
  emerging?"* — see [[Screens]]).
- **Methodology** — `pattern-detection-methodology.md`: the bulletproof core. Within-subject
  (each user their own baseline, **never** cross-user — a "Never"). A **frozen, versioned test
  manifest** (~20–25 hypotheses, no data-driven hunting) so multiple-comparison control is
  honest. **Spearman** for continuous, **circular statistics** for moon phase / season (never
  treat a 29.53-day cycle as linear — the classic way to fabricate a lunar hit), permutation +
  ε² for categorical. **Moving-block bootstrap (~7-day)** for mood's autocorrelation. Surface
  **iff ALL**: maturity gates **AND** BH-FDR q=0.05 **AND** effect floor (0.30 general / **0.40
  lunar**) **AND** de-confounding (season + cross-weather partials) **AND** temporal-split
  **replication** **AND** cooldown. The lunar family carries the strictest gates and
  **canned-only** copy.
- **Architecture** — `pattern-detection-architecture.md`: server-side **weekly/biweekly staggered
  batch** (not the check-in path; `astroSnapshot` is DB-only; bootstraps are heavy). New pure **`packages/patterns`**
  mirroring `@tides/insights`; a server bridge (modeled on `assemble-mindset-tokens.use-case.ts`)
  does the Prisma reads and joins adjacent days by **`localDayKey`** (never UTC — same tz
  discipline as the [[Insights & Tiers#Weekly reflection on Journey (2026-06-30)|weekly card]]
  bug). Output rides the existing `ActiveInsight`/`InsightItem`/`contextJson` rails;
  `buildCadenceKey`/`isInCooldown` with a **longer ~30–45-day** cooldown; tier-gate for
  free/premium. Prose is **canned-first**, AI only paraphrases (never handed the correlation),
  astro routed through the neutral-token bridge, CI copy-lint bans causal/predictive/advice
  tokens in all four languages.
- **Data prerequisites** — `pattern-detection-data-prerequisites.md`: (1) include
  `astroSnapshot` in the **data export** (additive; portability), keep it off the client API;
  (2) **flag replay-fetched weather** as unreliable (offline-outbox replays fetch weather at
  replay time, stapling wrong-day weather to a mood) and treat it as null; (3) verify coverage /
  `localDayKey` / one-per-day invariants. Every change **additive-only** ([[Not in v1|CLAUDE.md
  backward-compat]]).
- **Strategy** — `docs/post-launch/pattern-detection-strategy.md` *(removed 2026-10-07, in git history)*: patterns can't be a launch
  feature (need ~90 days of data) — a **re-engagement moment that switches on as data matures**.

> [!note] Decided (2026-07-05) & still-open
> - **Free vs Tides+ — DECIDED:** drawn on compute cost, four-phase ladder (§ value ladder). Light
>   layer + basic weather + **moon-phase** = free; lags/de-confounding/long-history + astrological
>   moon = Tides+. Moon *phase* is core; astrology (sign/natal) degrades like birth-data insights.
> - **Still open — v1.5 vs v2.** Screen is v1.5, statistical engine is v2 in [[Not in v1]]; they
>   are one feature and ship together. Recommendation: treat as **one v1.5 milestone**.

> [!done] Build started (2026-07-12)
> The implementation is underway on `claude/tides-pattern-detection-design-4o6sr0`
> (tracker: `docs/pattern-detection-build/TASKS.md` *(removed 2026-10-07, in git history)*; canonical template registry:
> `docs/pattern-detection-build/registry.md`). **Data prerequisites are shipped:**
> `WeatherSnapshot.isReplayFetched` (additive, set when weather is fetched >3h after
> `capturedAt` — the pattern bridge treats flagged rows as null) and `astroSnapshot` now
> included in the user **data export** (additive; still off the client API). The v1.5-vs-v2
> question above is resolved: it ships as **one v1.5 milestone**, the last feature before PROD.
>
> **Engine:** `packages/patterns` (`@tides/patterns`) exists — pure, Prisma-free, zero-dep,
> seeded/deterministic statistical primitives (Spearman + partial, moving-block bootstrap,
> permutation one-way, circular–linear R², BH-FDR). All nulls are autocorrelation-preserving
> (blockwise), per methodology §4. **Server bridge:** `assemble-pattern-input.use-case.ts`
> shapes the 180-day `localDayKey` window into `PatternInput` — replay weather excluded
> (flag + 3h heuristic), moon phase decoded from the persisted `{phase, illumination, age}`
> snapshot, natal-moon contact = orb-8 conjunction with every deref guarded.
> **Detector complete:** frozen 14-entry manifest v1 (10 core / 2 premium / 2 astro), §9
> maturity gates, effect floors 0.30 general / 0.40 lunar, BH-FDR q=0.05 over the tests
> actually run, season partial (Gram–Schmidt rank controls), one-weather-family rule,
> temporal-split replication, single-strongest verdict with every tie breaking to silence —
> all deterministic under a per-user seed, 106 tests. Same-day `pattern-pressure` is tested
> but copy-unvetted in v1 (astrologer+psychologist ruling): a pressure verdict falls to
> silence. **Copy:** all 30 leaves authored EN + natively re-authored ES/CA/PT-BR,
> qa-linguistic audited 256/256 strings, 0 blockers, fixes applied. The audited copy now
> lives in code: `packages/patterns/src/catalog/` — 28 vetted leaves × 4 locales via
> `getPatternCopy` (no cross-locale fallback; unvetted leaf → `undefined` → silence), with a
> CI copy-lint spec (banned causal/predictive/advice/data tokens + required modal register +
> lunar double-hedge, per language) guarding every string. `pattern-pressure` copy is parked
> in `UNVETTED_COPY`, never consulted. Mobile surface is live on Eco (see [[Screens]]).
>
> **Wired end to end (server):** `dispatchPatternIfDue` runs demand-spread at the tail of
> insight dispatch — one evaluation per user per 14-day cycle (`pattern-eval` marker rows,
> written on silence too; `pattern` rows only when a verdict surfaces outside its 35-day
> cooldown; marker-last writes self-heal crashes). `GET /insights/active` appends at most one
> pattern card from the latest marker, with a premium-family downgrade guard and serve-time
> locale re-resolution (the [[Insights & Tiers|locale-leak]] guard). `/insights/current`'s
> cadence schema is deliberately narrowed so internal cadences are unreachable. The paywall
> stanza gained its fourth line (see [[Tides+ Monetization]]).
>
> **QA round (2026-07-12):** design PASS; linguistic code-pass CLEAN on all 240 strings
> (lint guard-rails hardened: fuller ES/PT-BR future-tense bans, `{{` scan, and a detail-less
> moon-sign verdict now falls to silence at dispatch AND serve); astro audit 0 blockers with
> 3 should-fixes in flight (unreachable rain copy key, natal-moon chart-precision guard,
> pattern eval starved when AI reflections are off). Reports under `.claude/qa-reports/patterns-*`.
>
> **Surface (designer spec, `.claude/design/pattern-card-implementation-spec.md`):** a new
> patterns section on [[Screens|Eco]] between the hero slot and the sky section — one titleless
> `EcoCard` (eyebrow + hedged Cormorant sentence, no glyphs/dates/numbers), silently retired.
> No tap-through sheet, no MoodOrb, no oracle mark (canned copy, free-capable). Hidden during
> an active glimpse. Free tier: one quiet `QuietAction` invite line below the card, and the hero
> `TidesPlusInviteCard` is suppressed while it shows — **one invitation per screen**. Pattern
> row rides `GET /insights/active` (additive; old clients hide unknown `pattern-*` templateIds);
> copy resolves at serve time by requested locale.

> [!note] Follow-up in flight (2026-07-13): warming state + premium noticing on Eco
> A refinement round on `claude/pattern-warming-noticing` (stacked on the pattern-detection PR)
> closes the two monetization gaps of the shipped engine: the Eco patterns section is **dark
> until ~2 months of data mature** (can't sell an invisible depth), and a lone card feels thin
> for €6. Spec: `.claude/design/pattern-warming-noticing-brief.md` + `-spec.md`. **Presentation +
> client-side content only — engine and wire untouched.** It operationalizes the value ladder's
> pre-maturity phase *on the Eco surface itself*:
> - **Warming state** (free + premium) — before maturity, the patterns slot shows one bare
>   Cormorant line under the reused rubric ("what your days may be quietly repeating"): *Tides is
>   still learning the shape of your days.* Anticipation, not a loading bar, not a locked wall,
>   **no meter** (progress bars stay a "Never"). Turns the wait into curiosity.
> - **Premium noticing card** — a deeper, month-level sibling of the free Journey light-layer
>   recaps (`notice.noticing.recap.*`), reusing `select-light-reflection` client-side (zero AI
>   cost). A **verbally distinct eyebrow** ("looking back" vs the pattern's "a quiet pattern")
>   keeps a *noticing* (descriptive recap of one's own moods) unmistakable from a *pattern*
>   (earned environment correlation) — the hard guardrail, since they share the slot.
> - **Locked decisions (Tiago, 2026-07-13):** maturity signal = **client-side proxy** (no wire
>   change, no synchronized batch write); the free warming line **carries the one Tides+ invite**
>   and suppresses the hero invite (contextual conversion, one-per-screen) *(reverted later the
>   same day — see amendment below)*; **one card at a
>   time** (a live pattern shows alone; noticing recedes); premium noticing **persists whenever
>   no pattern is active** so the premium section is *never dark* — density over time, not two
>   cards at once. Free Journey light layer is untouched. See [[Tides+ Monetization]].
>
> **Built (2026-07-13):** all 11 copy keys (`notice.warming.*`, `notice.noticing.*`) authored
> EN and natively re-authored ES/CA/PT-BR, `qa-linguistic` audited (0 critical, 4 high fixed by
> `tides-psychologist` — a banned "range"/"faixa" word, a "climes/climas" weather-metaphor leak,
> a PT-BR calque, an ES flat-declarative slip). Implementation landed: `is-cold-start.ts`
> (proxy, `MATURITY_PROXY_DAYS=90` / `MATURITY_PROXY_ENTRIES=60`), `select-eco-noticing.ts`
> (wraps the existing `selectLightReflection`, forced recap-only, month window), `noticing-card/`
> (thin `EcoCard` mirroring `PatternCard`), `use-eco-noticing.ts` hook, `tides-plus-invite-gating`
> gained `shouldShowWarmingInvite` + `warmingInvitePresent`, `Notice.view.tsx`/`.styles.ts` wired
> the three-face block. Fleet typecheck green, 323/323 mobile tests green. Paywall stanza
> confirmed **unchanged** — line 4 ("Your days, held long enough to show their pattern.") already
> names this depth; noticing is the same premium depth in its pre-mature form, not new value to
> advertise separately. Pending: on-device verification (needs a seeded cold-start account — the
> `demo` seed account is mature with an active pattern row) and merge (stacked on the
> pattern-detection PR, rebase after that lands).
>
> **Amended (2026-07-13, `fix/today-loading-dial-and-empty-states`):** the warming line's Tides+
> invite was pulled — the warming state now shows the bare Cormorant line only (centered), with
> no CTA attached. `shouldShowWarmingInvite`, `warmingInvitePresent`, and the
> `notice.warming.invite*` keys (all four languages) were removed; the `notice.warming.line` copy
> itself is unchanged. Conversion on the pre-mature Eco surface falls back to the standard hero
> invite gating, so one-invitation-per-screen still holds — the warming moment just no longer
> sells.

## Build routing
[[Agent Roster & Routing|designer]] specs the surface → [[Agent Roster & Routing|tides-astrologer]]
drafts pattern-family copy (owns lunar humility) → [[Agent Roster & Routing|tides-psychologist]]
refines → native translators (es/ca/pt-br) → [[Agent Roster & Routing|tides-fullstack]] builds
`packages/patterns` + bridge + batch + gating → [[QA Crew]] audits (qa-astro on lunar honesty,
qa-linguistic on the hedge in four languages).

## Dedup ran before replication, and silenced true patterns (2026-08-07)
In `detectPatterns`, the weather-category dedup — keep only the highest-priority weather candidate, discard the rest — ran **before** the temporal-split replication filter. So when the priority winner turned out to be an in-sample-only correlation that failed the split, it took the whole weather category down with it, including a lower-priority candidate that would have cleared FDR, the effect floor, the season-partial check and replication on its own.

Fixed by moving the dedup **after** `replicateAcrossSplit`, so it narrows among candidates that have already proven they replicate. This can only surface a pattern that was being wrongly silenced — it cannot admit anything that fails a statistical gate — so the engine's silence bias is intact and no existing test changed outcome. The general lesson for this pipeline: **a filter that discards alternatives must not run before a filter that can reject the survivor.**

## The engine has no self-versus-self drift test (verified 2026-08-28)

Phase 6 of the [[Eco Substance Roadmap]] wanted its affect-map sentence to say something
directional — *"lighter than last month"* — and proposed the apparently honest middle of making the
claim **only when this engine certifies it**. Reading the frozen manifest settles it: **that gate
does not exist.**

`packages/patterns/src/manifest.ts` and `types.ts` hold **only mood↔environment** hypotheses —
warmth, pressure, lunar buckets, via Spearman / one-way / circular tests. The `lagFrame` union
`'same-day' | 'day-before' | 'trend'` is an **environmental lag frame, not a mood-drift test**, and
the word `trend` there will mislead anyone who greps for it. There is no self-versus-self temporal
detector anywhere in the engine.

So "gate it on the patterns engine" is not a gate — it is a request to **build a new statistical
feature**: a Mann-Kendall or replicated two-window test with its own effect floors, its own silence
bias, and a bumped `MANIFEST_VERSION`.

**And building it would not buy what it is wanted for.** The maturity gate (n≥60, ~90 days) plus the
deliberate silence bias mean a certified direction claim would essentially never fire during day 2,
day 7 or day 30 — the exact window the [[Engagement Mission]] exists to fix.

**The rule that follows:** a trend claim, if ever wanted, belongs **here** — as a manifest
hypothesis on the patterns surface, where certified silence-biased claims already live — and never
as a mutation of a line under a portrait. The register differs: on this surface prose reads as a
noticed correlation; beneath a portrait, the same words read as **diagnosis**, which grazes the
pillar that Tides never highlights a state as a failure *even when the statistics are sound*. That
register question is Tiago's if the feature is ever proposed; do not let a later round inherit
"direction is fine once certified" as settled.

**Superseded in part (2026-10-17).** The self-versus-self drift test now exists — not in this manifest but in the
[[Awareness Engine]] (`detectShift`: recent 14 days vs the user's own preceding 16, Cliff's δ ≥ 0.40, the newest week must
still clear the full delta). Tiago's 2026-10-17 ruling makes the engine the Tides direction, so the register question above
is his and is answered: the engine's observations may reach surfaces. Its first consumer is the Journey/Echoes *carrying more*
recap. This package's generic statistics moved into the engine the same day; `@tides/patterns` keeps the manifest and copy.

Related: [[Insights & Tiers]] · [[Astrology Layer]] · [[Astrology Engine]] · [[Screens]] ·
[[Not in v1]] · [[Product Promise]]
Source: `.claude/design/pattern-detection-spec.md`, `.claude/design/pattern-detection-methodology.md`,
`.claude/design/pattern-detection-architecture.md`,
`.claude/design/pattern-detection-data-prerequisites.md`,
`docs/post-launch/pattern-detection-strategy.md` *(removed 2026-10-07, in git history)*

## The card was computed and thrown away by the almanac (found and fixed 2026-09-04)

For the whole life of the Echoes almanac, the pattern card was **served and never rendered**.
`insight.handler.ts` appends it to `/insights/active` on every request, but `Echoes.view.tsx` passed
a hard-coded `null` for the pattern rung of `useFinding`, and `select-pattern-row.ts` — which exists
solely to pick that item out of `items` — had **no importers**; the only grep hit was its own
`export const`. Precedence was never the problem: `selectDaysStatement` checks `patternPresent`
before anything else. The rung simply never received data.

**Who it hit:** the engine is maturity-gated at n≥60 entries and ~90 days, so this was invisible to
every test account and affected only the users with the most stored value — and a shipped **1.0.0
client still renders it**, because old clients render every item in `items` as an eco card. So the
new almanac was a *regression* for exactly those users, while the roadmap note asserted the opposite.

**Two lessons worth keeping.** First, this is the third category of the dead-code sweep —
*orphaned-and-should-be-wired* — and it is the one that pays: a selector with no call site read as
dead code in every audit that classified only dead/alive. Second, **wiring it immediately exposed a
defect that was unreachable while the code was dead**: the pt-BR `pattern-natal-moon` lines wrapped
to six lines against the five-line `CLOSING_LINE_MAX_LINES` clamp at the 160% font ceiling on a
320dp device, so the almanac's last sentence would have clipped mid-word for a Brazilian reader.
Dead code cannot fail a width budget. Four more pt-BR `pattern-*` strings
(`pattern-moon-phase.waxing`/`.waning`, `pattern-moon-sign.higher`/`.lower`) now sit at **exactly
five lines with no margin** — they are the next to tip.

Verified against production data rather than assumed: all thirteen `PATTERN_COPY` keys are literally
prefixed `pattern-`, and the pattern cadence falls through `safeEcoContext`, which passes
`templateId` straight to the wire — so `isPatternRow`'s `startsWith('pattern-')` is an exact match,
not a guess.

## Seeding it, and the live anchor that gates the whole weather half (2026-09-10)

Tiago asked for enough seeded data to verify pattern detection works. Two things came out, and the
second is far more important than the first.

### How to seed it

- `cd apps/server && bun run seed:patterns` — five fixture cohorts with planted signals plus a noise
  and an immature control, **33 self-checks**. Guarded by `refuseUnlessLocal`; it cannot touch prod.
- `SEED_EMAIL=<email> SEED_SIGNAL=<cloud|moon|pressure-fall|noise> bun run seed:account` — plants
  ~130–145 days on a **local** account and dispatches the evaluation. It **deletes that user's mood
  entries first**, on the local DB only. `noise` exits 0 with no card, because silence is a correct
  outcome and not a failure.
- `SEED_EMAIL=<email> bun run seed:showcase` (2026-09-18) — the one to reach for when the account also
  has to be **looked at**: ~372 days, cloud-cover *and* lunar signals planted together, meaningful
  reflections, and real daily `InsightItem` rows so Today renders an insight rather than the
  `today.insight.holding.*` placeholder. Two verdicts survive; only one card is served per cycle.
  `leaning` rows are **0 by design** — `hasEverMatured` is a one-way door, so a mature account can
  never show a leaning. See [[Local Dev & Device Testing]].

### The bug that made it look half-broken

The suite reported 23/32: `pattern-moon-phase` produced a card with vetted EN and ES copy, while
`cloud-cover` and `pressure-fall` produced **nothing**. That reads as two broken detectors. It was
neither the detectors nor the fixtures.

`seedDays` set `isReplayFetched: false` but never set **`isLiveAnchored`** — a nullable column with no
default. `assemblePatternInput` → `isWeatherLiveAnchored` requires `=== true`, so **all 690 seeded
snapshots came back `weather: null`** and every one of the ten weather manifest entries was discarded
*before a single statistic ran*. `pattern-moon-phase` is the only manifest entry with
`lunar: true, weather: false`, which is exactly why it was the only one that ever fired. **23/32 was
not a partial success — it was the one path that was ever executed.**

With weather present the fixtures fire easily, so the "weak fixture" and "temporal-split replication"
theories were both wrong: cloud rho **0.491** (halves 0.471 / 0.522), pressure rho **0.525** (0.568 /
0.496), against a 0.40 floor — both halves clearing with the same sign. One line in
`pattern-seed-helpers.ts`; now **33/33**. No threshold, floor or manifest entry was touched.

### ✅ The finding that outlived the fix — measured, then resolved (2026-09-10)

**The live-anchor requirement was tight enough to suppress the whole weather half.**
`isFinalLiveAnchor` demands a GPS fix **≤30 minutes old at commit**; a check-in from the *saved*
location wrote `isLiveAnchored: false` and that day's weather never reached the pattern engine.
**The free tier's only patterns are the same-day weather ones**, so free users got silence no
matter how much history they accumulated — and never learned why, because silence is a legitimate
output of a silence-biased engine.

The mechanism was misdiagnosed at first. The binding constraint is not the sample size, it is
**`weatherCoverageMin: 0.6`** in `gates.ts`: under 60% usable-weather coverage, *every* weather
pattern is discarded wholesale before a statistic runs.

Production, 2026-09-10 (`railway ssh --service tides-mobile`): of the **16** snapshots captured
after the 2026-08-03 migration, **7 live-anchored, 8 not, 1 boundary null — a 44% rate that never
clears 60%.** The 125 pre-migration `null` rows all stop at 2026-08-03 and can never recur. The
only still-active account (**27 entries, 2026-07-16 → 2026-09-07**) has weather on all 27 with
`isReplayFetched: false` on all 27, but only 6 passing live-anchor: **22% coverage, permanently
dark** — versus **100%** under a replay-only rule.

**Decision (Tiago, 2026-09-10):** pattern detection now gates on **`isWeatherPromptTrusted`**
(`ws !== null && ws.isReplayFetched !== true`) instead of `isWeatherLiveAnchored`. The **weekly
digest keeps the strict gate** — it names specific days' weather back to the user, where being
wrong about location matters more than it does in a 45-day aggregate. No gate, floor, threshold or
manifest entry was touched.

**Why this is not a loosening:** mis-located weather — the saved city while the user was elsewhere
— adds *noise*, and noise **suppresses** correlations rather than manufacturing them. The change is
statistically conservative. Intended side effect: the 125 pre-migration rows become usable again,
which no widening of the 30-minute window could have achieved. Widening was rejected because
neither fix age nor coords are stored per snapshot, so the 8 `false` rows cannot be split into
"stale fix" and "no location permission".

### Also true, and it distorts what the fixtures claim to prove

`assemblePatternInput` derives `input.tier` from `effectiveIsPremium`, and `.env` carries
`TIDES_PLUS_FREE_WHILE_SMALL=true` — so **every cohort, including the ones named `-free`, is currently
evaluated at the full manifest.** Cloud still won on merit as the strongest weather survivor, but the
free-tier gating is not actually under test while the flag is on. The script now prints the flag
state. Open decision: whether the cohorts should force the tier the way the downgrade check now does.

## 🔴 One pattern is the ceiling, and a tie shows nothing (2026-09-10)

Tiago, after seeing a single card on 145 days of seeded history: *"Is this the only pattern
discovered? This is really poor, 45 days to have this small notice?"* He is right, and it is
structural. Handoff for the fix: `.claude/design/pattern-detection-handoff-2026-09-10.md`.

After the statistical gauntlet (BH-FDR → effect floors → season-partial → temporal-split
replication), `detect-patterns.ts` culls the survivors **twice more, on policy rather than
statistics**:

1. Of **all** weather variables, at most **one** may survive — the highest priority. Three real,
   replicated findings become one card and two discards.
2. Then across everything, one winner — and **`if (survivors[0].priority === survivors[1].priority)
   return []`**. Two equally strong confirmed findings produce **zero cards.**

The manifest holds **15 entries** (10 free-eligible `core`, 5 `premium`). A user can see **one**.
So the ceiling of the whole feature, after the maturity gate (**`globalMinEntries: 45`** over a
**180**-day window at `densityMin: 0.5` — the "n≥60 over ~90 days" in earlier notes was wrong), is
a single sentence.

⚠️ **The tie behaviour is a defect, not a design choice.** Silence-bias exists to suppress *false*
findings; here it discards *confirmed* ones for being equally strong. A tie is a reason to show both
or to break the tie, never to show nothing. This is the smallest and most honest fix.

Break it on the **q-value**, not effect size: `rho`, `epsilonSq` and `r2` live on different scales
and nothing guarantees two equal-priority candidates share a `testKind`, whereas the BH-adjusted q
is comparable across all three. `priority desc → q asc → templateId asc` is a total ordering that
means something.

**The two other changes Tiago wants** are not engineering calls: letting the block hold more than one
card is a **designer** decision (the cap predates Echoes' current section structure, and more cards
must not turn the surface back into the instrument panel the coherence pass removed); and making the
one card carry its own weight is **astrologer + psychologist** work — *"puede que tú también"* reads
identically whether rho is 0.41 or 0.85, so ninety days of evidence is delivered as a hedge.

### ✅ Shipped 2026-09-10 — the tie-break, and the finding gets a plate

Two of Tiago's three items are built; the third (making the card *say more*) is not started.

**The tie no longer annihilates.** Both culls in `detect-patterns.ts` now share one comparator,
`compareCandidateStrength`: **priority desc → q asc → templateId asc**. The tiebreak is the
q-value and never the effect — `rho`, `epsilonSq` and `r2` live on different scales, and
`candidate.effect` for a spearman is the *signed* rho, so a strong negative correlation would have
sorted below a weak `epsilonSq`. Breaking on effect, which earlier notes recommended, would have
been actively wrong. `templateId` last is not theoretical: BH quantizes the lunar tie fixture's two
candidates to the same q, so alphabetical order genuinely decides that case. If a meaningful third
key is ever wanted, `n` (better-powered wins) is the honest candidate.

**The weather cull stays**, on the designer's reasoning rather than inertia: the manifest is 12
weather entries and 3 lunar, and the weather variables are near-collinear, so two weather findings
are often one fact stated twice — which G11 (no echo) already forbids. A lunar finding beside a
weather finding is a genuinely different fact, which is why **two, one per family, never three** is
the standing verdict for when the block is allowed to grow. Three is refused: the only route there
is the moon said twice.

**The finding left the masthead whisper.** Until 2026-09-10 there was no pattern card at all —
`PatternCard` was deleted in `d63a00f6` and the finding rendered as the whisper line under
"Echoes", `hazeBody` 16/22 Cormorant italic light at `text.tertiary` **0.52**, sharing a slot with
the week dateline, which it silently displaced for layer-off readers. Ninety days of replicated
evidence was the dimmest text on the page, above a weekly horoscope set larger and brighter.
Tiago's *"this small notice"* was a description of the composition before it was a complaint about
the count.

It now has its own chapter — **`your days`** (`notice.patterns.rubric`, already authored in four
locales and previously unconsumed) — holding one `AlmanacPlate variant="raised"`, that variant's
first consumer, between the world instruments and the planets. Eyebrow `A RETURN` / `UN RETORNO` /
`UN RETORN` / `UM RETORNO`; body at `typography.contactBody` 19/28 roman on `text.measure` 0.86;
32/32 internal air; no graphic, not tappable, no title.

⚠️ **The body's register is the load-bearing part.** With no title the body is the sole payload and
takes the contact card's register. Shipped at `almanacLine` 17/24 italic light on `text.secondary`
instead, the plate becomes a fifth world instrument with an odd label — *worse* than the whisper it
replaced. Anyone "simplifying" it back to the almanac line is undoing the change.

**The authored titles are still discarded.** All 28 `PatternCopyLeaf`s carry a `title` in four
locales; the plate deliberately does not render it, because title and body currently restate each
other (*"under the full moon"* + *"…in the days around the full moon…"*) and printing both is a
visible echo inside one card. The slot stands empty awaiting the copy rewrite — which is also the
fix for the fact that *"puede que tú también"* reads identically at rho 0.41 and rho 0.85.

**A bug the move created, worth knowing because it was invisible to review:**
`roomEchoesStatement` gated the pattern on `daysStatement === 'pattern'`, a slot the pattern no
longer holds. Left alone, THE ROOM would have resumed speaking while the plate above named the same
weather condition — the page stating one fact twice. It now reads `patternRow.contextJson.templateId`
whenever there is a row, independent of the slot.

**`CLOSING_LINE_MAX_LINES` stays at 5**, against the obvious move. It looked inflated for pattern
bodies, but the binding cases measured at the 160% ceiling are `presence.held.*` and
`noticing.recap.varied-range :: ca`, both at exactly 5; removing patterns from the corpus changes
the maximum not at all, and lowering it would clip the gathering count. Now pinned as an assertion
rather than only described.

### ✅ The live-anchor question came first, and it is answered

Fixing the ceiling would have changed nothing for a real user while weather snapshots could not
reach the engine, so it was done first — see *The finding that outlived the fix* above for the
production numbers and the decision. The earlier aggregate figures quoted here (85 users · 173
entries · 140 snapshots · 7 live-anchored at 5% · 125 null, three busiest accounts at 15 / 14 / 12
with 0 live-anchored each) were **stale and misleading**: the 5% mixes 125 pre-migration rows into
the denominator, and those three accounts stopped checking in in June–August. On post-migration
traffic the rate is **44%**, and the account that matters is the one still active. Entry count
resolves itself with usage; coverage did not, which is why the rule changed.

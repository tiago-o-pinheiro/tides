---
tags: [architecture]
---

# Packages

The 12 shared workspaces under `packages/*`.

| Package | Responsibility |
|---|---|
| `models` | **TypeBox** schemas + types shared client↔server (`User`, `AuthSession`, `MoodEntry`, `DreamEntry`, …). The contract layer. Also holds `PLATFORM_FEATURES`, the build-time-only feature matrix (2026-10-09) — never read from a server. See [[Platform Feature Matrix]]. |
| `astro` | Sky engine — ephemeris, sun/moon, time-of-day, aspects, transits. **All sky/astro code lives here**, not in `helpers`. One solar model since 2026-10-09 (`solar-state.ts`), and `sunLightBucket` for the light an entry was written in. See [[Astrology Engine]], [[Written Light & Place]]. |
| `awareness-engine` | **The core of Tides since 2026-10-17.** Generic, **zero-dependency** engine: events → observations with evidence + heuristic confidence → (later) hypotheses with a user-feedback lifecycle. Owns the generic statistics moved out of `patterns` (seeded RNG, ranks, Spearman, block resampling, BH-FDR…). Pure, `asOf` injected, runs identically on Bun and Hermes. See [[Awareness Engine]]. |
| `patterns` | Tides layer on top of `awareness-engine`: the frozen weather/moon manifest, row building and the audit envelope around the engine's `detectAssociations`, `detectLeaning` (over the engine's `tertileArmGap`), canned copy. Public API unchanged by the 2026-10-17 move (re-exports); a golden-output spec pins byte-identical results. See [[Pattern Detection (v1.5)]]. |
| `insights` | Insight catalog + selection logic (tiers, cooldowns). Server-side; changes need a **server redeploy**. See [[Insights & Tiers]]. |
| `translations` | The **custom `${var}` i18n** (`translator.ts`). `react-i18next` in package.json is **unused**. Also exports `JOURNAL_PROMPTS`, the 60-prompt catalog metadata (2026-10-09). See [[Translation Pipeline]], [[Daily Journaling Prompts]]. |
| `styleguide` | Design tokens — colors, type, spacing, motion, radii. See [[Design System]]. |
| `ui` | Shared UI primitives. Since 2026-10-09: `EntryKindGlyph` (moment / dream line glyphs), `usePlatformFeature` + `<PlatformFeature>` (also the subpath `@tides/ui/hooks/use-platform-feature`). See [[Dream Journal]], [[Platform Feature Matrix]]. |
| `react-kit` | Query store + React utilities (`clearQueryStore`, etc.). **Query semantics (2026-08-15 sweep):** an entry in `'error'` refetches on the next mount/key-change (never in a loop while mounted — the subscription listener keeps its `'idle'`-only gate deliberately; admitting `'error'` there stack-overflows); `useQuery` resets its state synchronously during render when the key changes, so no commit ever exposes the previous key's data under the new key (was the mechanism behind the midnight/locale/account cache-poisoning class). **`isSuccess` is `enabled`-aware since 2026-08-31** — it was not, and `enabled` gated only the two fetch effects, never the reported state, so any hook pairing a store-backed `useQuery` with an effect keyed on `isSuccess` ran that effect **while disabled**, on store-resident data, with no network call to make it visible. Redefined rather than given a new flag, because a new flag is still something every caller has to remember, which was the whole objection. ⚠️ **The cost, which a Phase 7 caller will meet:** a disabled query holding store data now reports `isLoading`, `isSuccess` and `isError` all `false` while `data` is defined — so *"do I have something to show"* must test `data`, never `isSuccess`. And it is a strong default, **not a guarantee**: an effect keyed on `query.data` alone still runs while disabled, so a write path must be gated on the act that writes, not on a query flag. |
| `http-client` | `createHttpClient`, `isHttpError`. |
| `helpers` | App-level helpers (**not** sky — that's `astro`). |
| `utils` | Low-level utilities. |

> [!warning]
> Never put moon/sun/ephemeris/time-of-day code in `@tides/helpers` — it belongs in `@tides/astro`.

**Patterns statistics hardening (2026-08-15 sweep):** block-resampling now scales with autocorrelation (`blockLengthForAutocorrelation` φ-ladder 7/10/14/18/24; lunar circular test pinned at block 15) — measured type-I error at α=0.05 fell from ~10–11% to ~5.6–5.9% (lunar) and ~16–17% to ~8–10% (weather at φ=0.9; **still above nominal — known residual**). The temporal-split replication gate enforces `replicationMinHalfN=10` per half and routes oneway splits through the same `cellMinN=8` filter as the main path (previously a 3-point half auto-cleared every floor — a sign coin-flip). `detectPatterns` returns the ranked survivor list; dispatch falls through to the first with vetted copy. In `@tides/astro`: `phaseFromAngle` is the single phase authority (±12° cardinal band — see [[Astrology Engine]]), the aspect cross-pair de-dup only drops the slower direction when the faster mirror is genuinely in orb (45 authored templates were unreachable before), and `localMidnightUtc` handles DST-skipped midnights (Havana/Santiago).

**Post-#97 review follow-ups (2026-08-17).** The sweep above raised two of the three resample paths and left the third: `permutation-oneway` still passed the default `BLOCK_LENGTH = 7`, and it is the path behind `pattern-daylight` and `pattern-weather-kind` — both tier `core`, i.e. **the only one-way tests a free user reaches**, and both driven by strongly persistent label series. `block-resample.ts` gains `labelPersistence` (chance-corrected adjacent agreement — the categorical counterpart of `lag1Autocorrelation`, on the same scale the existing ladder already reads, so no new fitted constants) and `adaptiveBlockLengthForLabels`; `permutation-oneway` now earns its block length and requires `n >= blockLength * 2`, matching its two siblings. Measured type-I on the pinned scenario (n=120, φ=0.9 AR(1) mood, 3-cell labels at stay=0.9, 200 trials): **0.235 → 0.090**, with power unchanged (0.965 → 0.960). That brings the one-way path in line with the weather-path residual rather than eliminating it — **the engine still runs above nominal at high persistence, and that residual stands.** Two pre-existing tests had to move and both are worth knowing about: the unequal-cell case genuinely could not hold its earned block twice and was scaled n=28→56, and the determinism case would have **passed vacuously** by returning `null` twice, so it was given less persistent labels plus a `not.toBeNull()` assertion. A power test now sits beside the type-I test specifically so the latter cannot be satisfied by the engine simply going silent.

Also in `@tides/astro`: new `sun-moon-delta.ts` holds `reduceToSignedHalfCircle` and one shared `sunMoonDelta`. The old `((x - offset + 540) % 360) - 180` idiom — duplicated in `find-lunation-instant.ts` and `select-daily-sky-event.ts` — only normalizes offsets up to 180, so at the last-quarter offset of **270** it fed a negative operand to `%` and returned a sign-flipped value outside [−180, 180] for **3.09% of the (moon, sun) grid** (moon 1°, sun 300° gave −209 where the truth is +151). No shipped behaviour changed: the buggy branch only produced values in (−270, −180), which the ±26° coarse precheck and both `< 180` crossing guards already discarded. It mattered because the sweep extracted `isRealCrossing`/`refineBracket` into shared helpers and built `findNearestSyzygy` on the same primitive, so the next caller that skipped the precheck would have inherited the flip. **Lesson: a latent bug under an extracted primitive is worth fixing at extraction time — the guard that masks it belongs to the old caller, not the new ones.** **Superseded in part (2026-09-04):** `sunMoonDelta` no longer reads `getTransitSnapshot` at all — it computes both longitudes in closed form from the new `sun-moon-longitude.ts` (Meeus ch.25/ch.47 abridged), because building a ten-planet chart per probe cost the Eco tab 11.4 s of blocked render. `reduceToSignedHalfCircle` and the crossing guards are unchanged. See [[Astrology Engine]] § *Sun/moon fast path*.

**`hasNatalInputs` now lives in `@tides/astro`** (`resolve-tier.ts`, exported from the barrel),
defined as `resolveTier({…}) !== 'minimal'` — it *names* the existing rule rather than restating it,
since `resolveTier` already returns `'minimal'` exactly when birth date or birth place is absent,
which is the same condition `RegenerateNatalChartUseCase` enforces before it will write a
`natalChart` at all. It accepts `string | Date | null`, so a Prisma row needs no adaptation at the
call site — the adaptation is what would have invited a fourth hand-written copy.

It exists because the weekly sweep had no natal gate on its horoscope candidate, which only became
expensive when `TIDES_PLUS_FREE_WHILE_SMALL` took the sweep's population from ~12 entitled users to
the whole base: a null chart resolves to tier `'minimal'` and the AI call still happens, so dormant
users with no birth data were being spent on weekly. **The entitlement rule written a second time by
hand is this repo's most repeated defect** — `weekly-sweep`'s Prisma `where`, `paywallEnabled`, and
`authed-app.tsx`'s client gate were three copies already. A fourth was refused.

Related: [[Stack & Monorepo]] · [[Astrology Engine]] · [[Translation Pipeline]] · [[Awareness Engine]]
Source: repo layout, project memory (`feedback_packages_astro`, translations pipeline)

---
tags: [astrology, product]
---

# Astrology Layer

Astrology & weather are **context, not authority** — lenses, metaphors, mirrors. They never predict outcomes, explain behavior deterministically, or replace personal experience. Insights phrase as *"You may notice…"* / *"Some people feel…"* — never as fact.

Pulled into v1.0 by the [[Ship Commitment]]. Birth data captured in [[Onboarding Flow|onboarding]] drives the natal chart.

## Where it surfaces — the Eco tab
When the optional layer is effectively on, the catalog surfaces one **full-chart** path. The baseline cards are **psychologist-authored canned prose**, not AI:
- `current-moon-mood`
- `seasonal-sun-sign`
- `inner-planet-in-sign`
- `lunar-event-on-natal`
- `mercury-retrograde`
- `transit-aspect-to-natal`

## What the engine detects
Natal chart, current transits, sign occupancies, **Mercury Rx station**, **eclipse near-node** detection, transit aspects to natal. v1 is **individual-natal only** — synastry/composite/midpoints are [[Not in v1|v2]]. Engine detail: [[Astrology Engine]].

## Eco screen design
Redesigned away from overload (was 12 cards w/ 4 Mars duplicates): **max-4 + "more"**, screen title, sign/planet glyphs, "planets-whispering" tone. The card register (sage-veil + Cormorant 18/26 + glyph eyebrow + frame line + tap-to-expand) is **correct — do not redesign**. See [[Screens]].

## Complete-package invariant (2026-09-10)

Astrology is binary. `astrologyEnabled` stores the user's intent, but every API and surface derives the effective value as `intent === true && hasCompleteBirthData(user)`. Completeness requires a real, non-future civil birth date; a local `HH:mm` clock time; a nonblank birthplace label; and finite persisted latitude/longitude in geographic bounds. Zero coordinates are valid. Current-location coordinates are never a birthplace fallback.

> **On `claude/desenredar` (2026-10-25, not yet released) astrology has left onboarding** (direction of 2026-10-20): new users reach it only through the Settings Astrology row until the Ecos offer card (J.1) ships. The completeness contract below is unchanged. See [[Desenredar Build]].

New users default to off. Onboarding holds “Read my sky” as local pending intent through the existing date → time → place screens, then enables only after the final combined save succeeds. Leaving Time after deliberately entering a date persists that date as a resumable draft; leaving Place persists the date and valid time. Both keep intent false and exit to Location. Declining before deliberate entry invents nothing and preserves any existing profile data. The birth-step escape reads “Continue without astrology,” and its supporting copy names that the layer stays off until the package is complete and can be finished later in Settings.

The shipping Settings list carries one Astrology row, whose value is only the effective `On` or `Off` state. Its existing detail route owns the switch, date/time/place rows, and a quiet removal row only when any birth datum exists. Direct birth-row edits never imply consent; enabling an incomplete package routes to the first missing field and commits the opt-in only after the final save. Turning off retains birth data. Clearing a required field makes the effective layer off and may acknowledge the dependency with a quiet haze; removing birth details also writes the intent false.

**The birthplace stays locked, and the lock finally has a visible exit (2026-09-17).** The place is the one birth field that is hard-locked on both sides — client (`isBirthPlaceLocked`) and server (`BIRTH_DATA_LOCKED`, exempting only the withdrawal path) — while the birth **date** carries a full `anchored → editing → confirm` re-anchor flow and is not server-locked at all. Tiago ruled the asymmetry stays, and named the reason, which is nowhere in the code: **the natal story is AI-generated**, so re-anchoring the chart means paying to re-earn it. His instruction was *"just allow user to remove the astrology data and change the copy for the city."* So the escape is removal, and `de600c89` puts a `QuietAction` to *Remove birth details* on the locked place leaf itself — until then the screen carried no action at all and removal was reachable only from the Astrology detail one level up. The locked **date** leaf deliberately gets no matching link: it already has `you.birth.date.revisit`, and two exits on one screen breaks the one-question rule. 🔴 **Do not rebuild the correction flow** — it has now been built three times (PR #51 in July, which merged to a base already merged and never reached `main`; a rebuilt server half parked unmerged on `claude/birth-place-correction-2026-09-17`; two design specs, both now carrying ⛔ CANCELLED banners). The reason it keeps returning is `you.birth.place.aside`, which promised a correction in EN while ES and PT-BR denied one and compared the place to the date — false about the date, one row from a screen offering `revisar esta fecha`. That string is the subject of a copy brief, not a feature.

The chart engine, selectors, catalog, weekly horoscope, and natal story now produce only a full chart (`tier:'full'`, reliable houses, `chartIntegrity:'ok'`, no cusp uncertainty). Incomplete ephemeris or house computation fails closed. Historical `half` / `minimal` values remain decodeable only at stored/wire validation boundaries so old rows and clients fail safely; they are never selected or emitted. `ResolverTier` (entitlement), `PatternTier`, `AiModelTier`, and the daily-reflection `MindsetTier` are separate concepts and remain.

Migration `20260910120000_require_complete_birth_data_for_astrology` changes the database default, clears incomplete/legacy chart JSON, and removes stale astrology cache rows. The daily cache schema is bumped so surviving pre-contract rows recompute.

## Becoming an optional layer (2026-08, historical implementation record)
Apple rejected iOS 1.0 (4) under **4.3(b)** ("primarily features astrology"). The response: detach zodiac/natal into a genuinely **opt-in layer** — moon phase + weather stay core for everyone (the "lunar journal" identity). Plan: `ASTROLOGY_DETACH.md` (repo root).

- **Mechanism (superseded 2026-09-10)**: this originally shipped as `astrologyEnabled Boolean @default(true)` and treated absence as enabled. The current contract is `@default(false)` with server-derived effective state as described above.
- **Server gates (Phase A, shipped on `claude/astro-layer-server-flag`)**: `compute-current-insights` returns empty sets when off (flag carried in the daily-cache freshness key); weekly sweep skips `horoscope`, keeps `weekly`; horoscope/natal-story/glimpse dispatchers early-return; mindset tokens drop `lifeArea`/`moonTheme`/`moonTexture`, keep `phaseTone`/`phaseMotion`; `packages/patterns` excludes astro-tier manifests (`pattern-moon-phase` stays core); `GetPatternCardUseCase` also filters astro-tier cards read-side, so a previously detected moon-sign/natal-moon pattern is never served after the layer turns off.
- **Settings surface (Phase B, historical; list composition superseded 2026-09-10)**: the first implementation placed the layer toggle, all three birth rows, and removal directly in the Birth section; birth rows dimmed when off and redirected taps to the toggle. The current one-row list and consolidated detail are documented above. The 1200ms HoldToDelete still PATCHes the five birth fields to null and clears the astro client data (`reset-astrology-layer-data.ts`). Server: an explicit null `birthPlace` (with null/absent coordinates) is exempt from `BIRTH_DATA_LOCKED` — the withdrawal path privacy §3.3 promises now exists. Specs: `.claude/design/astrology-layer-settings-{spec,copy}.md`.
- **New installs** choose on an [[Onboarding Flow|onboarding]] screen between Name and DOB, reversible in Settings. Existing users keep everything; choices are never migrated. The two actions shipped **equal-weight** (both filled sage pills: *"read my sky"* / *"keep the moon"*) and that is being corrected — see *Correcting the choice screen* below.
- **Toggle staleness, both edges (fixed 2026-08-25, `claude/astro-layer-toggle-staleness`)** — the flag is server-synced, but the client held the layer's data in two places and only one was being cleared. `clearAstrologyLayerCaches` emptied the five persisted caches and the widget payload while the **in-memory query store** kept its entries, so Notice went on rendering zodiac and natal cards until an app reload; and the call sat behind an `if (!next)` guard, so turning the layer back **on** cleared nothing at all and stranded the empty state the same way. Renamed **`resetAstrologyLayerData`** (it was never only clearing caches), it now also invalidates `['insights','active']`, `['insight','current','horoscope']`, `['insight','current','natal-story']` and `['glimpse','horoscope']`, and **both** toggle edges call it. Prefixes are deliberately 3-segment where needed so the daily insight and the Journey weekly reflection — non-astro, on adjacent keys — are never caught. `useGlimpse` additionally drops its latched `revealedItems` when its entry empties: Notice stays mounted beneath the Settings overlay, so no remount would have rescued a free user's veiled horoscope preview.
- **Why `astrologyEnabled` is *not* in the `['insights','active', …]` query key** — considered and rejected, twice over. The pattern card rides that same route and is meant to **lead** the layer-off composition, so keying the entry by the flag would fragment an entry that intentionally spans both states; and on re-enable the old entry is still `success`, so the surface would render pre-disable data with no refetch — the same staleness in new clothes. One helper called at every edge is the smaller surface than two mechanisms.
- **The server's word beat the device's, and Notice drew glyphs anyway (fixed 2026-08-26, PR #123)** — device-verified: with the layer **off** on the client, Echoes still rendered full sky cards (*Mercury is in Virgo*, *Mars is in Cancer*) while Settings on the same account rendered the layer-off copy for Moon sign. The client held `astrologyEnabled = false`; the server row held `true`, and `GET /insights/active` duly returned five astro insights. Three things had to line up. (1) `useNoticeView` deliberately did **not** re-filter, trusting the server's read gate — so a disagreement was resolved in the server's favour on a screen that already knew better. (2) The onboarding **decline** never called `resetAstrologyLayerData()`; only the Settings toggle did, so the caches survived a refusal made during onboarding. (3) The two states diverged in the first place because the decline fires `patchMeOptimistic` — which, on a network failure, writes the value locally and queues the patch — and the outbox lost the queued item to a hydration race (see [[Offline Outbox & Sync]]). Local write applied, server never told, nothing left to retry. The fix that makes the symptom impossible is (1): `decoratedInsights` now returns nothing when the layer is off, so the tail and the more-link empty with it. **`patternRow` and the enabled query stay untouched** — the bullet above still holds, and gating the *fetch* was rejected again for the same reasons; what is gated is what gets **drawn**. Nothing reconciles an already-divergent row: those users stop seeing sky cards at once, but the stale server value waits for the next successful profile patch or a Settings round-trip. Full incident: [[Known Issues & Fixes]].
- **Sky notes (Phase D, on `claude/astro-layer-mobile-gating`)**: `lunation` + `quarter-moon` are core; every shipped variant embedded `${moonSign}`, so parallel `*SignFree` pools (sized 1:1 with the sign pools, authored ×4 locales) now live in `packages/insights/src/catalog/sky-note/`, selected via a `signFree` boolean threaded through `resolveSkyNote`/`resolveAnticipation` (default `false`); eclipse copy was already sign-free and stays core unchanged. The six zodiac families (ingresses, stations, aspects, passages) are filtered on Today when the layer is off.
- **Journey (Phase D)**: `moonInSign` lines are suppressed when the layer is off; `sky-echo.ts` degrades its sign-keyed tiers to phase/weather/mood matching, so echoes keep firing, less specifically. On-path behavior is unchanged.
- **Notice (Phase D)**: the hero (`TidesPlusInviteCard` included) and the pattern-invite `QuietAction` (its copy names the natal chart) are gated on `astrologyEnabled` via `shouldShowEcoInvite`/`shouldShowPatternInvite`. `useActiveInsights` stays unconditionally enabled — the pattern card rides the same `/insights/active` route, appended server-side by `GetPatternCardUseCase` independent of the gated insights compute, so disabling the client fetch would starve the "patterns lead" off-composition. `useWeeklyHoroscope` now also requires `hasNatalInputs(user)`, fixing a pre-existing bug where it fired and POSTed a digest for any premium user regardless of chart presence, astrology on or off. `select-gathering.ts`'s zero/one-entry presence lines and the `held.signs` variant get sign-free equivalents (`*.core.*` keys, `HELD_ORDER` drops `'signs'`) so the "the room is never empty" mechanism never leaks a sign either.
- **You (Phase D)**: the avatar gate (`resolveAvatarTarget`) now requires `hasNatalInputs(user) && astrologyEnabled` — natal data alone is no longer sufficient; falls back to Settings same as the existing chartless case. `useYouAvailabilityGuard` reuses that **same predicate** to dismiss a You surface that is already mounted when the layer goes off (or birth details are removed) underneath it, so the dismissal rule can never drift from the opening rule; it exits through the normal close path on `useSurfaceTransition`'s exit curve rather than unmounting under the user.
- **Widgets (Phase D)**: `buildWidgetPayload` drops `moonSignName` and the six zodiac sky-note families per day when off; moon-phase rendering is untouched. Guest (pre-auth) widget sync is unchanged this release.
- **Notifications (Phase D)**: `notify-scheduler.ts` refuses to *schedule* the moonSign trigger when the layer is off even if the stored pref is `true` — the pref itself is never read differently, written, or migrated (H2). Turning the layer back on resumes from the same unmutated pref. The flip also forces an **immediate** reschedule pass: `NotifyRefresherHost` reads `astrologyEnabled` reactively and the refresher effect depends on it, so toggle-off cancels an already-armed moon-sign notification right away (through the existing debounce/generation path, no new scheduling route).
- **The `newInsight` leak (found in QA, 2026-08-25)** — the one gap both Phase C and Phase D each assumed the other owned. There is **no server push in Tides**; all four triggers are client-scheduled local notifications, so dispatch was already correct (no astrology *content* can reach a layer-off user — the server returns empty insight sets and only core-tier pattern cards are appended). But the fired copy said *"A new insight from your sky"* while what actually arrived was a mood-weather **pattern**, and the Settings row aside said *"Only when the sky has something worth saying"* — visible whether or not it ever fired. Both now have `layerOff` variants ×4, selected on the user's **current setting**, never on what kind of item triggered the notification (a stale cached astro insight would otherwise pick the wrong variant). The Moon-sign trigger row also now dims and redirects like the birth rows, with the toggle's `disabled` doing the real work — a row that looks operable while the scheduler silently refuses it is a consent-quality defect, not a cosmetic one.
- **Paywall (Phase E)**: `paywall.stanza.layerOff.1/2/3` (shipped lines 2/4/5, renumbered, verbatim in all four locales) replace the five-line stanza for `astrologyEnabled === false` users — the stanza rule is absolute, Tides+ must never advertise the placements reading or the chart-as-story to someone whose Tides+ doesn't hold them.
- Also fixes the privacy **§3.3 defect**: a birth-data removal affordance in Settings makes the promised consent-withdrawal path real. See [[Legal & Privacy]].

## Correcting the choice screen (2026-08-25, in flight)

Tiago's on-device test of the shipped layer: *"if I don't want to choose astrology, it asks me to choose the moon — it's wrong."* He was reading a real defect. The screen asks a question and then offers **two filled sage pills**, so declining is staged as a second commitment rather than as passing on an offer.

Diagnosis (`.claude/design/onboarding-layer-choice-and-place-picker-spec.md`): onboarding only ever had **two action registers** — a sage commitment and a shapeless field-skip — so anything that is neither gets forced into the wrong one. The missing middle rung, `CommitButton variant="quiet"`, was already built and unit-tested with **zero call sites**. Accept keeps the filled pill at full measure; decline becomes a shrink-wrapped quiet pill beneath it. The hierarchy is carried by **fill**, not by width: 100%-stretched-and-sage against ~80%-intrinsic-and-wash.

- **The decline label is noun-led in the Romance locales, and that is deliberate** — *"Astrología, por ahora no"* / *"Astrologia, per ara no"* / *"Astrologia, ainda não"*, against EN *"Skip astrology for now"*. The verb-led form was measured against the shipped `DMSans-Medium.ttf` at 88–92% of footer measure and **overflows at 320pt in all three**, which would have inverted the very hierarchy the fix exists to restore. Each locale names *astrology* (so the label states what it does with nothing else on screen) and carries its own native deferral. **The comma, the EN/Romance syntax asymmetry, and the terminal "no" are all binding** — a terminal *no* is not a refusal in Romance syntax, and reading it as one is an English intuition about word order.
- **PT-BR uses *ainda não*, not *por ahora*'s literal match.** *ainda* presupposes a later occurrence, so it carries the open door **inside the words** rather than leaning on the `reversible` fine print the way the other three do. *por ora não* was rejected as written-register (journalism, legal prose — not spoken BR); *agora não* as carrying a curt "wave someone off" edge.
- **Character ceilings are not width budgets.** This spec proved it on its own strings: CA *"Astrologia, per ara no"* and EN *"Skip astrology for now"* are both 22 characters and differ by 8.3pt on screen. §1.6.1 now carries a measured width budget and the method, so the next copy pass has a gate rather than a guess. See [[Onboarding Flow]].

### The "it gets stuck" report — measured, and it was not where anyone thought
Tiago also reported the app hanging *"for a while"* after turning astrology on and setting the birthplace. Every hypothesis about the save path was **falsified by measurement**:

| | |
|---|---|
| `PATCH /me` (real device traffic, n=135) | p50 **10.2ms**, p95 45ms |
| `PATCH /me` with the full birth set | median **24.9ms** |
| `getNatalChart` (ephemeris) | p50 **2.5ms** |
| **`POST /insights/horoscope`** | p50 **2386ms**, max **7265ms** |

The commit path costs tens of milliseconds; making it optimistic would buy nothing and import the `hydrateProfile` erasure hazard. Moving natal regeneration off the response path is worse than useless — it is ~15ms of a 25ms handler, and `update-me.use-case.ts` **returns `natalChart` in the response**, so removing it would break the wire contract for a shipped field.

The wait is the **weekly-horoscope AI dispatch**, firing on exactly the described trigger: `useWeeklyHoroscope(… isPremium && astrologyEnabled && hasNatalInputs(user))` flips true the instant the layer goes on *and* the birthplace completes the natal inputs — guaranteed on a trial account. It is **not a freeze** (zero `Choreographer: Skipped frames`, no ANR markers); it is a card sitting in `'pending'` while an AI provider answers. The remaining question — what the user should see during those seconds — is a **designer** call about the pending composition, not an engineering one. `buildCannedFallback` already exists server-side as the seeded-opening precedent.

## Layer-off meant "not rendered", not "not fetched" (2026-08-28)

Found by `designer` reading the built [[Eco Substance Roadmap|Phase 6]] composition. Until Phase 6 the
**You** surface was unreachable with the layer off, so nothing there had ever been written for that case.
Once the affect map opened You to every user with a check-in, the gap became live: with astrology
**off**, You still called `useNatalStory` — fetching `/insights/natal-story` on **every open** and
**writing `natalStoryCache` to the device** — and `useNatalContent` still computed a full
`getNatalChart` client-side. None of it was rendered.

That is astrology content requested for, and **persisted on the device of**, a user who switched
astrology off. It is a detach-posture problem rather than a tidiness one: the layer's promise is not
"you won't see it."

> **With the layer off, nothing astrological is fetched, computed, held, or cached.**

Fixed by gating the sources rather than the render — `useNatalStory(isPremium && astrologyEnabled)` and
`useNatalContent(astrologyEnabled ? user : null)`.

**Left unruled, deliberately:** whether an **already-written** `natalStoryCache` should be *cleared* when
the layer is switched off. That is a decision at the toggle site, not in a composition, and it wants
[[Auth & Sessions|the data owner]] rather than a designer. Flagged here so it is not mistaken for
finished work.

### 🔴 It was never only `natalStoryCache` (2026-08-31)

Found by the Phase 7 wave-0 `isSuccess` sweep, not by looking for it. `use-weekly-horoscope.ts:99` had
**the same defect in a second file**: `isSuccess` ignored `enabled`, so a user who read their weekly
horoscope and then turned astrology off had it **re-written to `weeklyHoroscopeCache` on the next mount
of Notice** — with the layer off, no fetch, and nothing visible to give it away. The write path is
closed in both files (`e0d922e7`); the **residue already on existing devices is a separate question**,
and it is what the toggle-site ruling now has to cover — **two stores, not one.**

**Why this recurred rather than being caught:** the fix at `0553128f` was applied to the file where the
defect was *found*, and the defect class was written down in `TODO.md` but not swept. A defect class
recorded and not swept is a defect class that reappears — this is the second file, and the sweep that
finally found it was looking for something else.

⚠️ **The frame is 4.3(b), not tidiness.** The detach work exists because Apple rejected the build for
primarily featuring astrology, so *"it is only a cache"* is the wrong lens — the lens is what is
provably on disk if someone looks.

**The general lesson, worth applying to the next surface that opens up:** a gate that was only ever
enforced by *unreachability* is not a gate. When a surface's audience widens, re-audit what its hooks
fetch, not just what its JSX renders.

### The residue ruling — *delete at the withdrawal, converge at hydration* (2026-08-31)

The clearing question left open above is closed, and the entry that raised it was **wrong on its central
claim**. The toggle site has cleared `natalStoryCache` and `weeklyHoroscopeCache` since `18d3c010`, the
commit that introduced the toggle — `handleAstrologyLayerChange` → `resetAstrologyLayerData()`, on both
edges, with `removeBirthDetails` and the onboarding decline calling it too. There is no historical window
in which a user could switch the layer off without the clear running.

**A full sweep of all twelve persisted caches found no third astrology store.** `weeklyHoroscopeCache` and
`natalStoryCache` are the only two whose entire content is layer output. `activeInsightsCache`,
`skyEchoCache` and `dailyBeatsCache` hold layer content *and keep being written sign-free while the layer
is off*, which is why a boot-time sweep must never adopt `resetAstrologyLayerData`'s list.
`lightReflectionCache` is moon-phase and weather only, and moon phase survives layer-off.
`currentInsightCache` and `weeklyReflectionCache` are the daily and weekly insight — already ruled
non-astro by the invalidation prefixes.

**The one real residue path was the device that never saw the withdrawal.** Toggle off on the phone and
the tablet keeps both stores forever: `hydrateProfile` applies the server's `astrologyEnabled: false` and
nothing reconciles storage against it — and `App.tsx` then *seeded* that residue into the query store at
every boot. `clearAstrologyLayerResidue(astrologyEnabled)` now runs after `hydrateAllPersistedCaches()`
and before the seeds. It re-asserts the invariant from the flag rather than watching for a transition,
which is what lets it **reach devices that already hold residue**. A flag that flips mid-session on a
device that did not perform the toggle converges on the next boot.

**Still open, deliberately:** `deriveWidgetSyncKey` omits `astrologyEnabled`, so the same cross-device
case leaves a *widget* drawing signs — the stored key matches the candidate and it never rebuilds. One
additive field fixes it, in its own widget commit. And `MoodEntry.moonSign` sits in `journeyCache` and in
`memoryThreadCache`'s embedded entry; a local clear is futile because the server sends it on every fetch,
and omitting it is a subtractive wire change.

This is the pattern Phase 7's questionnaire withdrawal follows — written up in
`.claude/design/PHASE-7-SLICE-LIST.md`. Its sharpest edge: **the reconcile's store list is narrower than
the withdrawal's**, and reusing the withdrawal's list is the mistake the write-up exists to stop.
Separately ruled **entitlement, not consent**: `weeklyReflectionCache` is *kept* after a subscription
lapses — a lapsed subscriber has withdrawn nothing, and deleting their reflection for a billing reason
repossesses what was already given.

**Current-client retirement (2026-09-15) supersedes the natal-story half of this lifecycle.** Mobile no
longer owns a natal-story hook, component, cache, query seed, or reset invalidation. The boot purge flag
advanced to v2 and removes every earlier user/locale `tides.cache.natalStory.v1.*` blob once; only the
weekly horoscope remains in the layer-only hydration reconcile. The server cadence, stored rows, and
premium GET remain solely for older-client wire compatibility.

Related: [[Insights & Tiers]] · [[Astrology Engine]] · [[Insight Voice & Multilingual Pipeline]]
Source: `.claude/context/not-in-v1.md`, `ASTROLOGY_DETACH.md`, `packages/astro`, `packages/insights`, project memory (Eco redesign, occupancy cooldown)

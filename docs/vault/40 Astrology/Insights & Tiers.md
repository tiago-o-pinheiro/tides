---
tags: [astrology, decision]
---

# Insights & Tiers

The insight catalog lives in `packages/insights`; correctness is owned by [[Agent Roster & Routing|tides-astrologer]] and audited by [[QA Crew|qa-astro]].

## Full-chart contract (supersedes the natal-data tier ladder, 2026-09-10)

Natal-data depth is no longer tiered. Astrology is either effectively off or it is backed by a complete, valid birth package and one full chart. Production selectors, composers, chart generation, weekly digests, and natal stories emit only `full`; incomplete or unreliable charts fail closed. Historical stored/wire `half` and `minimal` values remain accepted only long enough to reject, replace, or decode old data safely.

This does **not** remove entitlement or prompt-depth concepts: `ResolverTier` (`free` / `full`), `PatternTier`, and `MindsetTier` remain independent. (`AiModelTier` was removed 2026-10-19: the model now follows each surface's effort — see [[Server#AI reflections (Tier 1)|Server]].) The older sections below are an implementation history; references to natal `Minimal / Half / Full`, `effectiveCopyTier`, or lower-tier catalog branches are superseded unless they explicitly describe compatibility validation.

Rules still audited by qa-astro:
- Aspect **orbs**, house assignments, **majors-only** rule
- Free-vs-premium **planet whitelists**
- **Continuous live-sky delivery (2026-09-15).** The six current sky families are
  cooldown-exempt: three occupancies plus `transit-aspect-to-natal`,
  `lunar-event-on-natal`, and `mercury-retrograde`. A row remains eligible on
  every civil day while its geometry/phase is live. The 14-day cadence identity
  and historical `eventKey` shapes remain decodeable for compatibility and for
  non-live/future uses, but no longer suppress the current sky. Applying and
  separating remain distinct authored variants; lunar event keys retain their
  lunation date.
- **"Silence is acceptable when nothing qualifies"** — the screen may legitimately show nothing

## Pattern cadences (2026-07-13)
[[Pattern Detection (v1.5)|Pattern detection]] added two server-side cadences on `InsightItem`:
`pattern` (the surfaced card, ≤1 per user, rides `GET /insights/active` only) and
`pattern-eval` (internal evaluation marker, one per 14-day cycle incl. silent cycles —
**never servable**; the `/insights/current` cadence schema is deliberately narrowed to the
four public cadences). Pattern cooldown is **35 days** keyed on
`variable:direction:lagFrame[:detail]` — distinct from the 14-day insight cooldown. Pattern
eventKeys are **excluded** from the eco recent-surface cooldown pool (cadence filter). Pattern
eval runs even when AI reflections are off (canned prose, zero AI spend).

## States and live events (cooldown fixes, 2026-05-30 and 2026-09-15)
Sign-occupancy cards are states and remain cooldown-exempt. Live transit aspects,
lunations on natal points, and Mercury-cycle phases are events, but suppressing
them after the first persisted row made a six-day contact appear for only one or
two days and a ~45-day Mercury cycle appear for roughly five. They now remain
eligible for the whole interval defined by their existing geometry and phase;
orbs, phase boundaries, event keys, and cadence keys did not change.

## AI boundary
The **post-entry** daily/weekly insight is AI (server-side; model per tier since 2026-08-18 — see [[Server]]), and so is the **Mindset of the Day** (below). All Eco baselines remain **canned, psychologist-authored prose**. AI on baselines is [[Not in v1|v2]]. Server-side: [[Server]].

## Daily reflection rewrite — the sky and the user's own history as facts (Tiago, 2026-10-07)
Plan and diagnosis: `.claude/plans/daily-insight-rewrite-2026-10-07.md`; prompt text: `.claude/design/daily-insight-prompt-2026-10-07.md`; harness: `.claude/qa-harness/daily-rewrite-2026-10/`. Tiago's second raising of the paraphrase complaint ("not using the weather, just reparafrasea"); the first (2026-08-18) had produced the depth brief, whose three-move text ran at ≈5,850 prompt tokens on `gpt-4o-mini` and was mostly ignored (71 of 72 harness bodies restated the entry). An Opus second opinion and the main loop agreed the gap was **input, not instruction**, and three facts were verified in code:
- **Intensity was sent as a mood.** `intensityLabel` mapped 1–5 to calm/steady/restless/heavy/turbulent; the slider means *barely / a little / somewhat / a lot / very much* (`entry.intensity.0–4`). Every default entry reached the model as "Mood: restless (3)". Now `felt a lot (4 of 5)` on both paths; the memory trajectory reads *felt more/less strongly than usual*.
- **Astrology-on users never got weather.** `selectDailyThread` dropped the weather line whenever `lead === 'house'`, which under `freeWhileSmall` is every user with a reliable chart — Tiago included. **The lead-based ruling below is reversed**: trusted weather always reaches the daily prompt (`isWeatherPromptTrusted` is still the gate), and the astrology "undercurrent" line is **off on the daily path** (`DAILY_ALSO_IN_THE_AIR_ENABLED = false` in `build-prompt.ts`; the renderer and the mindset tokens survive) after blind judging found it pasted as jargon in 9 of 32 bodies and never useful.
- **Weather arrived as numbers** ("26°C, 40% cloud, wmo 3") and the moon never reached the daily prompt at all.
What the user message now carries, every line computed server-side from stored rows (`daily-prompt-lines.ts`, `_daily-context.ts`, `_daily-history.ts`; one extra `moodEntry.findMany` on the `[userId, capturedAt]` index, 60-day window, feeding both history lines): **Moment** (weekday + part of day in the user's language, local time only with a client zone, sunrise/sunset relation from the snapshot — no UTC date), **Word** with its degree, **Sky** in words in the user's locale (WMO decoded via `wmoConditionKey`, feels-like only at ≥3 °C difference, wind as *breezy/windy* never km/h, pressure *falling/rising* at ≥4 hPa against the previous trusted snapshot, moon phase always, ES `cuarto menguante` never a calque), **Since their last entry** now-then (≥4 °C, condition category change, sunset drift in words), and **Their own recent pattern** (same word last chosen N days ago with "also an evening/also rain", the intensity trend over the last three entries, a repeated memory-fact keyword this month only when the word occurs in those entries' text — never a streak, a consecutive-day count or a missing-day count; this is the sanctioned *self-resurfacing* mechanism made visible). The hidden "What they have been carrying lately" block is retired from the prompt; `UserMemoryFact` extraction continues through the compressed rider, placed **before** the insight instructions. System prompt: one positive move ("set one Sky or pattern fact beside something in their sentence, with no causal arrow"), a short non-negotiables list, four exemplars marked shape-not-content, 950 words; lens blocks ≤120 words each; mindset base 649. Prompt tokens ≈2,100 daily / ≈1,600 mindset, down from ≈5,200 / ≈3,700, so the call got cheaper. Blind judging (two judges, 16 fixtures × old/new, inputs visible, label hidden): an uncopiable, entry-specific sentence in **16/16 vs 7/16**; a sky fact used as information in **10–11/16 vs 0/16**. Model unchanged (`OPENAI_MODEL` unset = gpt-4o-mini); the stronger model is Tiago's env change after this ships. Legal: the Privacy Policy and Terms state what the reflection now receives, in the same release (H3).

## Environmental thread in the daily insight — lead-based selection (locked 2026-08-18, **reversed 2026-10-07**, see above)
Astrologer ruling on the depth-brief rework (`.claude/design/daily-insight-depth-brief.md` §4), implemented as `selectDailyThread` in `_mindset-prompt.ts` (see [[Server]]): the daily insight body weaves **at most one** environmental thread, chosen **in code before the prompt is built** from `tokens.lead`. The ruling is scoped to the **daily written path only** — the mindset (empty-reflection) path keeps both `phase_tone` and `weather` as labelled tokens and its §2 prose rule ("ONE environmental thread at most") governs the choice; a code-side mindset selector was built and deliberately reverted:
- `lead === 'house'` (Full tier resolved a real natal house — the astro layer's one *personal* signal in the daily insight) → the quiet undercurrent takes the thread; weather is omitted even when live-anchored.
- generic lead (`moonSign` / sun-season fallback / bare `phaseTone`) → **live GPS-anchored weather wins when present** (a true fact about this person's moment outranks a sky-flavor line identical for every user that day); absent weather, the undercurrent is used.
The model never sees both lines. Register rule from the same ruling: the undercurrent joins the entry's felt center by **juxtaposition only** — causal connectives ("is why", "is what's underneath") are banned; the undercurrent is never the insight's noticing itself. Weather itself stays **GPS-anchored or absent** (Tiago, 2026-08-18 — ratifies the [[Weather Anchoring]] gate; no softened phrasing of unanchored weather).

## Weekly reflection on Journey (2026-06-30)
The AI **weekly** insight existed end-to-end server-side but was never rendered; it now surfaces as a **pinned, non-dismissable card** at the top of [[Screens|Journey]] (above the anniversary card). Decisions locked with Tiago:
- **Cadence = fixed Monday–Sunday completed week** (replaced the old rolling "7 days since last weekly"). `dispatchWeeklyIfDue` computes the most recent completed Mon–Sun week in the **user's local tz** (reuses `localStartOfDay` + the client's `mondayIndex`), keys `weeklyWindowKey` to that week's Monday. **Due** iff no weekly row exists for that key **and** ≥2 entries fall in `[weekStart, weekEnd)` → *a near-silent week ⇒ no reflection* (raised from ≥1 on 2026-08-18, see [[Insights & Tiers#Week density + scheduled weekly generation (2026-08-18)|below]]). Originally inline on entry-create with **no cron**, so the first check-in of the new week generated last week's card — **superseded 2026-08-18**: a weekly sweep now also generates it, so a user who goes quiet for a week still receives it. Card persists the whole week (no dismiss).
- **Averages computed server-side** and stored on `InsightItem.contextJson`: `{ avgIntensity, avgValence, weekStart, weekEnd, entryCount }` (plus `daysWithEntries` from 2026-08-18 — additive) (no migration — existing Json column; encoder passes these through for weekly rows only, heavy fields stay server-side). `avgIntensity` (1–5 magnitude) also feeds a **non-numeric register cue** in `buildWeeklyPrompt` (psychologist-authored: "held lightly" / "a current running through it" / "full weight").
- **Climate orb** (designer-specced, `.claude/design/weekly-reflection-card-spec.md`): reuses the Today `MoodOrb` — **hue from `avgValence`** (slot→`moodIdx` via `MOOD_WORD_COLOR_IDX`, null→neutral-2), **presence from `avgIntensity`** (opacity 0.62→1.0 + scale 0.92→1.0, settled once, `glowing=false`). No sage on this surface (orb families are a separate color system, so the 0.34 cap doesn't apply); no numbers/scores. Eyebrow `journey.weekly.eyebrow` is a static phrase per language ("the week, gathered"), deliberately **date-range-free** (emotional-over-data).
- Client: `useWeeklyReflection(language)` → `GET /insights/current?cadence=weekly`, locale-keyed `weeklyReflectionCache`; surfaced via the Journey VM; `journey-surface-gating` treats a present weekly card as content.
- **Completed-week boundary is local-civil, tz-correct (fixed 2026-07-01).** `completedLocalWeek` originally took `mondayIndex` from `localStartOfDay(now).getUTCDay()` — but `localStartOfDay` returns the *true instant* of local midnight, so `getUTCDay()` gave the UTC weekday, off-by-one for every +UTC-offset user (all EU/ES/CA), shifting the week a day late and dropping the real Monday's entries. Now computes the week in the user's **local civil calendar** (new `localCivilDate(ref,lat,lng)` helper in `compute-current-insights`; boundary instants via `localStartOfDay(localNoon(civilMonday))`, DST-safe; `windowKey`/`weekStart`/`weekEnd` zero-padded from civil Y/M/D, never `toISOString()` on an instant). Same tz-boundary family as the [[Insights & Tiers#Mindset of the Day + de-jargon (2026-06-30)|time-of-day UTC bug]]. Found via live seeding (entryCount 4→5 once the Monday entry was correctly included).
- **Premium-gated (2026-07-01).** The weekly card is the **first true premium feature**. This forced introducing the app's first per-user entitlement bit: `User.isPremium Boolean @default(false)` (migration `20260701064609_add_user_is_premium`; applies via the existing `prisma migrate deploy` on boot). Surfaced on `Models.User` → flows through `GET /me` + Google sign-in → read client-side via `useAuth().user.isPremium`. **No paywall / IAP / trial** — deliberately minimal (monetization proper is [[Not in v1|v1.5]]); flip manually in DB for now (`UPDATE "User" SET "isPremium"=true WHERE email=…`). Free users see **nothing** (no card, no teaser — honors "never make the user feel inadequate"). Gated at **three layers**: generation (`dispatchWeeklyIfDue` returns early if `!isPremium` → zero OpenAI cost for free accounts), fetch (`get-current-insight` returns null for weekly when `!isPremium`), and client (`useWeeklyReflection` enabled only when premium). **Fetch guard closes on the *result* cadence, not just the query param** (fixed 2026-07-01, found in on-device testing): the unfiltered `/insights/current` (no `cadence`) returns the most-recent row of any cadence, so it also checks `row.cadence === 'weekly' && !isPremium → null` after fetch — otherwise a free user could receive a weekly row via the default path. Verified live (minted token → endpoint) across both premium states. Note: at the time, the pre-existing astro `ResolverTier` (env global) and `mindsetTier` (birth-data completeness) were **not yet** per-user premium — `isPremium` was a separate, new axis. **Superseded 2026-07-05** — `ResolverTier` is now unified on `isPremium` (see [[Insights & Tiers#Entitlement unified on isPremium + Tides+ billing (2026-07-05)|below]]).

## Entitlement unified on isPremium + Tides+ billing (2026-07-05)
The Tides+ / RevenueCat monetization build (branch `claude/tides-plus-revenuecat`) made `User.isPremium` the **single entitlement source of truth** and wired real billing. Decisions locked with Tiago (recorded in `docs/post-launch/tides-plus-build-plan.md` *(removed 2026-10-07, in git history)*):
- **Gate unify (Phase 0b).** `resolveResolverTier(isPremium)` in `compute-current-insights.use-case.ts` now returns `'full'` when premium else `'free'` — per-user, immediate. The old global env flag `FREE_TIER_ASTRO_GATE_ENABLED` (which was to be flipped `true` at launch to turn the free floor ON for everyone) is **retired**; `isPremium` threaded from the user select drives tier. So free (non-premium) users deterministically get `'free'` degradation (4 collective families clamped to `minimal`, natal families suppressed — the [[Insights & Tiers#Tier ladder|dignity-anchor trap]] still clamps inner-planet to `minimal`, not `half`); trial + paying users get `'full'`. Audited by [[QA Crew|qa-astro]].
- **Billing webhook (Phase 2).** New server module `apps/server/src/modules/billing/` → `POST /api/webhooks/revenuecat`, **outside `authMiddleware`**, verifies a shared `Authorization` secret (`REVENUECAT_WEBHOOK_AUTH`, constant-time compare, fails closed). Maps RevenueCat `app_user_id` → the Tides user and flips `isPremium` **idempotently** (`SubscriptionAudit` ledger keyed by unique `eventId`; additive migration `20260705120000_add_subscription_audit`). Entitlement mapping: `INITIAL_PURCHASE`/`RENEWAL`/`PRODUCT_CHANGE`/`UNCANCELLATION` (incl. `period_type:"trial"`) → premium; `EXPIRATION` → free (the **only** downgrade signal); `CANCELLATION`/`BILLING_ISSUE` → recorded, no flip. This replaces the old "flip manually in DB" note above.
- **Pricing.** Two subscriptions — `tides_plus_monthly` (€6.99) + `tides_plus_yearly` (€49), one entitlement `tides_plus`, **15-day free trial** (a store-level intro offer, per-user; trial-expiry → `EXPIRATION` → free). Lifetime + one-time "Tú" **deferred**.
- **Webhook hardening (Phase 6 QA fixes, 2026-07-06).** Three integrity gaps closed after the [[Tides+ Monetization|QA sweep]]: (1) **TRANSFER events** (previously schema-rejected → 400 + RC retry storm + a cross-account entitlement leak where a recreated account's restore never flipped server premium and the old account kept it): schema now accepts nullable `app_user_id` + `transferred_from`/`transferred_to` arrays; from-side flips free before to-side flips premium, per-side idempotent audit rows (`{eventId}:{from|to}:{userId}`), unknown ids log-and-continue. (2) **Out-of-order guard**: new nullable `SubscriptionAudit.eventAt` (migration `20260706090000`) persists `event_timestamp_ms`; entitlement flips apply only in event-time order **per user** (not per product — `isPremium` is a per-user boolean, and per-product would mis-downgrade a monthly→yearly upgrader); superseded events are still ledgered (`status: 'superseded'`); events without a timestamp fail open to old behavior. (3) **`get-current-insight` stale-row filter**: day-cache-class rows (`daily`+`canned`+no mood entry) must be same-civil-day AND carry `contextJson.resolverTier ===` the caller's current tier, else null — closes the compute-silent-day path that could serve a trial-era natal card to a now-free user (mood-entry AI rows exempt; legacy unstamped rows go silent). Also: glimpse evaluate now **records provisionally at evaluate time** (closes the scripted-polling hole; the honest client's later shown-record is a harmless extension), and the in-flight recompute key gained tier (`userId:locale:tier`). ⚠️ Deploy ordering: migration `20260706090000` must run on prod **before** the new webhook code.
- **Conversion mission** now a first-class directive in `CLAUDE.md`: heavy-weight conversion, weighed *alongside* (never above) a genuinely free, functional app — convert through **curiosity, not walls** (silent lock + occasional glimpse). Paywall design owned by [[Agent Roster & Routing|designer]] (`.claude/design/paywall-spec.md`). Mobile SDK + `usePremium()` reconciliation (server `/me` canonical, SDK `customerInfo` for instant post-purchase UX, no polling) is the mobile layer.

## Weekly Horoscope — premium, named astrology (2026-07-05, in progress)
The second premium feature (after the weekly reflection card). A **personalized weekly horoscope**: the engine pre-ranks the user's most significant transits for the coming 7 days into a controlled digest, and `gpt-4o-mini` renders it into reflective weekly prose. Surfaces as a **hero card reusing the existing weekly-reflection card pattern**; at premium it **suppresses the two natal-contact card families the horoscope synthesizes** (`transit-aspect-to-natal`, `lunar-event-on-natal`) to avoid over-information, while the collective/occupancy cards stay (weather beside the forecast). Decisions locked with Tiago (see `.claude/design/weekly-horoscope-digest-spec.md`, `weekly-horoscope-theme-tokens.md`).

- **Inverts the de-jargon integrity boundary — deliberately.** The Mindset/reflection surfaces hide astrology (the model *never sees* a planet). The horoscope is the opposite: it is an explicitly-astrological premium surface, so the model **does name the geometry**. The integrity boundary is therefore relocated, not dropped: the model receives a **pre-ranked digest + `themeToken` meanings** (never a raw chart → no invented aspects), and an **anti-hallucination validator** (`validate-horoscope-output.ts`, per-locale astrology lexicon) rejects/regenerates any output naming a planet/sign/aspect/house **not present in the digest**. Boundary = *render only what the engine computed*, enforced by validation, rather than by hiding.
- **Digest builder** = `buildWeeklyDigest(...)` in `packages/insights/src/weekly-horoscope/` — a **pure fn of `(natalChart, week, location, tier)`**, self-contained (computes candidates via [[Astrology Engine|get-weekly-transits]], lunation, eclipse-near-node, Mercury station). Ranking: band + tiebreak comparator, fast/slow/**stationing** gates, caps **soft 3 / hard 5 / never-pad**. `themeToken` computed from a `flavor(transit×aspectClass)-domain(natalTarget)` composition with a `shifting-shift` fallback.
- **Tier branching** (Tiago): **full** = houses + angles + life-domain language; **half** = natal planets by sign, **no houses/angles**, cusp-uncertain Moon softened; **minimal** = **collective only** (sun-season + lunation-by-sign + Mercury station), **no natal-transit claims**, not sold as "personalized."
- **Scalability** ([[Architecture MOC#Principles|non-negotiable]]): the digest is deterministic and non-sensitive, so it is **computed on the client** and POSTed; the server **validates the digest before spending an OpenAI call**, then generates + persists. Demand-spread dispatch (mirrors `dispatchWeeklyIfDue`), never a synchronized batch — **amended 2026-08-18**: a paced server sweep now pre-generates it so the card exists before the user opens the app; the client POST remains as the fallback. Server keeps a fallback compute path so old clients don't break.
- **Premium-gated** on the same `User.isPremium` bit as the weekly reflection (not the env `ResolverTier`). Free users keep the canned Eco baselines.
- **One-time AI natal story** (legacy compatibility, server landed 2026-07-05; retired from the current client 2026-09-15): the current Tú/Birth Chart surface neither requests, renders, nor caches this narrative. Its mobile hook/components and cache hydration/seed/reset lifecycle are gone; a one-time legacy-storage purge removes earlier `tides.cache.natalStory.v1.*` blobs. Profile saves no longer dispatch it eagerly. The premium-gated `GET /insights/natal-story` route, cadence, stored rows, validator, and additive wire fields remain intact so older installed clients can still request their expected shape; the GET generates lazily when such a client asks. Birth-data changes still invalidate existing rows so a legacy client cannot read prose from the old chart. Current clients always render the deterministic full-chart placement composition, now enriched with each body's reliable natal-house life domain and established glyphs; outer chart rulers deliberately omit their generational sign emphasis. That composition is local and uncached, so no insight-schema or active-cache version bump applies.
- **Cost:** ~$0.0014/premium user/mo for the horoscope; all four AI surfaces together ~$0.008–0.01/mo (~0.1% of a €6.99 sub), under the < €0.10/MAU guardrail. COGS token logging added on the OpenAI path.
- **Delivery/wire** (landed): `POST /insights/horoscope` accepts the client-computed digest, gates `isPremium`, **dedups per current local week before any spend**, cheaply validates the digest and **self-heals by recomputing server-side** (`buildWeeklyDigest` from the stored chart) on malformed input, then generates + persists as cadence **`'horoscope'`**. Fetch via `GET /insights/current?cadence=horoscope` (premium-guarded on both filtered + unfiltered-result paths). Wire contract is **additive only** — `'horoscope'` cadence, optional `EcoInsightContext` fields, new `safeHoroscopeContext` encode whitelist (geometry + title/body); no migration (cadence is a String column). Three-layer premium gate keeps OpenAI cost at zero for free users.
- **Client** (landed): the mobile app **computes the digest on-device** (`@tides/astro` chart + `@tides/insights buildWeeklyDigest`) and POSTs it (once per current local week, retry-on-fail) — realizing the client-compute scalability posture. The hero renders at the top of the Notice tab (`use-weekly-horoscope`, `weekly-horoscope-card`), and the two natal-contact card families are suppressed **only while a ready hero shows** (`suppressNatalContactCards`). Card chrome copy + the psychologist voice pass in progress.
- **Status (2026-07-05):** all pieces landed — engine (outer planets, weekly scan, stationing), digest builder, AI generation + anti-hallucination validator (Unicode-aware boundary), delivery/wire, client hero card, native ES/CA/PT-BR card copy + validator lexicon, deepened Gestalt/somatic prose voice, and the one-time natal story (server + Tú client). **qa-astro + qa-linguistic swept (0 critical); fixes applied** — the key one: the server derives tier authoritatively (`resolveAuthoritativeTier`) and recomputes any over-claiming client digest before spending on OpenAI (client-compute is an optimization, never trusted for tier). Premium gating uses the existing `User.isPremium` flag (real purchase flow is separate [[Not in v1|v1.5]] work).
- **Lifecycle review + fixes (2026-07-07, pre-verification).** A correctness sweep (three review agents) found the feature *built* but not *alive* — the domain QA (astro/linguistic) had passed while the delivery lifecycle had blockers. Fixed, all suites green (server 229 / astro 112 / insights 4016 / mobile 143, typecheck clean), **uncommitted, pending on-device verification**:
  - **🔴 Horoscope regenerated only once, ever.** The client re-POSTs a digest only when `GET /insights/current?cadence=horoscope` is empty, but that GET returned the most-recent horoscope row *regardless of week* → week 1's card shown forever. Fixed: the GET now constrains `cadence:'horoscope'` to the **current per-locale window key** (`` `${currentLocalWeek(now,lat,lng).windowKey}|${locale}` ``), returning null once the week rolls so the client re-dispatches. (Weekly *reflection* was immune because the server generates it proactively; the horoscope is client-dispatched.)
  - **🟠 Content frozen to the first locale.** Both dispatchers deduped on `(userId, cadence, weeklyWindowKey)` with **no locale**, and the unique constraint then blocked a second language's row — so the once-ever natal story was permanently in whatever language was active at birth-data save. Fixed **without a migration** by encoding locale into `weeklyWindowKey` for the two new cadences only: horoscope `` `${windowKey}|${locale}` ``, natal story `` `natal|${locale}` `` → **once per (user, locale)**; a user who reads in ES then EN gets one native story per language (~$0.0014 each). Daily/weekly untouched.
  - **🟠 Client dispatch state was process-global.** The module-level `postedWeeks` Set was keyed by week alone → account switch starved user B of a horoscope; language switch stuck the hero on `pending`. Fixed: keyed by `${user.id}|${language}|${weekKey}` (same cross-account family as [[[Outbox cross-account leak]]]).
  - **Lower-severity, all fixed:** horoscope no longer leaks into the Today daily-insight slot (unfiltered `/insights/current` now `notIn:['natal-story','horoscope']`); `weeklyHoroscopeCache` is hydrated + seeded at boot (was written but never read → pending flash every cold start); the weekly transit scanner uses a **half-open** window (`i < probeCount`, `instantMs < endMs`) so a boundary-perfecting transit lands in exactly one week, not two; ranking's tiebreak is a deterministic ordinal compare (was `localeCompare` — Hermes vs Node could diverge, breaking server self-heal); `enforceTier` uses the **min** of declared/authoritative so an under-claiming digest can't smuggle higher-tier fields; a transient POST failure now recovers via pull-to-refresh; `deriveHoroscopeSigil` falls through to lunation/sun-season instead of a blank sigil.
  - **Deferred (flagged, not fixed):** `getSignWindow`'s new outer-planet entries are dead/unreachable (`SAFETY_DAYS=200` too small) — latent trap, off this feature's path; a TOCTOU race can pay for a duplicate OpenAI completion (cost-only, rare); weekly reflection also sits in the unfiltered Today path (pre-existing, needs Tiago's call).
  - **Remaining before ship:** on-device verification (weekly regen across a week rollover, cold-boot hydration, language/account switch, pull-to-refresh recovery) then a billed EAS build.
- **Silent canned degradation on missing aspect naming (`038b9b4`, 2026-07-21).** The validator requires the headline aspect to be *named* (square → "cuadratura"), but `gpt-4o-mini` under the felt-meaning voice often omits the word — and the retry's `strictCorrection` treated every violation as hallucination ("name less"), the opposite fix, so all 3 attempts failed and full-tier premium users got `buildCannedHoroscopeFallback`'s collective "quiet week" text **stored as `source:"ai"`** (invisible in telemetry; reproduced live on prod: a full-tier row with 3 tight peaking Mars transits in its digest but the canned body). Fixed: violations are **classified** (`MISSING_HEADLINE_ASPECT` / `HALLUCINATED_GEOMETRY` / `NATAL_CLAIM_AT_MINIMAL`) and the retry correction is composed per kind — missing naming gets an astrologer-authored correction asking for the one aspect noun (per-locale, lexicon-safe, with a felt-register exemplar; minimal tier swaps in a no-possessive variant) woven inside the felt sentence, while hallucinations keep the strict correction; and `getHoroscope` now returns which source produced the final text so validation-exhausted fallbacks are stored `source:"canned"`. A follow-up high-effort review sweep (same PR, `ad8f290`/`b3347dc`) hardened the whole retry loop: `NATAL_CLAIM_AT_MINIMAL` gets its own astrologer-authored correction (possessive/natal framing, not geometry); the static Mars/square/midheaven exemplar — which could seed the very hallucinations it corrected (angles are impossible at half tier) — was replaced by a **digest-derived exemplar** built from the actual headline transit with lexicon-safe per-locale nouns and three aspect-class felt tails (friction/flow/meeting, tails unit-tested to contain zero lexicon terms); the dual-headline prompt contradiction (headline lunation vs Movement 1 both crowned "headline") was reframed as anchor-event vs sustained-undercurrent with Movement 1's naming rule kept; and **canned weeks now self-heal** — the dispatch early-return no longer pins a canned row, regeneration replaces it in place on the next cold-start POST (spend bounded per cold start, ≤3 calls, no churn on repeat-canned). Horoscope/natal-story polls also no longer run the full daily compute pipeline (`get-current-insight` gates compute to daily/unfiltered cadences).
- **Angle names + "natal" retired from horoscope output (2026-07-21, Tiago).** "Imum Coeli" reached shipped prose; the full-tier permission to name angles is revoked. Angles now render **only as life-domain phrases** (ASC "how you meet the world" · MC "what you're building in the open" · DSC "where you meet another up close" · IC "the quiet root of you" — astrologer-vetted, with variants; same rule houses always had), fed directly into the digest lines so the model never sees the technical names; "your natal X" → "the X you were born with". The validator now rejects technical angle names at **all tiers** (new `ANGLE_NAME_PRINTED` violation kind with its own correction; EN bare `rising` scoped to `rising sign` to spare ordinary prose). Aspect words stay mandatory for the headline (rule above untouched); planets and signs stay. Retry-exemplar ES/CA/PT-BR phrases native-vetted by the translator agents. Tier ladder unchanged semantically — full still gets angle contacts, just spoken in life-domain register; the Tú natal story keeps "Ascendant/Rising" (out of scope per Tiago). See [[Insight Voice & Multilingual Pipeline]].

## Week density + scheduled weekly generation (2026-08-18)

Raised from real usage: the weekly reflection read as though it were summarising only the
days that were written, and both weekly surfaces felt like they waited on the user. Both
symptoms were real; both causes were one layer off from where they looked.

**The weekly window was never the bug.** `completedLocalWeek` already produced a correct
local Monday–Sunday window with no `take` on the query. What was wrong is that
`buildWeeklyPrompt` *threw the window away*: `isoStart`/`isoEnd` were derived from the
**entries**, so a Tue+Thu week reached the model as `Week: 2026-08-11 → 2026-08-13` and was
then told to reflect on "these seven days". `entryCount`/`weekStart`/`weekEnd` were already
computed and stored in `contextJson` — they were simply never threaded into the prompt.
Fixed: the prompt now carries the true Monday–Sunday span plus `Days the user wrote: N of 7`.

- **Quiet days are named, always** (Tiago). A psychologist-authored *"The shape of the week"*
  block sits after the register cue and **before** the entries list — placement is
  load-bearing, since an instruction after seven blocks of the user's own words gets diluted
  in a 4o-mini-class model. It bans stating the density back as a figure, caps the quiet at
  **exactly one** sentence that is never the opening or closing one and never the paragraph's
  subject, forbids explaining *why* the days were quiet, and forbids every consistency /
  habit / streak / "come back" framing in all four languages. Quiet days are the week's
  weather, never an absence of effort. This is the [[Not in v1|Never list]] holding at the
  prompt layer rather than at review time.
- **Minimum raised to 2 entries.** A single-entry week now goes silent. Note the spec's
  `beforeEach` had encoded "one entry is enough" as an ambient default across ~10 tests.
- **`daysWithEntries` counts distinct *local civil* days**, via `localCivilDayKey` — not the
  UTC `isoDate` helper. Mutation-tested: the UTC helper fails Madrid and New York in
  *opposite* directions (Madrid overcounts, New York undercounts). It is not redundant with
  `rows.length`, because `MoodEntry.localDayKey` is nullable and Postgres treats NULLs as
  distinct in `@@unique([userId, localDayKey])`.

**Both weekly surfaces are now pre-generated** by `services/weekly-sweep/weekly-sweep.ts` —
an in-process 15-minute `setInterval` (the `session-sweep` idiom), locked by a single
`OneOffRun` row (`weekly-sweep-lock`) using `startedAt` as a CAS heartbeat, refreshed after
each dispatch so a long tick can't be stolen mid-run. Keyset-paged (200), batched existence
check, then **sequential** dispatch paced 250 ms apart, capped at 20 per tick.

- **This reverses the documented "demand-spread, never cron" stance — for two cadences only.**
  The justification, recorded so it isn't read as drift: *demand-spread only works when demand
  arrives*, and this surface exists precisely for people who didn't. `daily`, `natal-story`
  and `pattern` stay demand-spread.
- **Deliberately not routed through `services/dispatch-queue`** — its `MAX_PENDING = 100`
  drops silently, so a bulk enqueue would put most of the sweep on the floor. Sequential
  pacing also keeps it out of the 5 concurrency slots the live check-in path uses.
- **Scalability:** ≤2 AI calls per premium user per week, spread three ways (local Mondays
  differ by timezone, 15-min ticks, 20/tick cap) — peak is bounded by the cap, *independent
  of user count*. ~1,920 dispatches/day capacity vs ~286/day needed at 1,000 premium users.
  Saturation degrades to "generates a few hours later", never to failure. Known triggers to
  watch: every location-less user rolls over at the same UTC Monday (self-throttling via the
  cap), and a quiet tick still full-scans the table (~209 ms of `Intl.DateTimeFormat` work per
  1,000 users — a memoised formatter in `insight-date-math.ts` erases it if the event-loop-lag
  sampler ever notices).
- **A fixed-UTC tick does *not* drift users into the wrong week.** For a user west of UTC at
  Sunday local / Monday UTC, `currentLocalWeek` returns the week they are *currently in*; the
  existence check skips them, and their own local Monday rolls the key over. Verified and
  pinned by a test so it stays true.
- **A `canned` row counts as present** for the sweep (unlike `DispatchHoroscopeUseCase`, which
  upgrades canned → ai). Otherwise a user whose provider call keeps failing is re-dispatched
  every 15 minutes forever. The client path still performs the upgrade on launch.

**Supporting fixes.** `dispatch-horoscope` gained a first-class `postedDigest === undefined`
path (previously every scheduled run would have logged a `warn` about an invalid digest,
burying the real signal). Its server-side rebuild now passes `authoritativeTier` — recorded
honestly as a **no-op** collapsing a clamp duplicated between `resolveAuthoritativeTier` and
`buildWeeklyDigest`'s private `resolveEffectiveTier`, **not** a fix: I had claimed it was a
live bug and [[Agent Roster & Routing|tides-astrologer]] refuted it. Mobile: `retry()` in
`use-weekly-horoscope` now clears the current week from the module-scope `postedWeeks` Set,
so pull-to-refresh can genuinely re-dispatch — the stuck-`pending` state arose only when a
POST *resolved* `null` (a throw already self-healed) and surfaced on the *next* mount.

**Open, not actioned.** `validate-horoscope-digest` accepts a `tier:'minimal'` digest carrying
`lunation.hitsNatal` for a planet, and a half-tier contact on a cusp-uncertain body — both
contradict digest-spec §7, which the *builder* honours and the *validator* doesn't. Live on
the client-posted path. Needs Tiago's call.

## Mindset of the Day + de-jargon (2026-06-30)
A mood-only check-in (no written reflection) used to return early and show **nothing**. Now, when AI is enabled and the reflection is empty, the server composes a short reflective **"mindset of the day"** from mood + moon + weather + time-of-day and writes it as a daily `InsightItem` (marked `contextJson.kind:'mindset'`, mutually exclusive with the written-reflection insight per entry). No moderation runs (no user text). Ships **server-only** — the installed client's insight poller already fetches empty-reflection entries, so no EAS build. **Eco is untouched** (its named-placement register is locked — [[Insight Voice & Multilingual Pipeline]]).

**The theme-token layer is the astrological integrity boundary.** The model **never sees astrology**. The engine maps each placement → a plain, **per-locale** token (e.g. moon-sign → `"home, roots, what makes you feel held"`); the model writes prose only from tokens + mood + weather + time. This *structurally* prevents prediction, determinism, and horoscope-cliché — it can't name a cause it can't see. The dictionary lives in `packages/insights/src/theme-tokens/` (`moonSignThemes` / `houseAreaThemes` / `phaseTones` / `seasonTones`, each a `Record<Lang,string>` authored **natively per language**, not machine-translated) + a pure `buildMindsetTokens(...)` selector. Selection: mood is always the subject; **aspects excluded** from the LLM path (they stay canned on Eco/Notice — the overload guard); season tone off by default. Degradation floor = mood + time + phaseTone + moonTheme (needs only a `Date`).

**Lens = blend, for Full tier (revised 2026-06-30 after on-device test).** Originally one lens (house wins for Full, else moon-sign). On-device that read as "the chart didn't show" — a Full user saw only the house theme and missed the moon's sign. Now **Full tier blends BOTH**: the moon-**sign** theme (`signTheme`, the felt quality of the day) *and* the **house** theme (`lifeArea`, where it lands) woven into one observation by the prompt; non-Full stays sign-only. The model still never names the sign/house — the de-jargon holds. (The `MindsetPromptInput` carries `lifeArea` + `signTheme`/`signTexture` as separate channels; `phaseTone` is still a modifier.)

**Mindset house depth is premium-gated (leak fixed 2026-07-12).** A qa-astro pre-merge audit found `mindsetTierFor` resolved `'full'` from birth-data presence alone — so a *free* user with birth time+place received transiting-Moon-over-natal-house `lifeArea` copy (premium house depth on a non-paying account; the Eco selector pipeline was airtight, this post-entry path had never migrated onto the `isPremium` axis). Fix: `mindsetTierFor(user, isPremium)` requires premium entitlement for `'full'` (non-premium clamps to `'half'` → `moonNatalHouse` never computed, `lead ≠ 'house'`), mirroring `effectiveCopyTier`'s free→clamp discipline; premium behavior byte-identical; `contextJson` shape untouched. Pinned by an `assemble-mindset-tokens.spec.ts` premium-gate block (both entitlement states, real house-cusp fixture).

**Time-of-day is location-local, not server-UTC (fixed 2026-06-30).** `getTimeOfDay(capturedAt)` read the server's UTC clock → "morning" framing on an afternoon check-in. Fix: capture Open-Meteo's `utc_offset_seconds` (it's already called with `&timezone=auto`) at check-in and pass the true local time-of-day into the mindset dispatch. Server-only, no migration.

**The mindset card is tappable → sky-context modal (2026-06-30).** Short mindsets (≤4 lines) never overflowed, so the insight card was inert on tap. Now any insight card is tappable when it **overflows OR has sky context** (`showMoon || showWeather`); the `ReflectionModal` leads with the *named* sky (e.g. "luna en Capricornio · despejado 32°") then the de-jargoned prose — so the tap reveals the chart the prose deliberately hides. Press-scale (0.97/120ms) + Light haptic added (the card previously fired neither). Designer-specced; applies to all insight cards.

The **same dictionary de-jargons the existing written-reflection insight**: `build-prompt.ts` dropped the `Mars in Gemini (14.2°)` / illumination-% lines for a plain theme line, and the system message gained the hard no-astro rule + the offer-not-interrogate ending rule (a line may end on a gentle wondering only if the reader can notice it's so and put the phone down — never assign introspection). Applied to **daily + weekly**. Authoring chain: [[Agent Roster & Routing|tides-astrologer]] authors correspondences → native translators (es/ca/pt-br) → [[Agent Roster & Routing|tides-psychologist]] voice-gate.

**The undercurrent gets one explicit sentence (2026-08-01, Tiago).** Live use showed the daily reflection *dropping* the theme tokens entirely: a Moon-in-Pisces-over-natal-4th day (lifeArea "home and the ground beneath things") produced prose that echoed only the user's written words — the "let the quiet undercurrent sit lightly under the words" instruction read as optional to the model, so the app's strongest resonance moment went unspoken. Fix (`bfaea7f`, prompt-only, no wire change): the system message gains a "quiet undercurrent" block — when the undercurrent line is present, the body must give it **one sentence of its own** naming a pull toward the life area ("something today may be pulling at what home and family hold for you"), tinted by the sign quality, softener mandatory, source still never named; absent line → no sentence, never invented. The daily closing instruction now says "give it one gentle sentence that names its pull without naming its source." The no-astro integrity boundary is untouched — the model still never sees a sign, planet, or house. Weekly prompt unchanged.

## Cache
Bump `INSIGHT_CONTEXT_SCHEMA_VERSION` to flush stale server insight cache after `packages/insights` changes (and **redeploy the server** — see [[Backend Deploy]]). Now at **9** (bumped 2026-06-30 with the Mindset of the Day / de-jargon work). A locale-leak bug here was closed by the catalog-completeness gate (see [[Translation Pipeline]]).

**The day-cache identity must include entitlement tier (wrong-tier leak, fixed 2026-07-05).** The `cacheIsFresh` predicate in `compute-current-insights.use-case.ts` keyed only on `schemaVersion + signSig`. `signSig` (personal-planet signs) is stable within a civil day, so a same-day `isPremium` flip left the cache "fresh" and served the *previous* tier's rows: a trial-expiry **downgrade** leaked premium natal/house content to a now-free user for the rest of the day, and a mid-day **upgrade** withheld the depth the user just paid for. Fix ([[Insights & Tiers#Entitlement unified on isPremium + Tides+ billing (2026-07-05)|gate-unify build]], found by [[QA Crew|qa-astro]]): persist `resolverTier` into `contextJson` (additive Json, **never projected to a client** — `encodeInsight`/`safeEcoContext` allowlist excludes it) and add `resolverTier === current tier` to the freshness predicate. Any entitlement-change path (webhook / `EXPIRATION` / manual flip) now self-heals **same civil day** via the existing `recompute` (whose `deleteMany` stays scoped to today's canned daily rows, so [[Screens|Journey]] history is untouched). The `/insights/current` direct-read (`get-current-insight`) now runs compute **before** the read so it can't serve a stale wrong-tier row either (weekly skipped — already premium-gated). **No schema bump** — pre-fix rows lack `resolverTier` so `undefined === tier` is false → they lazily restamp on first read (a scoped flush, not a global one). Same wrong-value-cached family as the [[Insights & Tiers#Weekly reflection on Journey (2026-06-30)|weekly fetch-guard-on-result-cadence]] fix.

**The glimpse renders full-tier for free users without touching this cache (2026-07-05).** The [[Tides+ Monetization|Tides+ glimpse]] shows a free user premium content occasionally — but `computeTransient(userId, locale, 'full')` reuses the extracted `gatherActive()` selection pipeline and **never** calls `deleteMany`/`createManyAndReturn`/`findActiveSince`. It synthesizes in-memory `glimpse:`-prefixed rows through `encodeInsight` (`safeEcoContext` strips `resolverTier`/`signSig`), so the tier-keyed day-cache is never written at `'full'` for a free user — their next normal fetch still resolves `'free'`. This is the guardrail that keeps the wrong-tier leak closed *and* lets the glimpse exist. Proven by `computeTransient` cache-leak tests. **Since 2026-07-06 the glimpse does write one thing back**: shown reveals seed the same 14-day per-copy-variant cooldown via `GlimpseEvent.shownItemsJson` (astrologer ruling — a post-upgrade repeat of a just-glimpsed sentence is the app forgetting it spoke). `gatherActive` unions the `(eventKey, templateId, phase)` tuples into `recentSurfaces`; the phase in the key means a fresh variant of the same event still surfaces; free-tier starvation is impossible (natal families never appear in free; free collectives are cooldown-exempt). Glimpse items are still **never** persisted into the `Insight` table.

## Planned next
**Venus–Jupiter conjunction** (transit-to-transit) is the planned next insight feature.

Related: [[Astrology Layer]] · [[Astrology Engine]] · [[QA Crew]]
Source: `packages/insights`, `.claude/agents/qa-astro.md`, project memory (occupancy cooldown + Jupiter)

## The encode whitelist silently disabled THE SKY row's scoring (found and fixed 2026-09-05)

`safeEcoContext` (`apps/server/src/modules/insights/use-cases/_encode-insight-context.ts`) is an
**allow-list**: any `contextJson` key not named in it is dropped on the way to the client. Four keys
that the Echoes SKY row's priority function reads were never in it — `separation`, `isEclipse`,
`exactInDays`, `tier` — and both selectors
(`transit-aspect-to-natal.ts`, `lunar-event-on-natal.ts`) had been *writing* all four into the stored
JSON all along. The gap was purely at read time.

**What it cost.** THE SKY row shows exactly one contact per day, chosen by that score. With the four
fields gone: every lunar event scored 8 (the eclipse rung, 9, was unreachable), transits never got
the `+2` for peaking within 1.5 days, the half-tier penalty never applied, and `separationOf` always
returned `+Infinity` — so the orb tie-break was a **permanent no-op that fell through to array
order**. On any day two contacts competed, the row could name the less significant one.

**Why it survived.** The specs covering that scoring were written against hand-made fixtures with the
fields present — shapes the server has never produced. A green suite proved the *function*, never the
*pipeline*. The fix adds a round-trip spec: build a row the way a selector emits it, encode it, then
assert the client's ranking — including the failing case (two equal-priority aspects, wider orb first
in the array).

**The rule this leaves behind:** *an allow-list is a silent subtractive contract.* Adding a field to
a producer does nothing until the whitelist names it, and nothing fails loudly when it doesn't — the
consumer just reads `undefined` and degrades. **When a client starts reading a new `contextJson`
field, check `safeEcoContext`/`safeHoroscopeContext` in the same change.**

**Notes on the fix.** Additive, so no shipped client is affected, and **no `INSIGHT_CONTEXT_SCHEMA_VERSION`
bump**: `encodeInsight` runs per request off the stored raw JSON — there is no encoded cache — so it
took effect on the next request with zero recompute. Bumping would have re-run a full chart and
transit pass for every active user to reproduce a value already correct in storage. `tier` was
narrowed to its closed `@tides/astro` union, which is safe on evidence rather than assertion: every
producer already returns `Tier`, the eco encoder had never emitted the key at all, and pattern rows
use a **different** key (`requiredTier`: `core | premium | astro`) that is never whitelisted.

**Closed the same day (2026-09-06).** The round-trip spec originally mirrored the whitelist by hand,
because `apps/mobile` must not depend on `apps/server` — which was the same drift class as the bug it
guarded. `encodeEcoInsightContext` now lives in **`packages/models`**, which both sides already
depend on, along with the five pure field helpers and three const unions it needs;
`safeEcoContext` is a one-line delegate and the spec imports the real function. **There is no mirror
left to drift.**

Only the **Eco** cadence moved. `safeHoroscopeContext`, `safeWeeklyContext`,
`safeMoonRecurrenceContext` and `safeNatalStoryContext` stay server-side — no client-side test builds
those fixtures, so moving them would touch more of a wire-sensitive file without reducing any risk.
`packages/models` gained no dependency on Prisma or anything server-only.

**The contract test has failed on purpose**, which is what makes it a contract test: removing the
`isEclipse` spread turned it red, reproducing the original defect exactly — an eclipse on the natal
Sun losing to a Venus aspect — and restoring it went green. Behaviour preservation was proven rather
than asserted: `_encode-insight.spec.ts`, the byte-identical-output suite, was untouched by the
refactor and stayed green.

## The planets plate — selecting three contacts, not one (2026-09-09)

Tiago's instruction pulled astrology out of Eco's almanac plate into a plate of its own (see
[[Design Specs Index]]), which changed a one-winner problem into a ranked-list problem: THE SKY row
showed exactly **one** contact, the plate shows up to **three**. `tides-astrologer` was made a merge
gate on the rule. Verdict: `.claude/design/sky-plate-selection-verdict-2026-09-09.md`. Approved with
four corrections, one blocking.

**The blocking one — natal-Moon lunations were nearly deleted from the app.** The spec excluded them
from the plate on the reasoning that the moon hero already names them. That premise was **dead code**:
`select-moon-caption.ts` and its `lunationOnNatal` branch no longer exist, and `use-moon-hero.ts`
computes `caption = moonFinding ?? cycleBody` — a Journey *memory* line or a sign-free cycle line.
Nothing on Eco named a lunation on the natal Moon. The exclusion would have removed the family's
**tightest-orbed (1° vs 3°) and rarest** member, with ~24 already-authored strings, from the product
entirely. Two four-locale `captionLine` cells were missing and are now authored — without them
`reusedCatalogLine` falls through and blows `SKY_LINE_MAX_LINES = 4`.

**The comparator could not be reused.** `isBetter` was written to pick a winner and does not survive
being read as an ordered list of three. Five defects, all invisible while it chose one:
`separationOf` compares raw degrees across bodies moving 0.5°/day and 13°/day; `+Infinity` for
non-aspect families makes *aspects first, everything else after* permanent; the transiting Moon at a
1° orb **always** takes the peak lift and would lead the plate with a contact lasting under four
hours, over a Sun–Midheaven exact tomorrow; the passage lift reads `windowPhase` (a decan) rather
than the ingress instant, so Mars holds a row 20 days while Mercury's real ingress never shows; and a
`Date.now()` tie-break reshuffles the plate mid-day. Replaced by a score ladder plus
`listPriority → timeToExact → separation → index`, **floored to the local civil day**. A stability
test renders the same insights at 07:00 and 22:00 and asserts identical order.

**Mercury stations lift 5 → 8 and pin.** At 5 they sat below the aspect family's *floor* of 6, so any
three aspects displaced a ±2-day station. `stationing-rx`/`stationing-direct` always hold a row;
`mid-rx` (5) and both shadow arcs (4) compete on score — pinning a 45-day arc would be the rotation
starvation the planet rules exist to prevent. Pins are partitioned so they can never take more than
two of three rows.

**Two eyebrows were rejected on correctness, not taste.** `RETROGRADE` is **factually false** during
`pre-shadow`/`post-shadow`, when Mercury is direct, and carries the catastrophic register the charter
forbids → *a turning / un giro / un gir / uma virada*. `NEW MOON`/`FULL MOON` name the **instance
rather than the kind** and duplicate the value's own word two lines below → *a meeting / un encuentro
/ una trobada / um encontro*, already the catalog's own verb in all four locales.

**Resolved 2026-09-15 — the cooldown was what broke the plate.** Live reproduction confirmed that
`gatherRecentInsightSurfaces` seeded suppression from every persisted candidate, including rows the
plate never rendered. `selectActiveInsights` now exempts all six live-sky families and schema 14
invalidates stale day-cache rows once. Weekly-horoscope ranking and prompt builders do not depend on
that cooldown. No recurring job or broader orb was added.

> [!important] Answered 2026-09-09 — and it is worse than "incoherent absence", plus there is a second defect
> Tiago saw the shipped plate on device carrying **two rows** and asked why a full natal chart yields
> *"only Mercury in Virgo."* Offered a cap of 3 / 5–6 / uncapped he chose 5–6 — and the investigation
> that followed found **the cap was never the binding constraint.** `SKY_PLATE_MAX_ROWS` could go to
> 6 today and the screen would not change. Full verdict, with a falsification procedure to run against
> live data *before* implementing: `.claude/design/coherence-pass-2026-09-09/planets-block-ladder-2026-09-09.md`.
>
> **The cooldown's cost, quantified.** Served fraction is `2/D` — an aspect is named on the day it
> enters orb and the day it flips phase, and silenced for the rest. That is **17%** of a Mars
> contact's life and **33%** of a Sun's. The sharpest case: Mercury retrograde's eventKey is
> `mercury-retrograde-${station}@${cycleKey}`, one tuple per phase, so **the most anticipated item in
> the entire free catalog is visible on five days of a ~45-day arc** — and the `stationing-rx` pin
> added by the prior verdict is pinning a row that exists on one of those five.
>
> **🔴 Still open — six of thirty transit→natal pairs have no
> registered template** — `venus-asc`, `venus-mc`, `mercury-asc`, `mercury-mc`, `moon-mc`,
> `venus-mercury`. The engine emits them; the selector drops them with a `catalog gap:` log. Four of
> the six are **Mercury and Venus to the angles**, so a Full chart today lets the Sun and Mars reach
> the Ascendant and Midheaven and forbids Mercury and Venus from doing so. The angles are the reason
> birth time is collected at all. The astrology audit found no honest reusable pair: closing this
> requires 108 new strings (6 pairs × 3 aspect families × 2 phases × EN/ES/PT-BR), with astrology,
> psychology, and native-language review before registration.
>
> **The arithmetic predicts the screenshot**, which is why the diagnosis is credible: ~3.0 aspects/day
> geometrically at 3°/1° orbs, −0.69 for the catalog gaps, × the cooldown's ~0.3 served fraction ≈
> **0.85 aspects/day + one passage = 1–2 rows.** `MAX_ROWS_PER_TRANSIT_PLANET`, the tier whitelist and
> server-side truncation were each ruled out with reasons; `freshestPassage` is a minor contributor.
>
> **Tiago's decision: the runtime fix shipped to every user on 2026-09-15; missing-pair content remains.**
> The plate now has a three-row head and may grow to six. Each non-Moon transiting planet is capped at
> three rows; the transiting Moon is capped at one. Tapping a card opens the unchanged server-authored
> title/body in the shared popup. Tracked in the root `TODO.md` at HIGH until the six content pairs
> are approved. Two rulings worth carrying: the tail
> (slots 4–6) admits only rows **datable within ~2 weeks**, so a standing occupancy can never pad the
> block; and the **transiting Moon is admitted to the tail, capped at one row** — it is the least
> "true all month" thing on the plate (four hours) and therefore the most falsifiable, so excluding it
> would make the block less honest, not calmer. Nine never-promote classes are enumerated, including
> the two that will be proposed as easy fills and must be refused: **widening the orbs** (5° on the
> Sun is ten days, which is the exact failure being fixed) and **minor aspects** (no quincunx prose
> exists in any language).
>
> **The durable lesson: a served fraction is not a selection rule, and a cap is not a supply.** Every
> round of work on this plate until now tuned the *selector* — priorities, pins, comparators, a
> row cap — while the thing actually deciding what a user sees was a suppression rule two layers
> upstream, seeded from rows nothing ever rendered. Measure the pool before ranking it.

**Also left unreferenced:** `selectSkyContact` and its `moon-in-sign` floor are now used only by their
own specs. THE SKY row is *retired, not deleted* (the registry's own rule), so the selector was kept
rather than removed as a drive-by — re-wire or retire it deliberately at PR 5b, and see
[[Known Issues & Fixes]] on why "dead" code here is sometimes code that should come back.

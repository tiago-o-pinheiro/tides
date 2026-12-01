---
tags: [product, decision, engagement]
---

# Engagement Mission

**Return-motivation is the first priority** (Tiago, 2026-07-22 — now in `CLAUDE.md`). After real usage, the honest finding was that nothing pulled users back — day-2/7/30 return is exactly what [[v1 Scope|v1]] exists to validate, so this outranks new depth, polish, and (for now) [[Tides+ Monetization|conversion]] work. Weighed *with*, never above, the [[Philosophy — Three Pillars|Three Pillars]].

## Why nothing pulled (2026-07-22 audit)
Two compounding causes:
1. **Built machinery was dark** — paywall flag off silently disabled every invite/veiled-preview surface; the glimpse system never ran; the shipped 20:00 daily reminder was disabled by the onboarding opt-in ([[Notifications]]).
2. **Structural dead zones** — Today without a check-in is yesterday's screen; Eco copy static 2–3 days; days 1–7 anniversary-silent; [[Pattern Detection (v1.5)|pattern engine]] binary-dark for ~60 days with one static warming line.

## The sanctioned stack (evidence-based, non-coercive)
1. **Predictable daily reveal** — Today offers something new every day (curiosity gap; anticipated *certain* reveal, never variable reward).
2. **Self-resurfacing** — anniversaries + sky-echoes of the user's own past (best-evidenced calm mechanism: reminiscence RCTs, Timehop/Day One precedent).
3. **Ritual anchoring** — an invited, user-chosen wind-down cue (the only mechanism with a non-gamified retention RCT).
4. **Visible stored value** — the archive is felt, not just stored ("record of presence" ≠ streak).
5. **Ambient co-presence** — anonymous, non-rankable "others under this sky" (co-presence ≠ social; sharing stays on the [[Not in v1|Never list]]).

**Archive continuity (2026-09-28):** anniversary and sky-echo resurfacing keep the source
entry in its ordinary chronological Journey row. The former single-representation rule
hid a saved day when it became a memory, undermining both self-resurfacing and visible
stored value. The carousel still chooses anniversary before echo; this precedence never
filters the archive. This preserves the stable history promised by [[v1 Scope]] and the
trust required by [[Philosophy — Three Pillars]]. Source:
`.claude/design/sky-echo-surface-spec.md` §3.

## The line never crossed
No variable/intermittent reward, no streaks or breakable counters in any costume, no meters, no guilt or urgency, no comparative social, no Barnum fake personalization. If a mechanic's pull comes from uncertainty of reward or fear of loss → rejected regardless of efficacy. See [[Core Principles]].

## Build order
Phases 0–5 in `.claude/design/engagement-roadmap.md` (canonical): baseline retention cohorts → evening ritual + dark-flag flips → Daily Sky Note → The Gathering → Sky-Echo Resurfacing → Under the Same Sky (needs Tiago's go). Free-tier mechanics stay zero-AI-cost per the rule in [[Tides+ Monetization]]. Measured server-side from existing entry timestamps — no client analytics.

**Status (2026-07-22):** P0–P3 code-complete on PR #65 (`claude/engagement-phase0`). P3 = The Gathering: the Eco patterns block's cold-start warming line became a living record of presence (monotonic facts as prose words, two date-rotated lanes; specs `gathering-{spec,copy}.md`). QA'd; the monotonic-source fix (persisted high-water record — the journey cache truncates and cannot carry the guarantee) landed in the same branch. P4 next; P5 gated on Tiago.

## Consistency sweep, Wave C — the mechanisms made *felt* (2026-07-25, same branch)
A three-lens audit found the P1–P4 machinery built but perceptually muted, with three outright inversions. All corrected (rulings: `.claude/design/consistency-sweep-2026-07-25.md`; copy `d937eae`, per-language psychologist authoring):
- **The daily reveal is now perceivable** (mechanism 1): the sky note — the only daily-new element on Today — was the faintest text on screen (~3.8:1, below AA) fused to the static whisper line, and its fade fired on *every* tab arrival (a pending-key flip), reading as a loading state. Now `text.secondary` + `spacing[4]`, and a **once-per-local-day reveal** (persisted day marker; glyph illumination settle + note fade-up on first open; fully static every open after; reduce-motion instant). No-scroll budget re-verified to 200% scale.
- **The anticipation hook reaches the churn-risk cohort** (was inverted): the "tomorrow…" line was served *only* to users who had already checked in. Now `held || localHour ≥ 20`, monotonic within the day.
- **Stored value no longer switches itself off** (mechanism 4, was the sharpest inversion): the Gathering's "this place holds N evenings" was gated behind `coldStart` — it vanished at 60 entries/90 days, exactly when true. Ungated; Journey gained a standing presence line under its title (`journey.presence.line`, count ≥ 2, prose-word counts via a shared selector: exact→twenty, `around.30–100` ±4, bands at ≥105; `count.many` retired). Rail deepens one static step at ≥60 entries — material, not meter. First held-transition of the day gets one orb bloom (haptic only when not already save-vibrated).
- **The past returns wearing its own face** (mechanism 2): anniversary/echo pages now *lead* the carousel with their own entrance and a night eyebrow (that night's moon glyph + mood dot + date + sky line) — previously identical dress to the weekly AI prose and behind a swipe. The never-rendered in-timeline anniversary treatment (`JourneyAnniversaryCard`) was deleted per designer ruling (would double-surface the same night).
- **The ritual cue delivers the reveal** (mechanisms 1+3): the daily reminder body now carries that day's actual sky-note line (deterministic client-side, ≤48h scheduling horizon, never the anticipation line — forward pull is urgency-adjacent). Zero AI cost.
- **Ban-adjacent grammar removed**: the entry-flow step dots (a filling meter on the core gesture) are gone; the orb long-press gained warmth (glow ramp capped at 0.55 — deliberately unreadable as progress) plus its missing a11y surface.
Open tail (not blocking): count phrasing "dips" once per decade (34→"around thirty", 35→"more than twenty") — needs a designer+psychologist call on wider windows or more bands; orphaned `journey.anniversary.intro.*` keys await a ruling; `entry.step0.{title,sub}` turn out to be rendered nowhere (step 0 shows the dial alone) — the sub was de-imperativized anyway (`8ca1b55`), but whether step 0 lost its heading in a layout pass or the pair is retired needs a designer verdict before deletion; paywall de-bordering (spec §21) held for Tiago against his 2026-07-12 bordered-card approval.

## Mechanism 1 leaves the app (2026-08-07)
The [[Widget & Share Card|home-screen widget]] carries the predictable daily reveal (mechanism 1) onto the home screen itself — the sky note and moon change every local day whether or not the user opens Tides, with no counter, no state to lose, and never a variable reward. Android is shipping-ready; iOS is authored but has never been built (no App Store presence exists yet). The weekly-horoscope share card is a distribution mechanism, not a return mechanism, and sits outside the sanctioned stack above — its own open question (whether it needs an explicit override of the [[Not in v1|Never-list]] "no social/sharing" line) is tracked in the widget note, not here. **That question is now answered — see below.**

## The bans acquired evidence, and one of them fell (2026-08-08)

A 19-app competitive pass (`.claude/design/competitive-analysis-2026-08.md`, tracked since 2026-08-08) was commissioned with an explicit brief to *change the philosophy if that is what growth requires*. Its headline: **Tides has a distribution problem, not a product problem — the philosophy is not what is holding it back.** The distance to CHANI (~$600K/mo, 4.9★) is roughly 30,000 downloads a month, not a feature list.

That reframes the whole "line never crossed" section above. It is no longer a taste position:
- **No reviewer in the entire survey cited a streak as a reason they stayed.** They cited speed and pattern-insight. No-streaks costs nothing.
- The **anti-AI / human-authored** posture is CHANI's marketed differentiator and the highest-rated app in the set; Nebula's AI-personalisation claims correlate with the worst reviews (1.4/5).
- The **notification caps** already sit at the industry optimum (2–3/week; >6 triples uninstall risk).
- The **calm monetisation register** is the trust-preserving one — the two most aggressive monetisers carry the worst reviews in the survey.
- The **pattern engine** is a validated retention lever (Bearable's equivalent is its most-praised feature).

> [!important] An agent proposing streaks, meters or urgency as a growth measure is now arguing against data, not against taste.

**The one philosophy conflict the research recommended resolving** (§B1) was the absolute sharing ban — every app that grew in this category grew on images people posted, and Tides had no share path of any kind. Tiago resolved it on 2026-08-08: see [[Not in v1]] for the narrowed ban and the sanctioned *share the sky, not the self* exception, and `CLAUDE.md` → **Acquisition** for the standing rule. The share card remains **acquisition, not engagement** — nothing returns into the app and no return visit is asked for — so it still earns no place in the stack above.

**Not fixed by any of this:** nobody has yet looked at ASO, store listings, or acquisition channels in ES/PT-BR. That is where the actual gap lives.

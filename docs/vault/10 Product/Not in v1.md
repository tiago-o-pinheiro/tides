---
tags: [product, decision]
aliases: [Not in v1 (v1.5 · v2 · Never)]
---

# Not in v1

These are interesting. They are not v1. Do not design for them, reserve UI space, or build abstractions that anticipate them. If one feels urgent → write it in `v2-ideas.md` and move on, flagged *"v2 thinking."*

## ✅ Shipped in v1.0 (scope changed since the doc was written)
- **Astrology layer** — natal chart, transits, sign occupancies, Mercury Rx station, eclipse near-node. Optional and binary: explicit opt-in is effective only with a complete birth date + time + persisted birthplace; only a full chart is computed or surfaced. Locked by [[Ship Commitment]].
- **AI reflection prompts** — *narrow*: only the post-entry daily/weekly insight is AI (OpenAI `gpt-4o-mini`). Always-on Eco baselines are **psychologist-authored canned prose**. Provider via `AI_PROVIDER` env. See [[Astrology Layer]].
- **Home-screen widget** — **SHIPPED 2026-08-07/08** (Android shipping-ready; iOS authored as prebuild input but never built — no App Store presence exists yet). Three sizes, the moon drawn from the app's real ephemeris and pre-written into a 7-day payload the widget reads, a mood glow gated by a same-day staleness guard. See [[Widget & Share Card]]. The same branch also shipped a weekly-horoscope **share card**, which collided with the Never list below — Tiago settled that collision as an override on 2026-08-08; see the sanctioned exception in that section.

## → Deferred to v1.5
- ~~Insights / pattern detection screen~~ — **SHIPPED 2026-07-12/13** as the last pre-PROD
  feature (together with the v2 "statistical weather-mood correlations" item — one feature):
  see [[Pattern Detection (v1.5)]]. Free core (weather + moon-phase) / Tides+ advanced;
  maturity-gated, silence-biased, canned-only.
- Environmental notifications (opt-in, off by default, never behavioral)
- ~~Home screen widgets~~ — **SHIPPED 2026-08-07/08**, see "Shipped in v1.0" above.
- Monetization / subscription (freemium + Tides+, ~€6.99/mo or €49/yr)
- Richer anniversary surfacing (same weather/moon pattern, not just same date)

## →→ Deferred to v2
- Synastry, composite, midpoints, draconic, harmonics (v1 astrology is individual-natal only)
- AI reflection on always-on Eco baselines (v1 AI is post-entry only)
- Weather–mood statistical correlations
- Tags / categorization (only if users repeatedly ask)
- Multiple check-ins per day
- Voice memos, photos, richer media
- Onboarding beyond the minimum
- Web app

## ⛔ Never (these violate the philosophy)
- **Streaks · completion bars · gamification of any kind**
- **Social graph · public profiles · comparing the user's data to others'** — Tides is solo.
- **Performing one's inner life** — reflection, mood, an entry, a pattern, the Journey weekly reflection, and (since 2026-10-09) a [[Dream Journal|dream]]. Never shareable.
- **Urgency language** — "Don't lose your progress", "Keep it up", "You're on fire"
- **Behavioral notifications** — "You haven't logged today"

### ✅ Sanctioned exception — *share the sky, not the self* (Tiago, 2026-08-08)
The tension recorded 2026-08-07 is **settled as an override**. An outward-facing artifact may carry **sky** content — the moon, the sky note, the weekly horoscope's title and opening paragraph — and never the user's name, birth data, city, sign, mood, or a word they wrote. The affordance appears only after the user has read the thing; Tides never asks for the share. It is an **acquisition loop, not a social feature**: nothing returns into the app, there is no audience inside Tides, and the Terms' promise that *"no other user can see what you wrote"* stays true. See [[Widget & Share Card]].

*The accepted edge:* the weekly horoscope is natal-derived, so its opening paragraph is not archetypal sky the way the moon is. It identifies no one and contains nothing the user authored — that is why it passes, and it is the boundary. Anything further in stays banned.

**Why only this one.** The August 2026 competitive research (`.claude/design/competitive-analysis-2026-08.md` — ⚠️ **untracked, local-only**, so this citation has no repo copy to check against) was commissioned with an explicit brief to change the philosophy if needed, and concluded Tides has a **distribution problem, not a product problem**. §B1 (no shareable artifact) was the single philosophy conflict it recommended resolving; §3 found the rest of this list costs nothing — no reviewer in the survey cited a streak as a reason they stayed, and the calm / anti-AI / capped-notification posture reads as a commercial asset.

> If any "Never" feels tempting during a growth crisis, revisit [[Philosophy — Three Pillars]] instead.

Related: [[v1 Scope]] · [[Core Principles]] · [[Product Promise]]
Source: `.claude/context/not-in-v1.md`

---
tags: [moc, product]
---

# Product MOC

The *why* and the *what*. Everything here defends one question: **does this help a user answer "why am I feeling this way today?"** If not, it's adjacent — challenge it.

## Intent
- [[Direction 2026-11-03 — Familiar and Clear]] — **the current design heading (2026-11-03)**: familiar over singular where the eye must parse, what Tides offers visible from the first open, onboarding toward two screens, zero-cost per-entry imagery tied to the chosen mood; the calm and every ban stay
- [[Direction 2026-10-20 — Improved Tellself]] — **the current heading (2026-10-20)**: an improved Tellself, about the person; the text is the heart of the check-in; context an invisible layer that emerges with time; one moon in view, the ORB
- [[Direction 2026-09]] — the almanac of you under the sky (2026-09-03); its identity is superseded by 2026-10-20, its astrology and Tides+ rules stand
- [[Product Promise]] — the single sentence everything serves
- [[Philosophy — Three Pillars]] — the design & engineering mindset
- [[The User]] — who Tides is for (the neo-spiritual generation)
- [[Core Principles]] — emotional over data, calm over efficient, no gamification ever
- [[Engagement Mission]] — return-motivation is the first priority (2026-07-22); the calm mechanism stack
- [[Eco Substance Roadmap]] — filling Notice and You after the astrology detach (2026-08-26); the five-register spine and the composition law
- [[Echoes Almanac Roadmap]] — the Echoes page in four states after the card round (2026-09-02): plates ≤ 5, the reading below the almanac, the AffectMap stays on You, five decisions open for Tiago
- [[Clarity Pass 2026-11]] — first-use clarity (2026-11-12): Echoes six boxes, reading first, navbar B, avatar, Write | Speak (on-device, else gpt-transcribe); 1.3.1 bug fixes

## Scope
- [[v1 Scope]] — the screens that ship, and "done" criteria
- [[Not in v1]] — v1.5 / v2 / **Never** lists; the scope test
- [[Ship Commitment]] — the locked "no new features" line
- [[Screens]] — Today · Journey · Eco · Settings · Tú · Notice
- [[Tides+ Monetization]] — the paid tier, the granted trial, the paywall, iOS RevenueCat wiring
- [[User Memory & Reflective Lens (planned)]] — the planned Tides+ core: memory, lens, model-by-tier, insight depth (2026-08-18)

## v1.1 cycle (2026-10)
- [[Daily Journaling Prompts]] — one deterministic prompt a day in the reflection field; gentle on restless or sad days; adaptive no-repeat window; rain prompts wired but inert (PR #191)
- [[Written Light & Place]] — the light (`SunLightBucket`) and the coarse city an entry was written in; anniversaries name another city (PR #191)
- [[Dream Journal]] — opt-in, a separate record, no AI / moderation / memory, one card per day on Journey; **release-blocked on the privacy draft** (PR #192)
- [[Apple Health]] — iOS 18+, opt-in, write-only State of Mind: a frozen valence table by mood slot, no text, no dreams; the sync-key trap (feature 04)
- [[Essays on You]] — human-written evergreen essays on You, picked on the device from the lately reading, stable per week; ships with an empty catalog until Tiago writes (feature 03)
- [[Competitive Notes 2026-10]] — Serene + Tellself read side by side; a continuous-development backlog (session view, sleep, reading non-repetition, review replies, ASO, on-device voice) and what is refused

## Source files
- `CLAUDE.md`, `.claude/context/custom-instructions.md`
- `.claude/context/philosophy.md`, `v1-scope.md`, `not-in-v1.md`

> [!warning] Scope discipline
> Tiago's documented pattern is **over-scoping and abandoning projects**. The job is to defend scope, not enthusiastically implement. Default to deferring. See [[The User]] and [[Ship Commitment]].

---
tags: [product, decision]
---

# v1 Scope

The purpose of v1 is to validate one question: **Do users return on day 2, day 7, and day 30?** Every scope decision serves that. Originally "three screens, nothing else" — the [[Ship Commitment]] later pulled the astrology layer + AI reflections into v1.0.

## The three original screens
### Today — *"How am I right now?"*
- One mood check-in (intensity + descriptor)
- One sentence of free-text reflection
- Auto-captured context: **moon phase · weather · date**
- Single primary action: save and close
- *No tags, no multiple moods/day, no media, no AI prompts* (in the check-in itself)

### Journey (Viaje) — *"How have things flowed over time?"*
- Reverse-chronological timeline of past check-ins (date · mood · reflection · sky context as it was)
- **Anniversary surfacing**: 1 week / 1 month / 1 year ago entries float to the top with gentle framing
- Read-only in v1. No editing, search, or filter.

### Settings — *"How do I want to engage?"*
- Language (ES · CA · PT-BR · EN)
- **Theme: dark-only for v1.0** (locked 2026-06-01). No toggle shipped in v1.0. **v1.1 (current cycle, 2026-10-08)** adds Settings → Appearance → Theme, which switches live; see [[Design System]]. Token discipline ([[Design System]]) is the groundwork.
- Location (weather), Birth data, Export data (JSON), Delete account

## Pulled into v1.0 (scope changed)
- **Astrology layer** on the [[Screens|Eco tab]] — see [[Astrology Layer]]
- **AI post-entry reflections** (OpenAI `gpt-4o-mini`) — daily/weekly only; baselines are canned
- **Notice tab**, **Tú page**, **Notifications** — see [[Screens]] and [[Onboarding Flow]]

## Platform / backend / data
- **Expo** (iOS + Android), mobile-first. Web later or never.
- Backend: minimum viable **auth + sync**, reuse Posición B patterns. See [[Server]].
- Weather: free-tier API (Open-Meteo). Moon phase: client-side formula. See [[Astrology Engine]].

## "Done" means
- All screens work on iOS + Android · four languages complete · data syncs + exports
- A **real user** (not Tiago, not his partner) uses it 7 days without a broken flow

It is **not** done when the design is perfect, every edge case is handled, or monetization/analytics are sophisticated. **Ship first, refine after users arrive.**

## Ship target
6–8 weeks of real work. If week 4 is behind, **cut features — do not extend the timeline.**

Related: [[Not in v1]] · [[Ship Commitment]] · [[Screens]]
Source: `.claude/context/v1-scope.md`

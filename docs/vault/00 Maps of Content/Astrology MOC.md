---
tags: [moc, astrology]
---

# Astrology MOC

The sky layer. Astrology & weather are **context, not authority** — lenses and mirrors, never deterministic prediction. Owned by the [[Agent Roster & Routing|tides-astrologer]] agent; prose refined by [[Agent Roster & Routing|tides-psychologist]].

## The layer
- [[Astrology Layer]] — natal chart, transits, the Eco tab
- [[Insights & Tiers]] — baseline + Half / Full ladder, cooldowns, "silence is acceptable"
- [[Astrology Engine]] — `@tides/astro`: ephemeris, aspects, orbs, houses; **one solar model** since 2026-10-09 (`solar-state.ts`) and `sunLightBucket` — see [[Written Light & Place]]
- [[Pattern Detection (v1.5)]] — future-facing: mood↔environment correlation, done bulletproof ("does the full moon affect my mood?")

## Voice
- [[Insight Voice & Multilingual Pipeline]] — psychologist re-authors per language
- See also [[Typography]] (insight prose is Cormorant — *felt*)

## Source files
- `packages/astro`, `packages/insights`
- `.claude/agents/tides-astrologer.md`, `tides-psychologist.md`
- `.claude/qa-reports/astro-*.md`, `insights-native-review-*.md`

> [!note] As above, so below
> The user *believes* — write from inside the craft, not from outside it. Insights phrase as "you may notice…", never as fact.

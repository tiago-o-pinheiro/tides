---
tags: [product, design, decision]
---

# Philosophy — Three Pillars

Tides is a **reflective environment**, not a productivity app. Every engineering and aesthetic decision traces back to at least one pillar.

## Pillar I — Slow UX & Cognitive Rest
- **Hick's Law as architecture.** More choices = more pressure. Progressive disclosure is the *only* permissible complexity strategy. Reveal what's needed; hide what isn't.
- **One focus per screen.** Each screen answers exactly one emotional question. See [[Screens]].
- **Micro-anxiety mitigation.** The app must never make the user feel they could be doing it wrong. Forgiving defaults, silent error states, undo where meaningful. No streaks, no completion bars, no urgency, no "you haven't logged today."
- **Flow state design.** Users should lose track of time, restfully. No goal. Only noticing.

## Pillar II — Monastic Minimalism
- **Grouping makes meaning (revised by Tiago, 2026-10-20).** Related content goes inside visible containers (cards, bands, boxes), following Gestalt grouping: proximity, similarity, common region, enclosure, continuity. The old "space alone, never borders or containers" rule is retired: in Journey and Echoes it left loose text nobody could parse. Space still matters inside and between groups. Edges stay subtle, never hard. See [[Direction 2026-10-20 — Improved Tellself]].
- **Motion as breathing.** Slow, easing-heavy, decelerating. No bounce, no spring, no elastic. See [[Motion]].
- **Epistemic actions respected.** Hover/focus support thinking, not commitment. Reward curiosity without extracting a response.
- **Glass as meaning, not decoration.** Translucency is conceptual — the present moment is layered. Prefer blur + low opacity over flat color.

## Pillar III — Mediterranean Warmth via Catalan Modernisme
- **Color from place, not convention** — Barcelona's Eixample sandstone, weathered sage, deep Catalan night. See [[Color & Sage Discipline]].
- **60-30-10 spatial distribution** governs all color application.
- **Mediterranean Sage** is the single sustained accent, capped at `0.34` alpha. **Gold is retired** (2026-05-08).
- **Typography as editorial craft** — two typefaces, two registers. See [[Typography]].
- **Tactile micro-interactions** — physics-based, honest. Press = `scale 0.97`, `120ms`, deceleration only. Haptics `Light`, always paired with a visual change.

## Retained principles
- **Emotional design first, data second.** Data exists only to reflect patterns and support self-awareness — never to pressure or gamify.
- **Language is gentle and human.** Invitations ("Take a moment…"), reflections ("Today feels…"), neutral descriptors. Translations preserve *tone*, not just meaning.
- **Astrology & weather are context, not authority.** See [[Astrology Layer]].
- **Mobile first = body first.** Thumb-reachable, bottom-weighted, 44px min targets.
- **Consistency is emotional safety.** Same components behave the same everywhere.
- **Fewer features, deeper meaning.** When in doubt: remove, delay, simplify.

> Tides is not built to be impressive. It is built to be **inhabitable**.

Related: [[Product Promise]] · [[Core Principles]] · [[Design System]]
Source: `.claude/context/philosophy.md`

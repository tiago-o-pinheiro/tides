# Tides — Design & Engineering Philosophy

This document defines the mindset to follow when designing, refactoring,
or extending the Tides application.

Tides is not a productivity app.
It is not a dashboard.
It is not a data-first system.

Tides is a **reflective environment**.

---

## The Three Pillars

Tides is built on three interlocking design philosophies. Every engineering and aesthetic decision traces back to at least one of them.

---

### Pillar I — Slow UX & Cognitive Rest

Every interface carries a cognitive burden. Tides is the antidote to that burden.

**Hick's Law as architecture.** When a user faces more choices, they feel more pressure. Progressive disclosure is the only permissible complexity strategy in Tides. Reveal what is needed. Hide what is not. Let the user arrive at depth through curiosity, never confrontation.

**One focus per screen.** Each screen answers exactly one emotional question:
- Today → "How am I right now?"
- Journey → "How have things flowed over time?"
- Insights → "What patterns are emerging?"
- Settings → "How do I want to engage?"

If a screen tries to answer more than one question, simplify.

**Micro-anxiety mitigation.** The app should never make the user feel like they could be doing it wrong. Forgiving defaults, silent error states, undo affordances where meaningful. No streaks. No completion bars. No urgency language. No "you haven't logged today."

**Flow state design.** Users should lose track of time in Tides — in a restful way. The interface respects the user's inner pace. It never rushes them toward a goal. There is no goal. There is only noticing.

---

### Pillar II — Monastic Minimalism

Reduction is not a stylistic preference. It is a practice.

**Grouping makes meaning (revised by Tiago, 2026-10-20).** The mind classifies and groups things (Gestalt: proximity, similarity, common region, enclosure, continuity). So related content goes together inside a visible container, such as a card, a band or a box, and unrelated content sits clearly apart.
- The old rule, *"sections separate by space alone, never by lines, borders, or containers"*, is **retired**. In Journey and Echoes it left loose text that the reader could not parse.
- Space still matters, inside a group and between groups, but it no longer replaces structure.
- Containers stay in the Tides register: warm surfaces, soft radii, subtle edges, and glass where it means something. Never hard borders, never heavy shadows.
- Content still never crowds content.

**Motion as breathing.** Animations are slow, easing-heavy, and soft. They decelerate — always. No bounce. No elastic. No spring. The interface moves the way a person breathes out: without hurry, without drama. If motion feels efficient or productive, slow it down.

**Epistemic actions respected.** Hover and focus states exist to support thinking, not to demand commitment. A user hovering over a mood icon is considering, not deciding. The interface rewards curiosity without extracting a response.

**Glass as meaning, not decoration.** Translucency is conceptual — the present moment is layered, nothing is fully solid, emotions pass through rather than trap. Show what is behind. Prefer blur and low opacity over flat colors. Borders are subtle, never hard.

---

### Pillar III — Mediterranean Warmth via Catalan Modernisme

Tides has a place. That place is the light of the western Mediterranean — the long, warm, unhurried quality of afternoon in a stone city.

**Color from place, not from convention.** The palette derives from Barcelona's historical architecture: the sandstone of the Eixample blocks, the cool sage of weathered olive groves and the patina of stone churches, the deep blue of Catalan night skies. These are not trend colors — they are the colors of a specific emotional register: warm, unhurried, culturally grounded.

**The 60-30-10 spatial distribution rule** governs all color application:
- **60%** — the canvas: Mediterranean Sandstone (`#F2F1EF`) in light mode, Deep Eixample Slate (`#0e1417` / `#151F33`) in dark. The dominant field. Never decorated.
- **30%** — content surfaces: warm paper cards (`material.*`), receded text, supporting elements. The structural layer.
- **10%** — the accent: **Mediterranean Sage** (`#8a9a91`), capped at `0.34` alpha *on sustained surfaces*. Used for active navigation, field focus, hold-button rest, chip selection. One accent. One screen. Never more. **Sage is the only sustained accent.** (A momentary press or in-flight wash may rise above 0.34 — see *Sage's discipline* below for the transient interaction ladder.)

**On gold (retired as a sustained accent, 2026-05-08).** Tides previously used Modernista Gold (`#EDBC00`) as its 10% accent. Iteration found gold too loud against the warm cream-on-slate canvas — it shifted the register from *unhurried afternoon* toward *brand presence*. Gold is now retired across the post-onboarding shell. The onboarding flow may use sage in a slightly higher alpha register (0.34–0.85) for the wordmark, primary CTA, and date-wheel selection — these are still sage values; the legacy "gold" name in the onboarding component primitives (e.g. `GoldButton`) is a code-level naming holdover, not a visual claim.

**Sage's discipline.** Sage at full saturation is too cold. The discipline is: **never above 0.34 alpha** for sustained surfaces (chip selection, slider track, focus halo, hold-button rest, echo dots). The 0.85 register is reserved for a single anchor moment per screen — the active tab dot, the wordmark glyph, the primary CTA's resting fill. Anything above 0.85 is a violation.

**Sustained vs. transient — the press ladder (locked 2026-06-01).** The 0.34 cap governs *sustained* surfaces: any sage that holds its place on screen while the user is not actively touching it. A *transient* interaction fill — the wash that appears only while a finger is down, or only while a save is in flight, and decays back to ≤0.34 the instant the touch lifts — is exempt from the 0.34 cap. Capping a transient anchor at 0.34 would make the canonical commit gesture imperceptible against its own rest state; a press you cannot feel violates *the interface responds immediately and settles quietly* under **Tactile micro-interactions** below. The one sanctioned transient ladder, shared by `HoldButton` and the onboarding commit primitives (`GoldButton`/`PrimarySageButton`):

| state | alpha | nature |
|---|---|---|
| disabled | `0.16` (`sage.soft`) | sustained — recedes without disappearing |
| rest | `0.34` (`sage.emph`) | sustained — the ceiling |
| press (active touch) | `0.46` | transient — rises only under the finger |
| sending / loading | `0.62` | transient — rises only while in flight |

These four are the *only* sage values that may exceed 0.34, and they may do so *only* on a momentary, self-decaying interaction. No static surface may sit at 0.46 or 0.62. Press wins over sending: the user's active touch is the louder signal.

**Typography as editorial craft.** Two typefaces, two emotional registers. Cormorant Garamond carries what is **felt** — the reflection, the greeting, the insight. DM Sans carries what is **done** — the button, the tab label, the form field. They never mix roles.

**Tactile micro-interactions.** Physics-based and honest. A button press is `scale 0.97`, `120ms`, deceleration only. Haptics are `ImpactFeedbackStyle.Light` — always paired with a visual change, never alone. The interface responds immediately and settles quietly.

---

## Existing Principles (All Retained)

### Emotional Design First, Data Second

Data (mood, weather, astrology, tags) exists only to reflect patterns, create gentle insight, and support self-awareness. Never design UI that pressures the user to act, highlights "bad" states as failures, or gamifies emotions. Neutral and soft language always wins.

### Language Is Gentle and Human

Avoid clinical tone, technical labels, and imperative commands. Prefer invitations ("Take a moment…"), reflections ("Today feels…"), and neutral descriptors. Translations must preserve tone, not just meaning.

### Astrology & Weather Are Context, Not Authority

Astrology and weather are lenses, metaphors, mirrors. They never predict outcomes, explain behavior deterministically, or replace personal experience. Insights should be phrased as "You may notice…" or "Some people feel…" — never as facts.

### Mobile First = Body First

Design for the hand, not the mouse. Thumb-reachable actions. Centered primary interactions. Bottom-weighted UI. Touch targets minimum 44px.

### Consistency Is Emotional Safety

Consistency is not visual polish — it is trust. Same components behave the same everywhere. Same spacing, same rhythm, same motion. If something feels "off", users will feel it emotionally.

### Fewer Features, Deeper Meaning

When in doubt: remove, delay, simplify. Depth beats breadth every time.

---

## The Product Promise

**"Understand what today feels like, and remember what it felt like before."**

Everything in Tides serves this promise. If a feature does not help a user answer *"why am I feeling this way today?"* or reflect on how they felt before — it does not belong in Tides.

---

## The User

Tides is for the neo-spiritual generation that:
- Asks themselves *"why am I feeling like this today?"*
- Believes in *"as above, so below"* without needing to defend it
- Wants to understand how their environment — sky, moon, weather — shapes their inner state
- Already invests in therapy, self-knowledge, and inner work
- Wants a private, quiet, non-performative tool

Tides is a moment to disconnect from the outer world and reconnect with the inner self.

---

## Final Check Before Shipping Anything

Before accepting any change, ask:

1. Does this make the app feel **calmer**?
2. Does this respect the user's **inner pace**?
3. Does this **reduce noise** rather than add it?
4. Would this still feel right **at 2am**, held in one hand?

**Visceral test** — Does it feel warm and inviting, or cold and transactional?
**Behavioral test** — Does it ask anything of the user, or simply offer itself?
**Reflective test** — Would a user feel more or less like themselves after this interaction?

If any answer is "no" → rethink or simplify.

---

Tides is not built to be impressive.
It is built to be **inhabitable**.

---
tags: [product, decision, direction, design]
---

# Direction 2026-11-03: familiar and clear, still calm

Tiago, 2026-11-03, after using Tellself on his phone: *"Quiero que hagas Tides más 'Normie', manteniendo lo 'tranquilo'… no podemos dar una tecnología y un diseño avanzado a su tiempo si la gente no sabe utilizarlo."* The source of truth is `CLAUDE.md`, "Direction (Tiago, 2026-11-03)". It builds on [[Direction 2026-10-20 — Improved Tellself]] and adjusts the approved design system ([[Screens]]).

**Why:** Tides' design is beautiful but out of the ordinary, and that creates friction. Tellself shows what it offers the moment it opens; Tides does not. Tellself's onboarding is two screens.

- **Familiar wins over singular.** It wins on what the eye must parse: type, buttons, labels, navigation and icons. The calm stays: pace, palette, motion and the [[Engagement Mission]] bans.
- **Say what Tides does from the first open.** That holds for the first screen and for an empty Today, Diario or Ecos.
- **Onboarding is designed toward two screens.** The consent model and the notification constraints are unchanged.
- **The visual plan** (local, `.claude/plans/plan-visual-tellself-2026-11-03.md`):
  - Phase 0: bugs.
  - Phase 1: legibility. A type floor, Cormorant 500 titles, italic only for Tides' voice and the mood word, real buttons, and titles that name the day.
  - Phase 2: per-entry imagery.
  - Phase 3: orientation.
- **Imagery is zero-cost.** It is a colour, an abstract SVG or a static illustration tied to the mood the person chose. There is no AI image per entry for now (cost). Inferring the mood from the text is Tiago's call, because it would reverse the "never an inferred mood name" line.
- **Static AI illustrations are approved** (Tiago, 2026-11-03, after design round 4). Codex generates a fixed set once, at design time. It ships inside the app and the client picks from it deterministically, so it adds no AI spend at runtime. The palette and style hold, and only the ORB is a moon.
- **The diagnosis.** In the 2026-11-03 device teardown (Codex and designer, read independently), Tellself's clarity comes from distinct forms more than from its images. Tides reads abstract because nearly everything is Cormorant italic at weight 300, 14–17 px. See [[Competitive Notes 2026-10]].
- **Locked:**
  - the ORB on Today;
  - Today never scrolls;
  - the palette and the mystic-Mediterranean style;
  - H1–H3;
  - the no-breaking-change rule;
  - the AI cost sign-off.
- **The ORB goes flat (Tiago, 2026-11-09, pending his phone check).** *«¿Podemos tocar el orb para hacerlo como en el artifact? Como algo más "plano" para que encaje con el resto del diseño.»* The ORB is Tiago's lock, and he lifted it for its **rendering only**. Size, place, the hold gesture, tilt, the commit pulse and the five mood colours stay.
  - The target is canvas B.1: a matte disc, one soft off-centre highlight and one wide, quiet glow.
  - `MoodOrb` goes from seven SVG layers to three (glow, disc, highlight). Halo, mist and both wisps are gone.
  - The breath is one loop: glow opacity, plus a disc scale of 1→1.02 (was 1.05). Reduced motion holds it still.
  - The 11-value `useOrbBreaths` is split into three hooks of at most three values each.
  - The widget orb was already a flat disc and stays as it is. So does the web landing orb.
  - The work is on branch `claude/orb-flat` (`3a8d0678`, `59fd5710`). The ORB line under **Locked** above holds again once Tiago approves the new look.

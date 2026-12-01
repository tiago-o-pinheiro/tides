---
tags: [product, decision, direction]
---

# Direction 2026-10-20: an improved Tellself, about the person

Tiago, 2026-10-20: *"Vamos a una versión mejorada de Tellself con nuestro toque, enfocado en el usuario. Las decisiones que vayas tomando, que tengas esto en mente."* The source of truth is `CLAUDE.md`, "Direction (Tiago, 2026-10-20)". It supersedes the almanac **identity** of [[Direction 2026-09]] (whose astrology and Tides+ rules stand), builds on [[Direction 2026-10 — Extension of the Person]], and reverses the "what is refused" list of [[Competitive Notes 2026-10]] where they conflict.

**Why:** signups rarely write a first entry, and the people who write one don't come back. The onboarding's last screen said *"Ya está. Eso es todo."* in ES and PT-BR and saved nothing.

- **About the person.** The person writes what they carry; Tides orders it, connects it with what they said before, and gives it back. From the first entry the reading must make them think *"me entiende"*.
- **The text is the heart of the check-in**, not a note. The limit goes from 500 to 5,000 characters as a trial; the check-in screen is redesigned around it.
- **Context is an invisible layer that emerges with time.**
  - Moon, light and weather keep being stored but are not shown by default.
  - They surface through patterns, echoes, the background light and the astrology layer.
  - One moon in view: the ORB. Eco is rethought around the person.
- **Themes, people and places connect the days.** They come from the person's own words; there are no manual tags, and the person can remove a label. There are never scores or an inferred mood name.
- **Locked:**
  - the ORB on Today;
  - the palette and the mystic-Mediterranean style;
  - Today never scrolls;
  - the [[Engagement Mission]] bans.
- **AI calls approved:** the bounded reply (at most 2 turns per entry, 2026-10-20), and one new reading when words are first added to a mood-only entry (D.9 «Añadir unas palabras», 2026-10-26): once per entry, the reading plus the light memory extraction, the same pair as any entry written with words (`c42e065e`). Any other new call needs Tiago's cost sign-off.
- **Parked:** monetization and future-service legal questions, until there is use and retention.
- **Dreams connect things.** The [[Dream Journal]] stays, leaves the orb and joins memory: themes, people and places link dreams with days, never meanings. Today they are touched by no AI, no moderation and no memory, so this adds screening and one light extraction per dream. **Open:** where they live and how they look.
- **Astrology leaves onboarding.** A card offers it later and the person switches it on there; the completeness contract is unchanged.
- **Grouping over breathing room.** Things go in boxes (Gestalt); the "never containers" reading of Pillar II is retired ([[Philosophy — Three Pillars]]). Design starts from a styleguide, a component kit and the information architecture, then screens.
- **Retomar starts basic:** two answers, *Sí · Ahora no*. Voice (dictation into text) comes after the Eco redesign.

**Design approved (Tiago, 2026-10-21).** Eighty-six screens on the Claude Design canvas *Tides — Pantallas*, built from the *Tides — Sistema de diseño* kit, are the build target. Things go in cards, time goes in full-width bands, and the ORB and Today stay as they are. The spec (`.claude/design/app-screens-2026-10-20.md`) and the renders (`.claude/design/pantallas-2026-10-20/`) are local working docs. The build happens on one branch, `claude/desenredar`, tested only against the local server, and reaches `main` milestone by milestone with Tiago's approval (`.claude/plans/implementacion-pantallas-2026-10-21.md`).

Working plans (local, gitignored): `.claude/plans/roadmap-tides-2026-10-20.md` (seven stages) and `.claude/plans/desenredar-plan-2026-10-20.md` (the first stages in detail).

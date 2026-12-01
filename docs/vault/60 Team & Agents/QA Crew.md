---
tags: [agents]
---

# QA Crew

Four **read-only** auditor agents (since 2026-05-19). Each produces a structured violations report under `.claude/qa-reports/`; **fixes are dispatched to the owning partner agent** — auditors never fix.

| Auditor | Audits | Fixes route to |
|---|---|---|
| **qa-functional** | User flows, every option/setting works, crashes & silent errors, sync round-trips, ugly edges (no network, backgrounding, locale/theme switch, fresh install) | `tides-fullstack` |
| **qa-design** | Visual coherence, the Three Pillars, typography role-mixing, **sage-discipline** (>0.34 on sustained surfaces, lingering gold), deceleration-only motion | `designer` |
| **qa-astro** | Transit calc, orbs, houses, tier-gating (Full/Half/Minimal), free-vs-premium whitelists, 14-day cooldown, majors-only, "silence is acceptable" | `tides-astrologer` / `tides-fullstack` |
| **qa-linguistic** | Voice register (invitation not authority), Gestalt texture, native phrasing per locale, `${var}` interpolation correctness, no clinical/urgent/gamified language | `tides-psychologist` / `tides-astrologer` / `tides-fullstack` |

They partner, never duplicate each other's work.

## Report catalog (`.claude/qa-reports/`)
Prelaunch (2026-05-19) — functional/design/astro/linguistic + live variants + MASTER-PLAN + LIVE-VERIFICATION. Round 2026-05-25. Full audit 2026-06-10. Tú-page set (`tu-*`). Emulator/stress tests (Android 10, weather-notifications). Native insight reviews (es/ca/pt-br, 2026-06-01). Accessibility (onboarding 2026-06-09). Auth-wipe RCA (2026-05-19).

Related: [[Agent Roster & Routing]] · [[Pre-launch Audit]] · [[Design Specs Index]]
Source: project memory `project_qa_crew`, `.claude/agents/qa-*.md`, `.claude/qa-reports/*`

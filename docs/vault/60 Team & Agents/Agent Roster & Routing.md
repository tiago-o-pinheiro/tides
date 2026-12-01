---
tags: [agents, decision]
---

# Agent Roster & Routing

Tides is built by specialized subagents with **non-negotiable routing** (`CLAUDE.md`). The main loop **plans, asks, dispatches** — it does **not** edit `apps/` or `packages/` source directly. Editable directly by the main loop: `CLAUDE.md`, `.claude/**`, `README.md`, `TODO.md`, docs/meta files (this vault included).

## The builders
| Agent | Owns | Defers |
|---|---|---|
| **tides-fullstack** | **All code** — scaffolding, features, refactors, tests, migrations across `apps/*` and `packages/*` (incl. `astro`, `insights`) | design, astrology substance, voice, legal |
| **designer** | Every pixel & millisecond — visual, motion, type, layout, copy refinement. Consults `ui-ux-pro-max` + `frontend-design` before committing | data/state/nav → fullstack |
| **tides-astrologer** | Astrological correctness — orbs, aspects, tiers, engine logic, multilingual canned content (writes from inside the craft) | UI/code → fullstack; voice → psychologist |
| **tides-psychologist** | Psychological register of every word, in every language — refines astrologer drafts into Gestalt self-knowledge prose; re-authors ES/PT-BR | astrology → astrologer; code → fullstack |
| **tides-legal** | Legal substance/register — privacy, terms, data-safety, DPIA, age-gating (GDPR/LOPDGDD/LGPD/CCPA) | code → fullstack; voice → psychologist (legal wins on conflict) |
| **translator-es-castilian** | Peninsular ES authenticity (rewrites existing keys only) | register → psychologist |
| **translator-pt-br** | Brazilian Portuguese authenticity | register → psychologist |

**Catalan was retired 2026-09-10** (`68a37735`) and `translator-ca-central` was deleted with it — three locales ship (EN / ES / PT-BR) and a Catalan device falls back to Spanish. See [[Translation Pipeline]].

## The flow for a typical change
- **Code:** main loop → `tides-fullstack`.
- **A new screen:** `designer` specifies → `tides-fullstack` implements.
- **A new insight:** `tides-astrologer` drafts → `tides-psychologist` refines + re-authors per language → `tides-fullstack` wires it → [[QA Crew]] audits.
- **Legal text:** `tides-legal` drafts → `tides-fullstack` wires.

## Audit (read-only)
The [[QA Crew]] — four read-only auditors that produce violation reports; fixes route back to the owner agent.

Related: [[Team & Agents MOC]] · [[QA Crew]] · [[Insight Voice & Multilingual Pipeline]]
Source: `CLAUDE.md` ("Agent routing"), `.claude/agents/*.md`

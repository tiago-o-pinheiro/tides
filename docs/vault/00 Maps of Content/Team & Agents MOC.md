---
tags: [moc, agents]
---

# Team & Agents MOC

Tides is built by a team of specialized subagents with **non-negotiable routing**. The main loop plans and dispatches; it does not edit `apps/` or `packages/` source directly.

## Roster
- [[Agent Roster & Routing]] — who owns what, and the routing rules
- [[QA Crew]] — four read-only auditors (functional · design · astro · linguistic)

## Ownership at a glance
| Domain | Owner |
|---|---|
| All code | `tides-fullstack` |
| Visual / motion / type | `designer` |
| Astrology substance | `tides-astrologer` |
| Psychological voice | `tides-psychologist` |
| Legal / privacy text | `tides-legal` |
| ES / CA / PT-BR copy | `translator-*` |

## Source files
- `.claude/agents/*.md`
- `CLAUDE.md` (the "Agent routing (non-negotiable)" section)

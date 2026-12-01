---
tags: [home, moc]
---

# 🌊 Tides — Knowledge Vault

> **The promise:** *"Understand what today feels like, and remember what it felt like before."*

Tides is a **reflective environment** for Spanish and Portuguese (BR) speakers, with English also shipped, who ask *"why am I feeling this way today?"* — a private, quiet, non-performative tool that reflects how the sky (moon, weather, transits) meets the inner self. It is **not** a productivity app, a dashboard, or a data-first system.

This vault compiles everything we know about Tides: product intent, design system, architecture, the astrology layer, operations, and the agent team. It is synthesized from the repo's `CLAUDE.md`, `.claude/context`, `.claude/design`, `.claude/qa-reports`, `.claude/legal`, `.claude/launch`, and the session project memory. Since 2026-10-18 the design specs, QA reports, plans and legal working files are local-only (gitignored), so this vault is the tracked record of what they decided.

---

## 🗺 Maps of Content

- [[Product MOC]] — promise, philosophy, the user, scope discipline
- [[Design MOC]] — Three Pillars, color, typography, motion, screens
- [[Architecture MOC]] — stack, monorepo, server, packages, sync
- [[Astrology MOC]] — the sky layer, insights, tiers, engine
- [[Ops & Launch MOC]] — build, deploy, known issues, launch status
- [[Team & Agents MOC]] — the subagent roster and routing rules

---

## 🧭 Start here

| If you want to… | Read |
|---|---|
| Understand *why* Tides exists | [[Product Promise]] · [[Philosophy — Three Pillars]] · [[The User]] |
| Know what ships in v1 | [[v1 Scope]] · [[Not in v1]] · [[Ship Commitment]] |
| Build or deploy | [[Build & Release]] · [[Backend Deploy]] · [[Local Dev & Device Testing]] |
| Avoid a known landmine | [[Known Issues & Fixes]] |
| Touch a pixel or a word | [[Design System]] · [[Agent Roster & Routing]] |

---

## 📌 Status snapshot (as of 2026-06)

- **Posture:** pre–Play Store launch. v1.0 shipped dark-only; v1.1 (current cycle) adds a live Light/Dark theme.
- **Open before submission:** trigger the billed production EAS build; finalize OpenAI Data-Safety answers. See [[Launch Status & Gates]].
- **Languages:** ES · PT-BR · EN — all first-class, shipped together.
- **Stack:** Expo (iOS + Android) · Fastify + Prisma + Postgres · deployed on Railway.

---

## 🔖 Conventions

- **Tags:** `#product` `#design` `#architecture` `#astrology` `#ops` `#launch` `#agents` `#known-issue` `#decision`.
- Notes link the *canonical source file* in the repo where one exists — the vault summarizes; the repo file is authority.
- `#decision` notes record locked calls; don't reopen them without cause.

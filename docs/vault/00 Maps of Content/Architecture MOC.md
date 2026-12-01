---
tags: [moc, architecture]
---

# Architecture MOC

How Tides is built. Stack reuses patterns from Posición B — not greenfield.

## Shape
- [[Stack & Monorepo]] — Expo + Fastify + Prisma; apps & packages map
- [[Mobile App]] — `apps/mobile` (Expo RN, TypeScript)
- [[Widget & Share Card]] — home-screen widget (Android shipping-ready, iOS unbuilt) + weekly-horoscope share card
- [[Server]] — `apps/server` (Fastify + Prisma + Postgres)
- [[Public Site]] — `apps/web` (Next.js, tidesjournal.app)
- [[Packages]] — the 12 shared `packages/*`
- [[Awareness Engine]] — the core of Tides since 2026-10-17: generic, zero-dep observations → hypotheses engine; `patterns` sits on top
- [[Desenredar Build]]: the 2026-10-21 redesign, built on branch `claude/desenredar` (tokens, tab veil, haze at the bottom, 5,000-character reflection, Today's day line)
- [[Reading Depth]]: the 2026-11-02 move from paraphrase to insight in the daily reading, history reaching the model, and the AI answer to the second reply behind `ENTRY_REPLY_ANSWER`

## Cross-cutting
- [[Translation Pipeline]] — custom `${var}` system, **not** react-i18next
- [[Offline Outbox & Sync]] — JS-signal queue/replay, the `pending:` guard; `dream-create` is the fourth kind
- [[Auth & Sessions]] — Google Sign-In, Sign in with Apple, email + password, JWT, account lifecycle
- [[Weather Anchoring]] — where an entry's weather comes from, the prewarm-at-open fix; since 2026-10-09 the fresh fix wins, a late fix re-anchors, and the live place becomes the profile place (PR #190)
- [[Written Light & Place]] — additive `MoodEntry` light + place columns, stored only with a final live anchor
- [[Platform Feature Matrix]] — `PLATFORM_FEATURES`, build-time only, never remote (Guideline 2.3.1); astrology Android-only through the `astrologyOn` choke point, and how the iOS posture is proven

## Principles
> [!important] Always weigh scalability (non-negotiable, `CLAUDE.md`)
> Evaluate every new feature at **1000+ users**, not one. Prefer demand-spread over synchronized batches; caching + idempotent keys over recompute; and push **deterministic, non-sensitive compute to the client** (e.g. ephemeris/transit math) so the server does only what must be central — AI calls, persistence, validation. When compute moves client-side, the server still **validates the payload before paying for it** (e.g. an OpenAI call). The premium Weekly Horoscope digest is the live example: a pure fn of `(natalChart, weekStart)`, computed on-device and POSTed, server-validated before generation. See [[Astrology Engine]], [[Insights & Tiers]].

## Source files
- `apps/mobile`, `apps/server`, `apps/admin`, `apps/web`, `packages/*`
- Memory: offline outbox, translation pipeline, sky-in-packages-astro

> [!tip] Routing
> **All code** changes route to the [[Agent Roster & Routing|tides-fullstack]] agent — including `packages/astro` and `packages/insights`.
